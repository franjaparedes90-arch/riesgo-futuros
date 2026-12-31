// RF-132 · v61 · Londres en pausa. Líneas reales de index.html. Ejecutar: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const lin = a => { const i = src.indexOf('\n' + a); assert.ok(i >= 0, a); return src.slice(i, src.indexOf('\n', i + 1)); };
const fn = n => { const i = src.indexOf('\nfunction ' + n + '('); assert.ok(i >= 0, n); return src.slice(i, src.indexOf('\n}\n', i) + 2); };
const ctx = {}; vm.createContext(ctx);
vm.runInContext(`let HOY, SES, NYF = [], FULL = [];
const hoyES = () => HOY, sesActual = () => SES;
const descansa = (f, ses) => { const w = new Date(Date.parse(f)).getUTCDay(); return w === 0 || w === 6 || FULL.includes(f) || (ses === 'NY' && NYF.includes(f)); };
const proxSesion = () => 'X', diaCorto = () => 'mar 19/01';
` + lin('const LND_PAUSA') + lin('const enPausaLnd') + lin('const lndPausa') + lin('const descansoHoy') + fn('lndPausaHtml')
  + ';globalThis.__ = { enPausaLnd, lndPausa, descansoHoy, html: lndPausaHtml, set: (h, s, o = {}) => { HOY = h; SES = s; NYF = o.ny || []; FULL = o.full || []; } };', ctx);
const A = ctx.__;
test('empieza el 01/01/2027 y solo en LND', () => {
  assert.equal(A.enPausaLnd('2026-12-31', 'LND'), false); assert.equal(A.enPausaLnd('2027-01-01', 'LND'), true);
  assert.equal(A.enPausaLnd('2027-01-04', 'NY'), false); assert.equal(A.enPausaLnd('', 'LND'), false);
  A.set('2026-12-31', 'LND'); assert.equal(A.lndPausa(), false);
  A.set('2027-01-04', 'LND'); assert.equal(A.lndPausa(), true); assert.equal(A.descansoHoy(), true);
  A.set('2027-01-04', 'NY'); assert.equal(A.lndPausa(), false); assert.equal(A.descansoHoy(), false);
});
test('fin de semana y cierre completo: sigue el modo descanso, no la pausa', () => {
  A.set('2027-01-09', 'LND'); assert.equal(A.lndPausa(), false); assert.equal(A.descansoHoy(), true);
  A.set('2027-01-01', 'LND', { full: ['2027-01-01'] }); assert.equal(A.lndPausa(), false); assert.equal(A.descansoHoy(), true);
});
test('tarjeta: como el mockup aprobado, sin riesgo, target ni registro rápido', () => {
  A.set('2027-01-04', 'LND'); const h = A.html();
  assert.match(h, /Londres en pausa/); assert.match(h, /Toca BT/); assert.match(h, /NY · hoy 15:30/);
  assert.doesNotMatch(h, /<span>Riesgo<\/span>|<span>Target<\/span>|data-qr|qrGo|Registro rápido/);
});
test('festivo de NY con LND abierta: la próxima sesión no es hoy', () => {
  A.set('2027-01-18', 'LND', { ny: ['2027-01-18'] }); assert.match(A.html(), /NY · mar 19\/01 15:30/);
});
test('un trade LND se guarda con P5', () => {
  assert.match(src, /\n    if \(enPausaLnd\(o\.fecha, o\.sesion\)\) \{ o\.plan = 'No';[^\n]*'P5'/);
});
