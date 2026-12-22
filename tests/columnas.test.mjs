// RF-45 · v50.7 · columnas del Ranking completo. Funciones REALES de index.html. Ejecutar: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const fn = n => { const i = src.indexOf('\nfunction ' + n + '('); assert.ok(i >= 0, n); return src.slice(i, src.indexOf('\n}\n', i) + 2); };
const tro = (a, b) => { const i = src.indexOf(a); assert.ok(i >= 0, a); return src.slice(i, src.indexOf(b, i)); };
const ctx = {}; vm.createContext(ctx);
vm.runInContext('const RE_MIN=50,RE_EX_PCT=5;' + tro('const fmtRs =', '\n\n') + tro('const reQuita =', '// ----------').split('\n').slice(0, 4).join('\n')
  + fn('reStats') + tro('const reRatio =', '// Simulación LucidFlex') + ';globalThis.S=(v,c=0,x)=>reStats(v.map(r=>({g:{a:r}})),"a",c,x);globalThis.C=RE_COLS;globalThis.V=()=>RE_COLS.filter(reColVis).map(c=>c.k).join();', ctx);

test('columnas de entrada = las 4 de siempre; mínimos aprobados', () => {
  assert.equal(ctx.V(), 'exp,wr,pf,dd');
  assert.equal(ctx.C.map(c => c.k + c.min).join(), 'exp50,wr30,pf50,dd100,s550,be30,ls100,rd100');
});
test('Exp. ex-top 5 %: quita los mejores (mínimo 1)', () => {
  const s = ctx.S([5, 1, -1, 1, -1]); assert.equal(s.s5, 0); assert.equal(s.exp, 1);
  assert.ok(Math.abs(ctx.S(Array(40).fill(2)).s5 - 2) < 1e-9);
});
test('BE rate = dentro de ±0,2R', () => assert.equal(ctx.S([2, 0, 0.2, -1]).be, 50));
test('Max losing streak: un BE la corta y la comisión no convierte un BE en pérdida', () => {
  assert.equal(ctx.S([-1, -1, 0, -1, -1, -1, 2, -1], 0.03).ls, 3); assert.equal(ctx.S([1, 2]).ls, 0);
});
test('Return / DD', () => { assert.equal(ctx.S([2, -1, -1, 2]).rd, 1); assert.equal(ctx.S([1, 1]).rd, Infinity); });
test('lo que decide el motor no cambia', () => {
  const s = ctx.S([2, -1, 0, 2, -1], 0.01); assert.ok(Math.abs(s.exp - 0.39) < 1e-9); assert.equal(s.wr, 40); assert.ok(Math.abs(s.sin5 - (0 - 0.04)) < 1e-9);
});
