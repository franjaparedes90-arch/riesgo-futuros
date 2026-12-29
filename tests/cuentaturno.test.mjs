// RF-108 · v53 · P7 «¿Cuenta en turno?»: cuenta del trade contra la que la app mandaba operar al registrarlo, motivo y efecto en el plan.
// Carga el código REAL de index.html. Ejecutar: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const corta = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return src.slice(i, j); };
const ctx = {}; vm.createContext(ctx);
vm.runInContext("var F={},F_ERR='',CUENTAS=[{id:'A',nombre:'Cuenta A'},{id:'B',nombre:'Cuenta B'}],esc=x=>x,num=v=>+v||0;" + corta('const P7_DESDE', 'const VENTANA_NY') + corta('const csRegla', '\n') + corta('function tjCumplida', '\n// RF-89 A: pantalla ASR')
  + ';globalThis.X={set:f=>{F=f;return F;},turnoDe,rotTocaba,rotFuera,rotCuenta,aplicarRot,rotHtml,csRegla,tjCumplida};', ctx);
const X = ctx.X, D = '2026-12-28', J = x => JSON.parse(JSON.stringify(x));
const f = x => ({ fecha: D, cuenta: 'A', preguntas: [], plan: '', p0: 'Sí', rot: '', captura: null, turno: { fecha: D, cuenta: 'A', cuentas: ['A'] }, ...x });

test('en la cuenta que tocaba no se pregunta nada', () => { X.set(f()); assert.equal(X.rotFuera(f()), null); assert.equal(X.rotHtml(), ''); });
test('otra cuenta: pregunta con la que tocaba; vale con captura o con el turno del formulario', () => {
  X.set(f({ cuenta: 'B' })); assert.match(X.rotHtml(), /Tocaba Cuenta A\./);
  assert.equal(X.rotFuera(f({ cuenta: 'B', turno: null, captura: { cuenta: 'A' } })).cuenta, 'A');
});
test('reemplazo o inactividad: la captura guarda la cuenta que mandó la app, no la «en turno»', () => assert.equal(X.rotFuera(f({ cuenta: 'B', turno: null, captura: { cuenta: 'B', enTurno: false, cuentaTurno: 'A' } })), null));
test('grupo de copia: cualquier cuenta del grupo vale', () => {
  assert.equal(X.rotFuera(f({ cuenta: 'B', turno: null, captura: { cuenta: 'A', grupo: { id: 'g', cuentas: ['A', 'B'] } } })), null);
  assert.deepEqual(J(X.turnoDe({ c: { id: 'A' }, grupo: { filas: [{ c: { id: 'A' } }, { c: { id: 'B' } }] } }, D)), { fecha: D, cuenta: 'A', cuentas: ['A', 'B'] });
});
test('trade de otro día o anterior al 26/12: no se sabe cuál tocaba, no pregunta solo', () => {
  assert.equal(X.rotTocaba(f({ fecha: '2026-12-29' })), null); assert.equal(X.rotTocaba(f({ fecha: '2026-12-16', captura: { cuenta: 'A' } })), null);
});
test('P7 a mano (caso #66): pide el motivo', () => { X.set(f({ fecha: '2026-12-16', plan: 'No', preguntas: ['P7'] })); assert.match(X.rotHtml(), /P7 marcada\./); });
test('despiste y a propósito = plan No con P7; no entraba el SL no toca el plan', () => {
  for (const k of ['despiste', 'proposito']) { const F = X.set(f({ cuenta: 'B', plan: 'Sí', rot: k })); X.aplicarRot(); assert.equal(F.plan, 'No'); assert.deepEqual(J(F.preguntas), ['P7']); }
  const F = X.set(f({ cuenta: 'B', plan: 'Sí', rot: 'sl' })); X.aplicarRot(); assert.equal(F.plan, 'Sí'); assert.deepEqual(J(F.preguntas), []);
});
test('volver a la cuenta que tocaba quita P7 y respeta los otros fallos', () => {
  let F = X.set(f({ plan: 'No', preguntas: ['P7'], rot: 'despiste' })); X.rotCuenta(null); assert.equal(F.plan, ''); assert.equal(F.rot, ''); assert.deepEqual(J(F.preguntas), []);
  F = X.set(f({ plan: 'No', preguntas: ['P3', 'P7'], rot: 'despiste' })); X.rotCuenta(null); assert.equal(F.plan, 'No'); assert.deepEqual(J(F.preguntas), ['P3']);
});
test('al editar, volver a la cuenta guardada recupera su motivo', () => { const F = X.set(f({ cuenta: 'B', rot: '' })); X.rotCuenta({ cuenta: 'B', rot: 'despiste' }); assert.equal(F.rot, 'despiste'); assert.deepEqual(J(F.preguntas), ['P7']); });
test('P7 no saca el trade de la estadística', () => { assert.equal(X.csRegla(['P7']), 'Sí'); assert.equal(X.csRegla(['P1', 'P7']), 'No'); });
test('P7 no cuenta para el reset: ni en la lista nueva ni en la regla anterior al 26/12', () => {
  assert.ok(!/P7/.test(corta('const RACHA_DESDE', '\n'))); assert.ok(src.includes("if (planNo(t) && pregDe(t).join() !== 'P7') d.err = true;"));
});
test('tarjeta «cuenta en turno»: cumplida según P7, también si se asignó sin P; semanas sin P7 = —', () => {
  const t = { id: 'turno', p: '' }, e = P7 => ({ ejecucion: { trades: 5, fallos: P7 == null ? {} : { P7 } } });
  assert.equal(X.tjCumplida(t, e(0)), 'Sí'); assert.equal(X.tjCumplida(t, e(1)), 'No'); assert.equal(X.tjCumplida(t, e(null)), '—');
});
