// RF-117 · v50.9 · objetivo de cobro y consistency en funded. Caso real: MFFU 50K (10–21/12/2026). Ejecutar: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const fn = n => { const i = src.indexOf('\nfunction ' + n + '('); assert.ok(i >= 0, n); return src.slice(i, src.indexOf('\n}\n', i) + 2); };
const lin = a => { const i = src.indexOf('\n' + a); assert.ok(i >= 0, a); return src.slice(i, src.indexOf('\n', i + 1)); };
const ctx = {}; vm.createContext(ctx);
vm.runInContext("const CH_MIN_PCT=0.004,num=v=>+v||0,hoyES=()=>HOY,trFase=()=>T,baseCta=c=>c.balIni;var HOY='2026-12-22',T=[],MOVS=[];" + lin('const cobroUsd') + lin('const r2 =') + lin('const targetR =') + lin('const fmtR =') + fn('cicloCobro') + fn('capFunded')
  + ';globalThis.C=(c,bal,t,m,h)=>{T=t||[];MOVS=m||[];HOY=h||"2026-12-22";return cicloCobro(c,bal)};globalThis.K=(c,bal,t,m,h,e)=>{T=t||[];MOVS=m||[];HOY=h||"2026-12-22";const x=Object.assign({balance:bal,target:"2R fijo",riesgo:400},e);capFunded(x,c);return x};', ctx);
const mffu = { id: 'm', fase: 'Funded', tam: 50000, dd: 2000, minimo: 49396, lockMin: 50100, margenRetiro: 1, consistencia: 50, sinCons: false, cobroTipo: 'pct', cobroObj: 3, fechaFunded: '2026-12-10', balIni: 50000 };
const lucid = { ...mffu, tam: 25000, balIni: 25000, dd: 1000, minimo: 24472, lockMin: 25100, consistencia: 100 };
const reales = [['2026-12-10', 760], ['2026-12-10', 403], ['2026-12-11', 233.72], ['2026-12-14', -457.3], ['2026-12-16', -281.94], ['2026-12-21', 847.86]].map(([fecha, usd]) => ({ fecha, usd }));
const suma = t => t.reduce((a, x) => a + x.usd, 0);

test('caso real MFFU: cobra desde 53.600, límite 1.800 al día, mejor día 1.163 → cumple y no corta 2R', () => {
  const r = ctx.C(mffu, 50000 + suma(reales), reales);
  assert.equal(r.desde, 53600); assert.equal(Math.round(r.lim), 1800); assert.equal(r.mejor, 1163); assert.equal(r.pasada, false); assert.equal(r.listo, false); assert.equal(Math.round(r.tpHoy), 1800);
  assert.equal(ctx.K(mffu, 50000 + suma(reales), reales).target, '2R fijo');
});
test('segundo ciclo: tras retirar 1.500 quedan 750 al día → 2R de 400 $ se corta en 1,8R', () => {
  const ret = [{ cuenta: 'm', tipo: 'Retiro', fecha: '2027-01-10' }];
  const r = ctx.C(mffu, 52100, reales, ret, '2027-01-11'); assert.equal(r.desde, 53600); assert.equal(r.lim, 750);
  const e = ctx.K(mffu, 52100, reales, ret, '2027-01-11'); assert.equal(e.target, '1,8R fijo'); assert.equal(e.tpUsd, 750); assert.equal(e.targetOrig, '2R fijo');
});
test('lo ganado hoy resta; por debajo del 0,4 % (200 $) queda bloqueada hoy', () => {
  const ret = [{ cuenta: 'm', tipo: 'Retiro', fecha: '2027-01-10' }], h = '2027-01-11';
  assert.equal(ctx.C(mffu, 52600, [{ fecha: h, usd: 500 }], ret, h).tpHoy, 250);
  assert.equal(ctx.K(mffu, 52700, [{ fecha: h, usd: 600 }], ret, h).consAlcanzada, true);
});
test('si un día se pasa, el payout sube y no se recomienda hasta volver a cumplir', () => {
  const t = [{ fecha: '2026-12-10', usd: 2400 }, { fecha: '2026-12-11', usd: 1300 }];
  const r = ctx.C(mffu, 53700, t); assert.equal(r.pasada, true); assert.equal(r.desde, 54800); assert.equal(r.listo, false);
  assert.equal(ctx.C(mffu, 54800, t.concat({ fecha: '2026-12-14', usd: 1100 })).listo, true);
});
test('Lucid funded (100 % = sin consistency): 26.850 y sin corte propio', () => {
  const r = ctx.C(lucid, 26850, [{ fecha: '2026-12-10', usd: 1850 }]); assert.equal(r.desde, 25100 + 1000 + 750); assert.equal(r.lim, null); assert.equal(r.tpHoy, null); assert.equal(r.listo, true);
  assert.equal(ctx.K(lucid, 26000, []).target, '2R fijo');
});
test('1.er ciclo: aunque falten trades del primer día, el límite sale del balance inicial', () => assert.equal(ctx.C(mffu, 51495, reales.slice(2)).lim, 1800));
test('objetivo editable en $ por cuenta', () => assert.equal(ctx.C({ ...mffu, cobroTipo: 'usd', cobroObj: 500 }, 50000, []).desde, 52600));
