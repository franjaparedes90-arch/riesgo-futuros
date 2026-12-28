// RF-108 · detectar un trade operado en la cuenta equivocada al sincronizar balances, y moverlo con su motivo.
// Carga las funciones REALES de index.html. Ejecutar: node --test tests/*.test.mjs
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const fn = n => { const i = src.indexOf('\nfunction ' + n + '('); assert.ok(i >= 0, n); return src.slice(i, src.indexOf('\n}\n', i) + 2); };
const linea = n => { const i = src.indexOf('\nconst ' + n + ' = '); assert.ok(i >= 0, n); return src.slice(i, src.indexOf('\n', i + 1)); };
const ctx = { Intl, Date }; vm.createContext(ctx);
vm.runInContext('let CUENTAS=[],TRADES=[],MOVS=[],GRUPOS=[],F=null,F_EDIT=null;'
  + 'const TM={"Aceleración":{riesgo:.01},"Normal":{riesgo:.008},"Defensa":{riesgo:.006},"Crítica":{riesgo:.004}};'
  + ['UMBRAL_NORMAL', 'num', 'fmtTz', 'diaTz', 'horaTz', 'EST_RANK', 'grupoDeLider', 'ejVivas', 'pausada', 'pausadaEl',
     'P7_DESDE', 'rotTxt', 'csRegla', 'r2', 'rotEraTurno', 'tolRotSync'].map(linea).join('')
  + ['trCuenta', 'calcMinimo', 'calcEstado', 'ponerGrupoForm', 'estadoCuentaAl', 'estadoAlEntrar', 'cambiarCuentaForm',
     'quitarP7', 'aplicarRot', 'rotTocaba', 'partesRotSync', 'detectarRotSync', 'moverRotSync'].map(fn).join('')
  + ';globalThis.S=o=>{CUENTAS=o.C;TRADES=o.T;MOVS=o.M||[];GRUPOS=o.G;};'
  + 'globalThis.D=(s,t,g,c,r)=>detectarRotSync(s,t,g,c,r);globalThis.MV=(t,d,m)=>JSON.stringify(moverRotSync(t,d,m));', ctx);

const ms = s => Date.parse('2026-12-' + s + ':00+01:00');
const RONDA = ms('11T10:00'), ANTES = ms('11T09:00'), AT = ms('17T10:05');
const g1 = { id: 'g1', nombre: 'Leader 1', lider: '002', copias: ['004', '005'] };
const g2 = { id: 'g2', nombre: 'Grupo B', lider: '003', copias: ['006'] };
const cta = (id, nombre, balance, x) => Object.assign({ id, nombre, fase: 'Funded', estado: 'Activa', tam: 25000, dd: 1000, dll: 0,
  balance, minimo: 24000, lockMin: 0, lockCierre: 0, tipoDD: 'Trailing EOD', syncAt: AT, pausaPayout: '' }, x);
let C, T, t66;
const leg = (L, usd) => L.map((cuenta, i) => ({ cuenta, rol: i ? 'Copia' : 'Líder', usd }));
beforeEach(() => {
  C = [cta('002', 'Lucid · Cuenta 002', 25341), cta('003', 'Lucid · Cuenta 003', 24612),
       cta('004', 'Copia 004', 25000, { fase: 'Evaluación' }), cta('005', 'Copia 005', 25000, { fase: 'Evaluación' }),
       cta('006', 'TEST006', 24588, { fase: 'Evaluación' })];
  t66 = { _id: 't66', num: 66, fecha: '2026-12-16', hora: '09:14', usd: -156, rr: -1, riesgo: 156, cuenta: '002', estado: 'Normal',
    plan: 'Sí', preguntas: [], captura: { cuenta: '002' }, turno: { fecha: '2026-12-16', cuenta: '002' }, registrado: ms('16T09:20'),
    ejecuciones: leg(['002', '004', '005'], -156), grupo: { id: 'g1', nombre: 'Leader 1' },
    detalle: { 'Cuenta': '002', 'Estado al Entrar': 'Normal', '¿Siguió el Plan?': 'Sí', 'Cuenta para Estadística': 'Sí',
      'Ejecuciones (copia)': 'Lucid · Cuenta 002 · Líder · -156 $' } };
  T = [t66,
    { _id: 't67', num: 67, fecha: '2026-12-16', hora: '16:00', usd: 400, cuenta: '003', registrado: ms('16T16:05'), ejecuciones: leg(['003', '006'], 400), grupo: { id: 'g2', nombre: 'Grupo B' } },
    { _id: 't68', num: 68, fecha: '2026-12-17', hora: '10:00', usd: 300, cuenta: '003', registrado: ms('17T10:01'), ejecuciones: leg(['003', '006'], 300), grupo: { id: 'g2', nombre: 'Grupo B' } }];
  ctx.S({ C, T, G: [g1, g2] });
});
// Líneas de la ronda: Grupo B −155 (líder y copia), Leader 1 +156 (líder y copias), como el caso real.
const lin = (cuenta, dif, x) => Object.assign({ _id: 's' + cuenta, cuenta, dif, tam: 25000, ronda: RONDA, syncAntes: ANTES, at: AT, corrige: '' }, x);
const ronda66 = () => [lin('003', -155), lin('006', -155), lin('002', 156), lin('004', 156), lin('005', 156)];
const D = (s, t) => ctx.D(s, t || T, [g1, g2], C, RONDA);
const MV = (t, d, m) => JSON.parse(ctx.MV(t, d, m));

test('1 · caso #66: Grupo B −155, Cuenta 002 +156, trade −156 en la 002 → candidato #66, destino Grupo B', () => {
  const d = D(ronda66());
  assert.equal(d.tipo, 'pregunta'); assert.equal(d.trade.num, 66);
  assert.equal(d.de.nombre, 'Leader 1'); assert.equal(d.a.nombre, 'Grupo B'); assert.equal(d.a.lider, '003');
});
test('2 · trade ganador: registrado en la parte negativa, destino la positiva', () => {
  t66.usd = 156; t66.ejecuciones = leg(['002', '004', '005'], 156);
  const d = D([lin('003', 155), lin('006', 155), lin('002', -156), lin('004', -156), lin('005', -156)]);
  assert.equal(d.tipo, 'pregunta'); assert.equal(d.trade.num, 66); assert.equal(d.a.lider, '003');
});
test('3 · justo dentro y justo fuera de la tolerancia (12,5 $ en 25K)', () => {
  const dentro = ronda66().map(l => l.cuenta.startsWith('00') && l.dif < 0 ? { ...l, dif: -143.5 } : l); // |156−143,5| = 12,5
  assert.equal(D(dentro).tipo, 'pregunta');
  const fuera = ronda66().map(l => l.dif < 0 ? { ...l, dif: -143.4 } : l);
  assert.equal(D(fuera), null);
  // y el usd del candidato, también con la tolerancia justa
  t66.usd = -143.5; assert.equal(D(ronda66()).tipo, 'pregunta');
  t66.usd = -143.4; assert.equal(D(ronda66()).tipo, 'revisar');
});
test('3b · tamaños distintos: manda la tolerancia menor', () => {
  const s = ronda66().map(l => l.dif < 0 ? { ...l, tam: 50000, dif: -140 } : l); // 16 $ de diferencia: dentro de 25 (50K), fuera de 12,5 (25K)
  assert.equal(D(s), null);
});
test('4 · dos candidatos → no adivina; ninguno → no adivina', () => {
  const otro = { ...t66, _id: 't69', num: 69, hora: '11:00', registrado: ms('16T11:05') };
  const d2 = D(ronda66(), T.concat([otro]));
  assert.equal(d2.tipo, 'revisar'); assert.deepEqual(Array.from(d2.partes, p => p.nombre).sort(), ['Grupo B', 'Leader 1']);
  t66.usd = -90;
  assert.equal(D(ronda66()).tipo, 'revisar');
});
test('4b · más de una pareja posible → no adivina, aunque haya un solo candidato', () => {
  C.push(cta('007', 'Lucid · Cuenta 007', 25000));
  const d = D(ronda66().concat([lin('007', -156)]));
  assert.equal(d.tipo, 'revisar');
});
test('5 · mismo signo → nada; diferencias por debajo de la tolerancia → nada', () => {
  assert.equal(D(ronda66().map(l => ({ ...l, dif: Math.abs(l.dif) }))), null);
  assert.equal(D([lin('003', -10), lin('006', -10), lin('002', 10), lin('004', 10), lin('005', 10)]), null);
  assert.equal(D([lin('003', -12.5), lin('006', -12.5), lin('002', 12.5), lin('004', 12.5), lin('005', 12.5)]), null); // igual a la tolerancia no alcanza
});
test('6 · líneas corregidas, dif null y rondas distintas se ignoran', () => {
  const s = ronda66().filter(l => l.cuenta !== '002').concat([
    lin('002', -999, { _id: 'vieja002' }), lin('002', 156, { _id: 'nueva002', corrige: 'vieja002' }),
    lin('003', null, { _id: 'sinDif' }), lin('007', -156, { _id: 'otraRonda', ronda: RONDA + 1 })]);
  // la corregida −999 no cuenta y la de otra ronda tampoco: sigue el caso #66
  assert.equal(D(s).tipo, 'pregunta');
  // sin la línea de la líder (dif null es la única de la 003) no hay parte que comparar
  assert.equal(D([lin('003', null), lin('006', -155), lin('002', 156), lin('004', 156), lin('005', 156)]), null);
  // una copia con otra dif. invalida su parte: no se adivina con la líder sola
  assert.equal(D(ronda66().map(l => l.cuenta === '006' ? { ...l, dif: -40 } : l)), null);
});
test('6b · cuenta por cuándo se registró, no por la hora de apertura', () => {
  t66.registrado = ANTES; assert.equal(D(ronda66()).tipo, 'revisar');            // ya estaba en la sincronización anterior
  t66.registrado = AT + 1; assert.equal(D(ronda66()).tipo, 'revisar');           // registrado después de guardar
  t66.fecha = '2026-12-10'; t66.registrado = ms('16T09:20');                      // abierto antes, registrado tarde: la app lo sumó en esta ronda
  assert.equal(D(ronda66()).tipo, 'pregunta');
});
test('6c · cuenta guardada dos veces en la ronda: las diferencias se suman', () => {
  const s = ronda66().filter(l => l.cuenta !== '002').concat([
    lin('002', 0, { _id: 'n', syncAntes: ms('17T09:00') }), lin('002', 156, { _id: 'v', at: ms('17T09:00') })]);
  const d = D(s); assert.equal(d.tipo, 'pregunta'); assert.equal(d.trade.num, 66);
});
test('7 · mover con «Despiste»: ejecuciones, estado, P7 y detalle; no toca captura, num, registrado, usd, rr ni turno', () => {
  const o = MV(t66, '003', 'despiste');
  assert.equal(o.cuenta, '003'); assert.deepEqual(o.ejecuciones.map(j => j.cuenta + ' ' + j.rol + ' ' + j.usd), ['003 Líder -156', '006 Copia -156']);
  assert.deepEqual(o.grupo, { id: 'g2', nombre: 'Grupo B' });
  assert.equal(o.estado, 'Crítica'); // estado al entrar (RF-109): 24.612 − 400 − 300 + 156 = 24.068, margen 68 sobre el mínimo 24.000
  assert.equal(o.plan, 'No'); assert.deepEqual(o.preguntas, ['P7']);
  assert.deepEqual(o.rotacion, { motivo: 'despiste', tocaba: '002' });
  assert.equal(o.detalle['Cuenta'], '003'); assert.equal(o.detalle['Estado al Entrar'], 'Crítica');
  assert.equal(o.detalle['¿Siguió el Plan?'], 'No'); assert.equal(o.detalle['Preguntas Fallidas'], 'P7');
  assert.equal(o.detalle['Rotación'], 'Tocaba Lucid · Cuenta 002 · Despiste');
  assert.match(o.detalle['Ejecuciones (copia)'], /TEST006 · Copia · -156 \$/);
  assert.deepEqual(o.captura, t66.captura); assert.deepEqual(o.turno, t66.turno);
  assert.equal(o.num, 66); assert.equal(o.registrado, t66.registrado); assert.equal(o.usd, -156); assert.equal(o.rr, -1);
});
test('7b · mover con «No entraba el SL» no deja P7 ni plan No', () => {
  const o = MV(t66, '003', 'sl');
  assert.equal(o.plan, 'Sí'); assert.deepEqual(o.preguntas, []);
  assert.deepEqual(o.rotacion, { motivo: 'sl', tocaba: '002' });
  assert.equal(o.detalle['Preguntas Fallidas'], undefined);
  assert.equal(o.detalle['Rotación'], 'Tocaba Lucid · Cuenta 002 · No entraba el SL');
});
test('7c · registro rápido sin completar: se mueve igual y sigue pendiente', () => {
  const rap = { _id: 'tr1', num: 70, fecha: '2026-12-16', hora: '09:14', usd: -156, cuenta: '002', rapido: true, completo: false,
    registrado: ms('16T09:20'), captura: { cuenta: '002' }, detalle: { 'Cuenta': '002' } };
  T.push(rap); ctx.S({ C, T, G: [g1, g2] });
  const o = MV(rap, '003', 'proposito');
  assert.equal(o.cuenta, '003'); assert.equal(o.rapido, true); assert.equal(o.completo, false);
  assert.equal(o.plan, 'No'); assert.deepEqual(o.preguntas, ['P7']);
  assert.deepEqual(o.ejecuciones.map(j => j.cuenta), ['003', '006']);
});
test('7d · mover a una cuenta sin grupo: fuera ejecuciones y grupo, también en detalle', () => {
  const o = MV(t66, '004', 'despiste');
  assert.equal(o.cuenta, '004'); assert.equal(o.ejecuciones, undefined); assert.equal(o.grupo, undefined);
  assert.equal(o.detalle['Ejecuciones (copia)'], undefined);
});
test('7e · la destino era la que tocaba: se operó bien y se registró mal → sin motivo, sin P7 ni rotación', () => {
  t66.fecha = '2026-12-28'; t66.turno = { fecha: '2026-12-28', cuenta: '003', cuentas: ['003', '006'] }; delete t66.captura;
  t66.plan = 'No'; t66.preguntas = ['P7']; t66.rotacion = { motivo: 'despiste', tocaba: '003' }; t66.detalle['Rotación'] = 'Tocaba 003 · Despiste';
  const o = MV(t66, '003', '');
  assert.deepEqual(o.preguntas, []); assert.equal(o.rotacion, undefined); assert.equal(o.detalle['Rotación'], undefined);
});
test('7f · «tocaba» es la que mandaba la app al registrar, no la cuenta donde se registró', () => {
  t66.fecha = '2026-12-28'; t66.turno = { fecha: '2026-12-28', cuenta: '007' }; delete t66.captura;
  assert.deepEqual(MV(t66, '003', 'despiste').rotacion, { motivo: 'despiste', tocaba: '007' });
});
