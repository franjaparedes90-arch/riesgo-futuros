// RF-125 + RF-69 · v55 · días sin trades y trades sin completar. Carga el bloque REAL de index.html.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const corta = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return src.slice(i, j); };
const codigo = [corta('const num = ', '\n'), corta('const sumDias = ', '\n'), corta('const SR_DESDE', 'function registroHtml')].join('\n');
function app(hoy, hora, o = {}) {
  const ctx = { hoyES: () => hoy, horaTz: () => hora, RACHA_HORA: '17:30', CUENTAS: o.cuentas || [{ estado: 'Activa' }], TRADES: o.trades || [], CHKS: o.chks || {}, resetEn: o.reset || (() => null),
    esSesion: f => { const w = new Date(f).getUTCDay(); return w > 0 && w < 6 && f !== '2027-01-01'; } };
  vm.createContext(ctx); vm.runInContext(codigo + ';globalThis.T={sinRegistrar,sinCompletar};', ctx);
  return { dias: ctx.T.sinRegistrar().join(), inc: ctx.T.sinCompletar().map(t => t.num).join() };
}
test('sin registrar: hoy desde las 17:30, sin mirar antes del 28/12', () => {
  assert.equal(app('2026-12-27', '20:00').dias, ''); assert.equal(app('2026-12-28', '17:29').dias, ''); assert.equal(app('2026-12-28', '17:30').dias, '2026-12-28');
});
test('sin registrar: ni fines de semana, ni festivos, ni reset, ni «No operé»; un trade de bot no vale', () => {
  assert.equal(app('2027-01-05', '10:00').dias, '2026-12-28,2026-12-29,2026-12-30,2026-12-31,2027-01-04');
  const o = { chks: { '2026-12-28': { noOpere: true } }, trades: [{ fecha: '2026-12-29' }, { fecha: '2026-12-30', fuente: 'Bot' }], reset: f => f === '2026-12-31' ? {} : null };
  assert.equal(app('2027-01-01', '20:00', o).dias, '2026-12-30');
  assert.equal(app('2026-12-30', '10:00', { cuentas: [{ estado: 'Quemada' }] }).dias, '');
});
test('sin completar: registro rápido de días cerrados, en orden', () => {
  const t = (n, fecha, x) => ({ num: n, fecha, rapido: true, ...x });
  const trades = [t(86, '2026-12-23'), t(63, '2026-12-11'), t(85, '2026-12-22', { completo: true }), t(87, '2026-12-28')];
  assert.equal(app('2026-12-28', '12:00', { trades }).inc, '63,86'); assert.equal(app('2026-12-28', '17:31', { trades }).inc, '63,86,87');
});
