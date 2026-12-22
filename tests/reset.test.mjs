// RF-111 · v50.4 · tests del Reset del Trader: solo con incumplimiento del plan y al cierre de día.
// Carga resets() REAL de index.html y la ejecuta. Ejecutar: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const corta = (desde, hasta) => {
  const i = src.indexOf(desde), j = src.indexOf(hasta, i);
  assert.ok(i >= 0 && j > i, 'no encuentro el bloque «' + desde + '» en index.html');
  return src.slice(i, j);
};
const codigo = [
  corta('const num = ', '\n'), corta('const ddmmF = ', '\n'), corta('const sumaDias = ', '// { nombre, completo }'), corta('const festivoEEUU = ', '\n'), corta('const esSesion = ', '\n'),
  corta('const RESET_DIAS', 'function resetHtml'),
].join('\n');
// ms de una fecha/hora de Madrid (invierno, UTC+1)
const ms = (f, h = '20:00') => Date.parse(f + 'T' + h + ':00+01:00');
function app(hoy, trades, ov = {}) {
  const ctx = { hoyES: () => hoy, horaTz: () => '12:00', TJ: {}, vuid: () => 'u1', TRADES: trades, RESET_OV: ov,
    diaTz: (d, tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d) };
  vm.createContext(ctx);
  vm.runInContext(codigo + '\n;globalThis.__ = { resets, resetEn };', ctx);
  return ctx.__;
}
const T = (fecha, rr, plan = 'Sí', reg = ms(fecha)) => ({ fecha, rr, plan, registrado: reg });

test('3 días perdedores con plan = Sí → no hay reset', () => {
  const A = app('2026-12-18', [T('2026-12-15', -1), T('2026-12-16', -1), T('2026-12-17', -1)]);
  assert.equal(A.resets().length, 0);
  assert.equal(A.resetEn('2026-12-18'), null);
});

test('3 días perdedores con algún plan = No → reset de 3 días desde el día siguiente', () => {
  const A = app('2026-12-18', [T('2026-12-15', -1), T('2026-12-16', -1, 'No'), T('2026-12-17', -1)]);
  const r = A.resets();
  assert.equal(r.length, 1);
  assert.equal(r[0].desde, '2026-12-18'); assert.equal(r[0].vuelta, '2026-12-21'); assert.equal(r[0].semana, false);
  assert.ok(A.resetEn('2026-12-18'));
});

test('plan = No guardado en detalle («¿Siguió el Plan?») también cuenta', () => {
  const t = { fecha: '2026-12-16', rr: -1, detalle: { '¿Siguió el Plan?': 'No' }, registrado: ms('2026-12-16') };
  const A = app('2026-12-18', [T('2026-12-15', -1), t, T('2026-12-17', -1)]);
  assert.equal(A.resets().length, 1);
});

test('el día de hoy nunca cuenta: 2 días cerrados + hoy perdedor → sin reset hoy', () => {
  const A = app('2026-12-18', [T('2026-12-16', -1, 'No'), T('2026-12-17', -1), T('2026-12-18', -1, 'Sí', ms('2026-12-18', '16:00'))]);
  assert.equal(A.resets().length, 0);
  // mañana, con el 18 ya cerrado, sí: reset desde el 19
  const B = app('2026-12-19', [T('2026-12-16', -1, 'No'), T('2026-12-17', -1), T('2026-12-18', -1, 'Sí', ms('2026-12-18', '16:00'))]);
  assert.equal(B.resets()[0].desde, '2026-12-19');
});

test('racha sin errores se reinicia: la cuenta vuelve a empezar', () => {
  // 15-16-17 perdedores sin error (racha reiniciada); 18 perdedor con error: solo 1 día de racha nueva → sin reset
  const A = app('2026-12-21', [T('2026-12-15', -1), T('2026-12-16', -1), T('2026-12-17', -1), T('2026-12-18', -1, 'No')]);
  assert.equal(A.resets().length, 0);
});

test('trade registrado tarde que completa una racha antigua → el reset empieza mañana (día siguiente al registro)', () => {
  const tarde = ms('2026-12-18', '10:00');
  const A = app('2026-12-18', [T('2026-12-10', -1, 'No'), T('2026-12-11', -1), T('2026-12-14', -1, 'Sí', tarde)]);
  const r = A.resets()[0];
  assert.equal(r.disparo, '2026-12-14');
  assert.equal(r.desde, '2026-12-19'); assert.equal(r.vuelta, '2026-12-22');
  assert.equal(A.resetEn('2026-12-18'), null);
});

test('2.º reset seguido (con error) → 1 semana', () => {
  const A = app('2026-12-31', [T('2026-12-01', -1, 'No'), T('2026-12-02', -1), T('2026-12-03', -1),
    T('2026-12-07', -1, 'No'), T('2026-12-08', -1), T('2026-12-09', -1)]);
  const r = A.resets();
  assert.equal(r.length, 2); assert.equal(r[1].semana, true);
  assert.equal(r[1].desde, '2026-12-10'); assert.equal(r[1].vuelta, '2026-12-17');
});

test('RESET_OV (fecha de vuelta cambiada a mano) se respeta', () => {
  const A = app('2026-12-18', [T('2026-12-15', -1, 'No'), T('2026-12-16', -1), T('2026-12-17', -1)], { '2026-12-17': { vuelta: '2026-12-23' } });
  const r = A.resets()[0];
  assert.equal(r.desde, '2026-12-18'); assert.equal(r.vuelta, '2026-12-23');
});

test('BE (−0,2R o más) corta la racha; trades Bot no cuentan', () => {
  const A = app('2026-12-18', [T('2026-12-14', -1, 'No'), T('2026-12-15', -0.2), T('2026-12-16', -1), { ...T('2026-12-17', -1, 'No'), fuente: 'Bot' }]);
  assert.equal(A.resets().length, 0);
});
