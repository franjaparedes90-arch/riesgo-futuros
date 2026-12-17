// RF-107 · v50.2 · registro de cada sincronización: qué se guarda y cuándo un Guardar corrige al anterior.
// Carga las funciones REALES de index.html. Ejecutar: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const fn = n => { const i = src.indexOf('\nfunction ' + n + '('); assert.ok(i >= 0, n); return src.slice(i, src.indexOf('\n}\n', i) + 2); };
const linea = n => { const i = src.indexOf('\nconst ' + n + ' = '); assert.ok(i >= 0, n); return src.slice(i, src.indexOf('\n', i + 1)); };
const ctx = { Intl, Date }; vm.createContext(ctx);
vm.runInContext('let SYNCS=[],TRADES=[],MOVS=[],SYNC_META={at:500},V;const doc=x=>x,ucol=x=>x,valoresApp=()=>V;'
  + ['num', 'r2', 'fmtTz', 'diaTz', 'hoyES'].map(linea).join('') + ['trCuenta', 'baseSync', 'regSync'].map(fn).join('')
  + ';globalThis.S=o=>{SYNCS=o.S;TRADES=o.T||[];MOVS=o.M||[];V=o.V;};globalThis.G=(c,...a)=>{let r;regSync({set:(_,d)=>{r=d}},c,...a);return JSON.stringify(r);};', ctx);
const G = (...a) => JSON.parse(ctx.G(...a));
const now = Date.now(), c = { id: 'A', tam: 25000, syncAt: now - 1000 };
const u = { _id: 'x1', cuenta: 'A', at: now - 1000, balApp: 24767, balFirma: 24612, minApp: 23600, minFirma: 23500, syncAntes: 111, ronda: 222 };
const V = { balance: 24612, minimo: 23500 };

test('primera sincronización: dif., sync anterior y ronda', () => {
  ctx.S({ S: [], V: { balance: 24767, minimo: 23600 } });
  assert.deepEqual(G(c, 24612, 23500, now, 'banner'), { cuenta: 'A', at: now, origen: 'banner', balApp: 24767, balFirma: 24612, minApp: 23600, minFirma: 23500, dif: -155, difPct: -0.62, tam: 25000, syncAntes: now - 1000, ronda: 500, corrige: '' });
});
test('corrección: se compara con la app de antes de la primera y hereda sync anterior y ronda', () => {
  ctx.S({ S: [u], V }); const r = G(c, 24600, null, now, 'ventana');
  assert.equal(r.corrige, 'x1'); assert.equal(r.dif, -167); assert.equal(r.minFirma, 23500); assert.equal(r.syncAntes, 111); assert.equal(r.ronda, 222);
});
for (const [n, o, cc] of [
  ['trade registrado después', { T: [{ cuenta: 'A', registrado: now, usd: 1 }] }, c],
  ['movimiento registrado después', { M: [{ cuenta: 'A', registrado: now }] }, c],
  ['reset o paso a funded después (syncAt distinto)', {}, { ...c, syncAt: now }],
  ['otro día', { S: [{ ...u, at: now - 2 * 864e5 }] }, { ...c, syncAt: now - 2 * 864e5 }]])
  test('no es corrección: ' + n, () => { ctx.S({ S: [u], V, ...o }); const r = G(cc, 24600, null, now, 'banner'); assert.equal(r.corrige, ''); assert.equal(r.balApp, 24612); assert.equal(r.dif, -12); });
test('solo el mínimo: el balance de la firma queda vacío, sin una dif. 0 falsa', () => {
  ctx.S({ S: [], V }); const r = G(c, null, 23550, now, 'edicion');
  assert.equal(r.balFirma, null); assert.equal(r.dif, null); assert.equal(r.difPct, null); assert.equal(r.minFirma, 23550);
});
