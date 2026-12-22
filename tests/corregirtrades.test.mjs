// RF-76 · v52 · Vista administrador: solo se deja escribir el trade que se está corrigiendo, y cada corrección queda registrada.
// Carga las funciones REALES de index.html. Ejecutar: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const trozo = (a, b) => { const i = src.indexOf(a); assert.ok(i >= 0, a); return src.slice(i, src.indexOf(b, i)); };
const ctx = { Date, Promise, Error, String }; vm.createContext(ctx);
vm.runInContext('let U={uid:"javier"},db={};const $=()=>null,doc=()=>({}),collection=()=>({}),ESC=[];const _setDoc=(r)=>{ESC.push("set "+r.path);return Promise.resolve();},_deleteDoc=(r)=>{ESC.push("del "+r.path);return Promise.resolve();},_writeBatch=()=>({set(r){ESC.push("set "+r.path);},update(){},delete(){},commit:()=>Promise.resolve()});'
  + trozo('let VU = null', '\n// ---------- v14') + trozo('function cambiosTrade(', '\nasync function guardarTrade')
  + ';globalThis.api={ESC,ver:(u,t)=>{VU=u;RO_TR=t||"";ESC.length=0;},setDoc,deleteDoc,writeBatch,cambiosTrade,corrTxt};', ctx);
const A = ctx.api, r = p => ({ path: p }), J = 'users/jose/trades/t1', plano = x => JSON.parse(JSON.stringify(x));

test('en la vista de José solo pasa el trade que se está corrigiendo', async () => {
  A.ver('jose', 't1');
  const b = A.writeBatch({}); b.set(r(J), {}); await b.commit();
  assert.deepEqual(plano(A.ESC), ['set ' + J]);
  for (const p of ['users/jose/trades/t2', 'users/jose/cuentas/c1', 'users/jose/checklists/2026-12-22', 'users/jose/meta/sync', 'users/pedro/trades/t1', 'users/jose'])
    await assert.rejects(A.setDoc(r(p), {}), /solo se corrigen trades/, p);
});
test('un lote que mezcla el trade con una cuenta no se guarda', async () => {
  A.ver('jose', 't1'); const b = A.writeBatch({}); b.set(r(J), {}); b.set(r('users/jose/cuentas/c1'), {});
  await assert.rejects(b.commit(), /solo se corrigen trades/);
});
test('sin corrección en curso, la vista de José sigue siendo de solo lectura (y no se borra)', async () => {
  A.ver('jose', ''); await assert.rejects(A.setDoc(r(J), {})); await assert.rejects(A.deleteDoc(r(J)));
});
test('en la vista propia nada cambia', async () => {
  A.ver(null, ''); await A.setDoc(r('users/javier/cuentas/c1'), {}); await A.deleteDoc(r('users/javier/trades/t9')); assert.equal(A.ESC.length, 2);
});
test('registro: campos cambiados con antes y después; sin las gestiones derivadas', () => {
  const c = plano(A.cambiosTrade({ '¿Siguió el Plan?': 'Sí', 'R 2R fijo': '2', 'R Plan': '1', Zona: 'x' }, { '¿Siguió el Plan?': 'No', 'Preguntas Fallidas': 'P3', 'R 2R fijo': '-1', Zona: 'x' }));
  assert.deepEqual(c, [{ campo: '¿Siguió el Plan?', antes: 'Sí', despues: 'No' }, { campo: 'Preguntas Fallidas', antes: '', despues: 'P3' }]);
  assert.match(A.corrTxt({ por: 'Javier', at: Date.parse('2026-12-22T14:10:00+01:00'), cambios: c }), /^Javier · 22\/12 14:10 · ¿Siguió el Plan\?: Sí → No · Preguntas Fallidas: — → P3$/);
});
test('sin cambios no hay registro; completar un rápido es una sola línea', () => {
  assert.equal(A.cambiosTrade({ a: '1' }, { a: 1 }).length, 0); assert.equal(A.cambiosTrade(undefined, { a: '1' }).length, 1);
});
