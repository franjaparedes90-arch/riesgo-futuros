// RF-103 · v49.8 · target difuminado hasta elegir modelo. Carga las funciones REALES de index.html.
// Ejecutar: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const i = src.indexOf('function mdlObligatorio'), j = src.indexOf('// Fuente para un modelo', i);
assert.ok(i >= 0 && j > i, 'no encuentro mdlObligatorio en index.html');
const ctx = { RE_MIN: 50, RE_MODELOS: [['', 'Todos'], ['1 · ORB', 'ORB'], ['4 · Continuación', 'Cont']], MODELO_SEL: '', ALL: [] };
vm.createContext(ctx);
vm.runInContext('var reBase = () => ({ all: ALL });\n' + src.slice(i, j) + '\n;globalThis.__ = { mdlObligatorio, mdlFalta };', ctx);
const { mdlObligatorio, mdlFalta } = ctx.__;
const trades = (m, n) => Array.from({ length: n }, () => ({ modelo: m }));

test('sin ningún modelo en 50: no se pide modelo (como hoy)', () => {
  ctx.ALL = trades('1 · ORB', 22).concat(trades('4 · Continuación', 40), trades('', 30));
  assert.equal(mdlObligatorio(), false);
  assert.equal(mdlFalta(), false);
});
test('trades sin modelo no cuentan para el 50 de ningún modelo', () => {
  ctx.ALL = trades('', 80);
  assert.equal(mdlObligatorio(), false);
});
test('un modelo en 50: se pide modelo hasta elegirlo', () => {
  ctx.ALL = trades('1 · ORB', 50).concat(trades('4 · Continuación', 3));
  ctx.MODELO_SEL = '';
  assert.equal(mdlObligatorio(), true);
  assert.equal(mdlFalta(), true);
  ctx.MODELO_SEL = '4 · Continuación'; // también vale un modelo que aún no llegó a 50
  assert.equal(mdlFalta(), false);
  ctx.MODELO_SEL = '';
});
