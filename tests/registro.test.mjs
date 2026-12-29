// RF-69 · v55 · trades sin completar (v59: fuera «Trades sin registrar»). Carga el bloque REAL de index.html.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const corta = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return src.slice(i, j); };
const codigo = [corta('const num = ', '\n'), corta('const sumDias = ', '\n'), corta('const diaCerrado', 'const avRacha')].join('\n');
function app(hoy, hora, o = {}) {
  const ctx = { esc: x => String(x), hoyES: () => hoy, horaTz: () => hora, RACHA_HORA: '17:30', CUENTAS: o.cuentas || [{ estado: 'Activa' }], TRADES: o.trades || [], CHKS: o.chks || {}, resetEn: o.reset || (() => null),
    esSesion: f => { const w = new Date(f).getUTCDay(); return w > 0 && w < 6 && f !== '2027-01-01'; } };
  vm.createContext(ctx); vm.runInContext(codigo + ';globalThis.T={sinCompletar,registroHtml};', ctx);
  return { html: ctx.T.registroHtml(), inc: ctx.T.sinCompletar().map(t => t.num).join() };
}
test('un día sin trades no avisa nada', () => { assert.equal(app('2027-01-05', '18:00').html, ''); });
test('sin completar: registro rápido de días cerrados, en orden', () => {
  const t = (n, fecha, x) => ({ num: n, fecha, rapido: true, ...x });
  const trades = [t(86, '2026-12-23'), t(63, '2026-12-11'), t(85, '2026-12-22', { completo: true }), t(87, '2026-12-28')];
  assert.equal(app('2026-12-28', '12:00', { trades }).inc, '63,86'); assert.equal(app('2026-12-28', '17:31', { trades }).inc, '63,86,87');
});
