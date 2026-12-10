// RF-99 · v49.5 · tests de la herencia al ramificar por modelo en el Risk engine.
// Carga las funciones REALES de index.html (constantes + bloque reFuente…reGuardar) y las ejecuta con un caso simulado:
// lo general manda 2R (Challenge y Funded) y un modelo llega a 50 trades reales. Ejecutar: node --test tests/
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
const codigo = [corta('const RE_MODELOS', 'const fmtRs'), corta('function reFuente(', '// Texto de fuente')].join('\n');
const M = '1 · ORB';

// 50 trades del modelo: 2R gana el 40 % (Expectancy 0,20), 1,5R el 45 % (0,125), 1R el 55 % (0,10).
// Con 2R vigente, ninguna otra la supera por ≥ 0,1R (Expectancy) → debe seguir 2R. Antes del arreglo arrancaba en la TM (1,5R) y se quedaba ahí.
const trades = (n, modelo, gana = { g1: 11, g15: 9, g2: 8 }) => Array.from({ length: n }, (_, i) => ({
  fecha: '2026-' + String(1 + Math.floor(i / 28)).padStart(2, '0') + '-' + String(1 + i % 28).padStart(2, '0'), hora: '15:30', num: i, modelo, mfe: 2, mfeBE: 0,
  g: { g1: i % 20 < gana.g1 ? 1 : -1, g15: i % 20 < gana.g15 ? 1.5 : -1, g2: i % 20 < gana.g2 ? 2 : -1 } }));

function app(vig, all) {
  const guardados = [], pedidos = [];
  const ctx = {
    ESTADOS: ['Aceleración', 'Normal', 'Defensa', 'Crítica'], TM: { 'Aceleración': { target: '1,5R fijo' }, 'Normal': { target: '1,5R fijo' }, 'Defensa': { target: '1R fijo' }, 'Crítica': { target: '1R fijo' } },
    CH_R_PCT: 0.01, CH_MIN_PCT: 0.004, U: { uid: 'x' }, RO: () => false, uref: () => 'ref', render: () => {}, setDoc: async (r, d) => { guardados.push(JSON.parse(JSON.stringify(d.vig))); },
  };
  vm.createContext(ctx);
  vm.runInContext(codigo + `
    ;RE_VIG = ${JSON.stringify(vig)};
    reBase = () => ({ all: ${JSON.stringify(all)}, com: 0 });
    reChSel = () => ({ P: { ok: false } });
    reChReal = () => ({ N: 3, P: { ok: true, key: 'p' }, R1: 250 });
    reMcPedir = (lista, com, N, P, R1, vigK) => { __p.push(vigK); return { pro: new Promise(() => {}) }; };
    globalThis.__ = { reDecidir, reGuardar, reVigDe, vig: () => RE_VIG };`.replace('__p', '__pedidos'), Object.assign(ctx, { __pedidos: pedidos }));
  return Object.assign(ctx.__, { guardados, pedidos });
}
const general2R = { '': { challenge: 'g2', funded: { 'Aceleración': 'g2', 'Normal': 'g2', 'Defensa': 'g1', 'Crítica': 'g1' } } };

test('modelo que ramifica hereda lo general (Challenge 2R, Funded 2R) y no vuelve a 1,5R', () => {
  const a = app(general2R, trades(50, M));
  const d = a.reDecidir(M);
  assert.equal(d.fuente.tipo, 'modelo');
  assert.equal(d.chK, 'g2');
  assert.equal(d.funded['Aceleración'].k, 'g2');
  assert.equal(d.funded['Normal'].k, 'g2');
  assert.equal(d.funded['Defensa'].k, 'g1');
});

test('reGuardar guarda la heredada en el modelo y el Monte Carlo compara contra 2R', async () => {
  const a = app(general2R, trades(50, M));
  await a.reGuardar();
  const v = a.vig()[M];
  assert.equal(v.challenge, 'g2');
  assert.equal(v.funded['Aceleración'], 'g2');
  assert.ok(a.pedidos.includes('g2'), 'reMcDecidir debe pedir el MC con vigente 2R: ' + a.pedidos);
});

test('solo cambia si la supera: en Funded, 1,5R con +0,1R de Expectancy sobre 2R sí manda', () => {
  // 1,5R gana el 60 % (Expectancy 0,50) frente a 2R 40 % (0,20) → supera por ≥ 0,1R
  const a = app(general2R, trades(50, M, { g1: 12, g15: 12, g2: 8 }));
  assert.equal(a.reDecidir(M).funded['Aceleración'].k, 'g15');
});

test('la vigente propia del modelo manda sobre la general', () => {
  const vig = Object.assign({}, general2R, { [M]: { challenge: 'g1', funded: { 'Aceleración': 'g15' } } });
  const a = app(vig, trades(50, M));
  assert.equal(a.reVigDe(M).challenge, 'g1');
  assert.equal(a.reVigDe(M).funded['Aceleración'], 'g15');
  assert.equal(a.reVigDe(M).funded['Normal'], 'g2'); // estado sin vigente propia → la general
});

test('sin vigente general: como antes (1,5R y Tabla maestra)', () => {
  const a = app({}, trades(50, M));
  const d = a.reDecidir(M);
  assert.equal(d.chK, 'g15');
  assert.equal(d.funded['Defensa'].k, 'g1');
});
