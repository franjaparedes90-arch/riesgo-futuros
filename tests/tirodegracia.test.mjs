// RF-122 · v54 · tiro de gracia, Trailing DD alcanzado y daily loss limit contra el riesgo vigente. Ejecutar: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const fn = n => { const i = src.indexOf('\nfunction ' + n + '('); assert.ok(i >= 0, n); return src.slice(i, src.indexOf('\n}\n', i) + 2); };
const linea = n => { const i = src.indexOf('\nconst ' + n + ' = '); assert.ok(i >= 0, n); return src.slice(i, src.indexOf('\n', i + 1)); };
const ctx = { Intl, Date }; vm.createContext(ctx);
vm.runInContext('let CUENTAS=[],GRUPOS=[],HOY={};const MODELO_SEL="",TM={"Aceleración":{riesgo:.01,target:"2R fijo"},"Normal":{riesgo:.008,target:"2R fijo"},"Defensa":{riesgo:.006,target:"1,5R fijo"},"Crítica":{riesgo:.004,target:"1,5R fijo"}};'
  + 'const CH_R_PCT=0.01,CH_MIN_PCT=0.004;const reDecidir=()=>null,inactRiesgo=()=>[],reComision=()=>0,cicloCobro=()=>({tpHoy:null}),pnlCuenta=id=>({dias:{},postSync:0,hoy:HOY[id]||0,tpHoy:0}),esc=x=>x,nomCorto=c=>c.nombre;'
  + ['UMBRAL_NORMAL', 'fmtTz', 'diaTz', 'horaTz', 'EST_RANK', 'grupoDeLider', 'grupoDeCopia', 'pausada', 'fmtR', 'targetR', 'money', 'money2', 'fuera', 'cola', 'ddNom'].map(linea).join('')
  + ['calcMinimo', 'calcEstado', 'aplicarGracia', 'limiteDia', 'aplicarChallenge', 'decorarTarget', 'inactTurno', 'cuentaOperar', 'estadoPropio', 'estadoCuentas', 'capFunded', 'reAplicarTarjeta', 'bloqueoDia', 'aplicarPasar', 'aplicarGrupos', 'grupoCalc', 'graciaHtml'].map(fn).join('')
  + ';globalThis.R=(C,hoy,G)=>{CUENTAS=C;HOY=hoy||{};GRUPOS=G||[];const E=estadoCuentas();return{E,op:cuentaOperar(E),h:graciaHtml};};', ctx);
const cta = (id, balance, x) => Object.assign({ id, nombre: id, fase: 'Funded', estado: 'Activa', activa: true, tam: 25000, dd: 1000, dll: 0, balance, minimo: 24250, lockMin: 0, lockCierre: 0, tipoDD: 'Trailing EOD', syncAt: 0, objetivo: 0, consistencia: 0, sinCons: true }, x);
const ev = (id, balance, x) => cta(id, balance, Object.assign({ fase: 'Evaluación', objetivo: 1250 }, x));
const uno = (c, hoy) => ctx.R([Object.assign(c, { enTurno: true })], { [c.id]: hoy || 0 }).E[0];

test('caso #51: 30,50 $ de margen → arriesga 30 $ con la etiqueta; el target sigue en R', () => {
  const e = uno(cta('F1', 24280.5)); assert.equal(e.riesgo, 30); assert.equal(e.gracia.queda, 30); assert.equal(e.target, '1,5R fijo'); assert.equal(e.tpUsd, 45); assert.ok(!e.ddAlc);
});
test('margen igual al riesgo o mayor: nada cambia', () => { for (const m of [100, 101, 400]) { const e = uno(cta('F1', 24250 + m)); assert.ok(!e.gracia && !e.ddAlc); assert.ok(e.riesgo >= 100); } });
test('Eval: por debajo del 0,4 % es tiro de gracia con reset; por encima, la escalera de siempre', () => {
  let e = uno(ev('E', 24280)); assert.equal(e.riesgo, 30); assert.ok(e.gracia && e.resetRec);
  e = uno(ev('E', 24250 + 150)); assert.equal(e.riesgo, 100); assert.ok(!e.gracia && !e.resetRec);
  e = uno(ev('E', 24250 + 240)); assert.equal(e.riesgo, 120); assert.ok(!e.gracia);
});
test('Trailing DD alcanzado (caso F1 24.246): se salta y opera la siguiente, sin riesgo ni target', () => {
  for (const b of [24246, 24250, 24250.5]) {
    const r = ctx.R([cta('A', b, { enTurno: true }), cta('B', 25000)]);
    assert.equal(r.op.c.id, 'B'); assert.equal(r.E[0].riesgo, 0); assert.equal(r.E[0].target, '—'); assert.ok(r.E[0].ddAlc);
  }
  assert.equal(ctx.R([cta('A', 24246, { enTurno: true }), ev('B', 24200)]).op, null);
});
test('daily loss limit contra el riesgo vigente: 2R no avisa, 1R avisa, menos bloquea', () => {
  const c = () => cta('A', 24350, { dll: 600 }); // Crítica: 1R = 100 $
  let e = uno(c(), -400); assert.ok(!e.dllUlt && !e.bloqDia);
  e = uno(c(), -480); assert.equal(e.dllUlt.queda, 120); assert.equal(e.riesgo, 100); assert.ok(!e.bloqDia);
  e = uno(c(), -500); assert.equal(e.dllUlt.queda, 100); assert.ok(!e.bloqDia);
  e = uno(c(), -501); assert.equal(e.bloqDia.motivo, 'Daily loss limit: quedan 99 $ (riesgo 100 $)'); assert.ok(!e.gracia);
});
test('Eval: el daily loss limit no baja el riesgo ni da tiro de gracia; pasa de cuenta', () => {
  const r = ctx.R([ev('A', 25000, { dll: 600, enTurno: true }), cta('B', 25000)], { A: -420 });
  assert.equal(r.E[0].riesgo, 250); assert.match(r.E[0].bloqDia.motivo, /quedan 180 \$ \(riesgo 250 \$\)/); assert.ok(!r.E[0].gracia && !r.E[0].resetRec); assert.equal(r.op.c.id, 'B');
});
const G = [{ id: 'g', nombre: 'Grupo 1', lider: 'A', copias: ['B'] }];
test('grupo: una en tiro de gracia → todo el grupo arriesga lo que le queda', () => {
  for (const [a, b, quien] of [[25250, 24280, 'B'], [24280, 25250, 'A']]) {
    const r = ctx.R([cta('A', a, { enTurno: true }), cta('B', b, { activa: false })], {}, G);
    assert.equal(r.op.riesgo, 30); assert.equal(r.op.gracia.c.id, quien); assert.equal(r.op.tpUsd, targ(r.op) * 30); assert.match(r.h(r.op), /de <b>[AB]<\/b>: se arriesga todo/);
  }
});
const targ = e => parseFloat(e.target.replace(',', '.'));
test('grupo: una con el Trailing DD alcanzado → se salta el grupo entero', () => {
  const r = ctx.R([cta('A', 25250, { enTurno: true }), cta('B', 24200, { activa: false }), cta('C', 25000)], {}, G);
  assert.equal(r.op.c.id, 'C'); assert.equal(r.E[0].ddAlc.length, 1); assert.equal(r.E[0].ddAlc[0].c.id, 'B'); assert.equal(r.E[0].riesgo, 0);
});
test('grupo: el daily loss limit se compara con el riesgo del grupo, no con el propio de cada una', () => {
  const C = b => [cta('A', 24400, { enTurno: true }), ev('B', 25000, { activa: false, dll: b })];
  let r = ctx.R(C(180), {}, G); assert.ok(!r.op.bloqDia); assert.equal(r.op.dllUlt.c.id, 'B'); // riesgo del grupo 100 $
  r = ctx.R(C(90), {}, G); assert.equal(r.op, null); assert.match(r.E[0].bloqDia.motivo, / · B$/);
});
test('cuentas pausadas por payout fuera del grupo: no cuentan para el tiro de gracia', () => {
  const r = ctx.R([cta('A', 25250, { enTurno: true }), cta('B', 24200, { activa: false, pausaPayout: '2026-12-20' })], {}, G);
  assert.ok(r.op && !r.op.ddAlc && !r.op.gracia);
});
