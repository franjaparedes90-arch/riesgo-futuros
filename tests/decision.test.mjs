// RF-120 · v52.1 · «Decisión» por modelo: lo que se mira (reVer) usa solo los trades del modelo y no cambia quién decide (reDecidir).
// Carga las funciones REALES de index.html. Ejecutar: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const corta = (desde, hasta) => { const i = src.indexOf(desde), j = src.indexOf(hasta, i); assert.ok(i >= 0 && j > i, 'no encuentro «' + desde + '»'); return src.slice(i, j); };
const codigo = [corta('const RE_MODELOS', 'const fmtRs'), corta('function reFuente(', '// Texto de fuente'), corta('function reVer(', '// Tabla «Decisión»')].join('\n');
const ORB = '1 · ORB', AMD = '2 · AMD + IFVG', LIQ = '3 · Liquidez externa';
const trades = (n, modelo, r, d0 = 0) => Array.from({ length: n }, (_, i) => ({ fecha: '2026-10-' + String(1 + (i + d0) % 28).padStart(2, '0'), hora: '15:30', num: i + d0, modelo, mfe: 2, mfeBE: 0,
  g: { g1: i % 2 ? 1 : -1, g15: i % 2 ? 1.5 : -1, g2: r } }));
const vig = { '': { challenge: 'g2', funded: { 'Aceleración': 'g2', 'Normal': 'g2', 'Defensa': 'g1', 'Crítica': 'g1' } } };
function app(ny, lnd = [], ses = 'NY') {
  const ctx = { ESTADOS: ['Aceleración', 'Normal', 'Defensa', 'Crítica'], TM: { 'Aceleración': { target: '1,5R fijo' }, 'Normal': { target: '1,5R fijo' }, 'Defensa': { target: '1R fijo' }, 'Crítica': { target: '1R fijo' } }, CH_R_PCT: 0.01, CH_MIN_PCT: 0.004, U: { uid: 'x' }, RO: () => false, uref: () => 'r', render() {}, setDoc: async () => {} };
  vm.createContext(ctx);
  vm.runInContext(codigo + `;RE_VIG = ${JSON.stringify(vig)}; RE_SES = '${ses}';
    { const NY = ${JSON.stringify(ny)}, L = ${JSON.stringify(lnd)}; reBase = s => ({ all: s === undefined || s === 'NY' ? NY : s === 'LND' ? L : NY.concat(L), com: 0 }); }
    reChSel = () => ({ P: { ok: false } }); globalThis.__ = { reVer, reDecidir };`, ctx);
  return ctx.__;
}
const exp = (d, k) => d.ranking.find(s => s.k === k).exp;

test('modelo con menos de 50: sus propios trades, informativo, con la gestión general', () => {
  const a = app([...trades(28, ORB, 1), ...trades(32, AMD, -1, 28)]), d = a.reVer(ORB);
  assert.equal(d.total, 28); assert.equal(exp(d, 'g2'), 1); // antes: los 60 de todos
  assert.equal(d.info, true); assert.equal(d.de, 'general');
  const g = a.reDecidir(ORB); assert.equal(d.chK, g.chK);
  for (const e of ['Aceleración', 'Normal', 'Defensa', 'Crítica']) assert.equal(d.funded[e].k, g.funded[e].k);
});
test('quien decide no cambia: la tarjeta de Hoy sigue con lo general para ese modelo', () => {
  const d = app([...trades(28, ORB, 1), ...trades(32, AMD, -1, 28)]).reDecidir(ORB);
  assert.equal(d.fuente.tipo, 'general'); assert.equal(d.total, 60); assert.equal(d.info, false);
});
test('modelo con 50 o más: es la misma decisión que manda', () => {
  const a = app([...trades(50, ORB, 1), ...trades(20, AMD, -1, 50)]), d = a.reVer(ORB);
  assert.equal(d.info, false); assert.equal(d.total, 50); assert.equal(d.fuente.tipo, 'modelo'); assert.equal(d.chK, a.reDecidir(ORB).chK);
});
test('modelo sin trades: 0, sin fallar', () => { const d = app(trades(60, ORB, 1)).reVer(LIQ); assert.equal(d.total, 0); assert.equal(d.info, true); assert.equal(d.chK, 'g2'); });
test('sin 50 en total manda la Tabla maestra / regla v7', () => { const d = app(trades(20, ORB, 1)).reVer(ORB); assert.equal(d.total, 20); assert.equal(d.de, 'regla v7'); });
test('LND: solo informativo con sus trades y la gestión de NY', () => {
  const a = app(trades(60, ORB, 1), trades(8, ORB, -1, 60), 'LND');
  for (const m of ['', ORB]) { const d = a.reVer(m); assert.equal(d.total, 8); assert.equal(d.info, true); assert.equal(d.chK, 'g2'); assert.equal(d.de, 'NY'); }
});
