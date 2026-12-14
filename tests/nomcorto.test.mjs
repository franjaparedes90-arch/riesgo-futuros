// RF-98 · v49.7 · nombres cortos con la firma corta (primera palabra de la firma). Carga las funciones REALES de index.html.
// Ejecutar: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const i = src.indexOf('const firmaCorta'), j = src.indexOf('function grupoDesplegable', i);
assert.ok(i >= 0 && j > i, 'no encuentro nomCorto en index.html');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(src.slice(i, j) + '\n;globalThis.__ = { nomCorto, nomLista };', ctx);
const { nomCorto, nomLista } = ctx.__;
const L = (n, f = 'Lucid Trading') => ({ nombre: n, firma: f });

test('no repite la firma si el nombre ya empieza por la firma corta', () => {
  assert.equal(nomCorto(L('Lucid · Cuenta 003')), 'Lucid · Cuenta 003');
  assert.equal(nomCorto(L('LucidFlex 25K F1')), 'LucidFlex 25K F1');
});
test('si no, antepone la firma corta', () => {
  assert.equal(nomCorto(L('LFE025-110QZ7KX-TEST006')), 'Lucid · LFE025-110QZ7KX-TEST006');
  assert.equal(nomCorto(L('50K F1', 'MFFU')), 'MFFU · 50K F1');
  assert.equal(nomCorto(L('Cuenta 1', '')), 'Cuenta 1');
});
test('con texto (Gestión de copias) sigue igual', () => {
  assert.equal(nomCorto('Lucid · Cuenta 003'), 'Cuenta 003');
});
test('lista de un grupo: la firma solo en la primera de cada firma', () => {
  assert.equal(nomLista([L('Lucid · Cuenta 002'), L('Lucid · Cuenta 004 (reserva)'), L('Lucid · Cuenta 005 (reserva)')]), 'Lucid · Cuenta 002 + Cuenta 004 (reserva) + Cuenta 005 (reserva)');
  assert.equal(nomLista([L('Lucid · Cuenta 003'), L('LFE025-TEST006')]), 'Lucid · Cuenta 003 + LFE025-TEST006');
  assert.equal(nomLista([L('Lucid · Cuenta 003'), L('50K F1', 'MFFU')]), 'Lucid · Cuenta 003 + MFFU · 50K F1');
});
