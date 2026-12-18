// RF-57 · v50.3 · gestión «Target liq. sin BE» (en estudio). Carga las funciones REALES de index.html. Ejecutar: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import vm from 'node:vm';

const cargar = src => {
  src = src.replace(/\r\n/g, '\n');
  const fn = n => { const i = src.indexOf('\nfunction ' + n + '('); assert.ok(i >= 0, n); return src.slice(i, src.indexOf('\n}\n', i) + 2); };
  const i = src.indexOf('\nconst GESTIONES = ['), gest = src.slice(i, src.indexOf('];', i) + 2);
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext('const formDeTrade=t=>t,num=x=>x,gestK=k=>GESTIONES.find(g=>g.k===k);' + gest + fn('reTrade') + fn('reSemilla')
    + ';globalThis.R=t=>{const r=reTrade(t);return r&&JSON.stringify(r.g)};globalThis.SEM=L=>reSemilla(L.map(reTrade));globalThis.EST=k=>!!(gestK(k)||{}).est;globalThis.KS=GESTIONES.map(g=>g.k).join();', ctx);
  return ctx;
};
const ctx = cargar(readFileSync(new URL('../index.html', import.meta.url), 'utf8'));
const g = t => JSON.parse(ctx.R(t));
const base = { fecha: '2026-12-01', horaAp: '15:40', num: 1, poiV2: true, poi: 'PDH', distPoi: '3' };

test('POI alcanzado (MFE ≥ distancia) → +distancia, aunque luego vuelva a BE', () => {
  assert.equal(g({ ...base, mfe: '3.5', volvioBE: 'No' }).liqSinBe, 3);
  assert.equal(g({ ...base, mfe: '3.5', volvioBE: 'Sí', mfeAntesBE: '1.2' }).liqSinBe, 3);
});
test('POI no alcanzado → −1R (sin BE), mientras «+ BE 1R» da 0', () => {
  const r = g({ ...base, mfe: '2', volvioBE: 'Sí', mfeAntesBE: '1.5' });
  assert.equal(r.liqSinBe, -1); assert.equal(r.liqBe1, 0);
  assert.equal(g({ ...base, mfe: '0.4' }).liqSinBe, -1);
});
test('sigue abierto al cierre → R al cierre', () => {
  assert.equal(g({ ...base, mfe: '1.5', volvioBE: 'Sí', mfeAntesBE: '1.5', abierto: true, rCierre: '0.8' }).liqSinBe, 0.8);
});
test('«Ninguno» = 2R; sin poiV2 → fuera (null)', () => {
  assert.equal(g({ ...base, poi: 'Ninguno', distPoi: '', mfe: '2.1', volvioBE: 'No' }).liqSinBe, 2);
  assert.equal(g({ ...base, poiV2: false, mfe: '2.1', volvioBE: 'No' }).liqSinBe, null);
});
test('en estudio, detrás de liqBe1 (no decide)', () => {
  assert.equal(ctx.EST('liqSinBe'), true);
  assert.match(ctx.KS, /liqBe1,liqSinBe$/);
});
test('semilla del Monte Carlo igual que en v50.2 (calibración RF-52 congelada)', () => {
  const v502 = cargar(execSync('git show d2bcdb7:index.html', { encoding: 'utf8', maxBuffer: 1 << 26 }));
  const L = [{ ...base, mfe: '3.5', volvioBE: 'No' }, { ...base, num: 2, mfe: '0.5' }, { ...base, num: 3, poiV2: false, mfe: '1.2', volvioBE: 'Sí', mfeAntesBE: '1.1' }];
  assert.equal(ctx.SEM(L), v502.SEM(L));
});
