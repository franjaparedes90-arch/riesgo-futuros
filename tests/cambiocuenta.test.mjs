// RF-109 · v50.1 · cambiar la cuenta de un trade: ejecuciones del grupo nuevo y estado en la fecha y hora del trade.
// Carga las funciones REALES de index.html. Ejecutar: node --test tests/*.test.mjs
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const fn = n => { const i = src.indexOf('\nfunction ' + n + '('); assert.ok(i >= 0, n); return src.slice(i, src.indexOf('\n}\n', i) + 2); };
const linea = n => { const i = src.indexOf('\nconst ' + n + ' = '); assert.ok(i >= 0, n); return src.slice(i, src.indexOf('\n', i + 1)); };
const ctx = { Intl, Date }; vm.createContext(ctx);
vm.runInContext('let CUENTAS=[],TRADES=[],MOVS=[],GRUPOS=[],F=null,F_EDIT=null;const formDeTrade=t=>({estado:t.estado,grupo:t.grupo?t.grupo.id:"",grupoNombre:t.grupo?t.grupo.nombre:"",ejL:(t.ejecuciones||[]).map(j=>({cuenta:j.cuenta,rol:j.rol,...(j.anulada?{anulada:j.anulada}:{})}))});'
  + 'const TM={"Aceleración":{riesgo:.01},"Normal":{riesgo:.008},"Defensa":{riesgo:.006},"Crítica":{riesgo:.004}};'
  + ['UMBRAL_NORMAL', 'num', 'fmtTz', 'diaTz', 'horaTz', 'EST_RANK', 'grupoDeLider', 'ejVivas', 'pausada', 'pausadaEl'].map(linea).join('')
  + ['trCuenta', 'calcMinimo', 'calcEstado', 'ponerGrupoForm', 'estadoCuentaAl', 'estadoAlEntrar', 'cambiarCuentaForm'].map(fn).join('')
  + ';globalThis.S=o=>{CUENTAS=o.C;TRADES=o.T;MOVS=o.M||[];GRUPOS=o.G;};globalThis.E=estadoAlEntrar;globalThis.X=(id,t,f)=>{F=Object.assign({fecha:t.fecha,horaAp:t.hora,ejL:[]},f,{cuenta:id});F_EDIT=t._id||null;cambiarCuentaForm();return JSON.parse(JSON.stringify(F));};', ctx);
const ms = s => Date.parse('2026-12-' + s + ':00+01:00');
const cta = (id, balance, x) => Object.assign({ id, fase: 'Funded', estado: 'Activa', tam: 25000, dd: 1000, dll: 0, balance, minimo: 24000, lockMin: 0, lockCierre: 0, tipoDD: 'Trailing EOD', syncAt: ms('17T09:00'), pausaPayout: '' }, x);
const leg = (L, usd) => L.map((cuenta, i) => ({ cuenta, rol: i ? 'Copia' : 'Líder', usd }));
const T = (_id, d, hora, usd, L, g) => ({ _id, fecha: '2026-12-' + d, hora, usd, cuenta: L[0], estado: 'Normal', registrado: ms(d + 'T' + hora) + 3e5, ejecuciones: leg(L, usd), grupo: g });
const g1 = { id: 'g1', nombre: 'Leader 1', lider: '002', copias: ['004', '005'] }, g2 = { id: 'g2', nombre: 'Grupo B', lider: '003', copias: ['006'] };
let t66, d;
beforeEach(() => {
  t66 = T('t66', '16', '09:14', -156, ['002', '004', '005'], g1);
  d = { G: [g1, g2], T: [t66, T('t67', '16', '16:00', 400, ['003', '006'], g2), T('t68', '17', '10:00', 300, ['003', '006'], g2)],
    C: [cta('002', 24900), cta('003', 24791), ...['004', '005', '006'].map(i => cta(i, 25000, { fase: 'Evaluación' }))] };
  ctx.S(d);
});
const ids = f => Array.from(f.ejL, j => j.cuenta + ' ' + j.rol);

test('caso #66: pasa a Grupo B con sus patas y en Defensa (24.547 sobre 24.000)', () => {
  const f = ctx.X('003', t66);
  assert.deepEqual(ids(f), ['003 Líder', '006 Copia']); assert.equal(f.grupoNombre, 'Grupo B'); assert.equal(f.estado, 'Defensa');
});
test('trade ya en la cuenta nueva con patas del grupo viejo: al volver a elegirla se rehacen', () => {
  t66.cuenta = '003'; const f = ctx.X('003', t66);
  assert.deepEqual(ids(f), ['003 Líder', '006 Copia']); assert.equal(f.estado, 'Defensa');
});
test('volver a la cuenta guardada recupera lo guardado (pata anulada incluida)', () => {
  t66.ejecuciones[1].anulada = { motivo: 'x' }; const f = ctx.X('002', t66);
  assert.deepEqual(ids(f), ['002 Líder', '004 Copia', '005 Copia']); assert.ok(f.ejL[1].anulada); assert.equal(f.estado, 'Normal');
});
test('cuenta sin grupo: sin ejecuciones', () => assert.deepEqual(ids(ctx.X('004', t66)), []));
test('copia pausada por payout antes del trade no entra; pausada después, sí', () => {
  d.C[4].pausaPayout = '2026-12-10'; assert.deepEqual(ids(ctx.X('003', t66)), ['003 Líder']);
  d.C[4].pausaPayout = '2026-12-17'; assert.deepEqual(ids(ctx.X('003', t66)), ['003 Líder', '006 Copia']);
});
test('trades sin sincronizar: cuentan solo los anteriores al trade', () => {
  const t = T('n', '17', '15:40', -100, ['002'], null); d.T.push(t);
  assert.equal(ctx.E('003', t.fecha, t.hora, t), 'Aceleración'); // 24.791 + 300 = 25.091
  assert.equal(ctx.E('003', '2026-12-17', '09:30', t), 'Normal'); // 24.791, antes del +300
});
test('retiro posterior ya sincronizado se vuelve a sumar', () => {
  d.M = [{ cuenta: '003', tipo: 'Retiro', fecha: '2026-12-16', importe: 500, registrado: ms('16T20:00') }]; ctx.S(d);
  assert.equal(ctx.E('003', t66.fecha, t66.hora, t66), 'Aceleración');
});
test('grupo con 2 funded: manda la más deteriorada', () => {
  Object.assign(d.C[4], { fase: 'Funded', balance: 24500 }); // 24.500 − 400 + 156 = 24.256
  assert.equal(ctx.E('003', t66.fecha, t66.hora, t66), 'Crítica');
});
test('trade anterior al paso a funded → Challenge', () => {
  d.C[1].fechaFunded = '2026-12-17'; assert.equal(ctx.E('003', t66.fecha, t66.hora, t66), 'Challenge');
});
