// RF-127 + RF-119 · tarjetas de Cuentas y Split trader. Funciones reales de index.html. Ejecutar: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const fn = n => { const i = src.indexOf('\nfunction ' + n + '('); assert.ok(i >= 0, n); return src.slice(i, src.indexOf('\n}\n', i) + 2); };
const lin = a => { const i = src.indexOf('\n' + a); assert.ok(i >= 0, a); return src.slice(i, src.indexOf('\n', i + 1)); };
const bloque = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return src.slice(i, j); };

const HOY = '2026-12-29'; // martes
// Reloj fijo en HOY: con el real, la prueba 3 fallaba desde el 30/12 (daba el día por cerrado)
const RD = Date, AHORA = RD.parse(HOY + 'T15:00:00Z');
class FD extends RD { constructor(...a) { a.length ? super(...a) : super(AHORA); } static now() { return AHORA; } }
const ctx = { console, Date: FD };
vm.createContext(ctx);
vm.runInContext(`
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isNaN(n) ? 0 : n; };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = x => (x == null || isNaN(x)) ? '—' : (x < 0 ? '−' : '') + String(Math.abs(Math.round(x))).split('').reverse().join('').replace(/(.{3})/g, '$1.').split('').reverse().join('').replace(/^./, m => m === '.' ? '' : m) + ' $';
const CIERRE_NY = 17;
const hoyES = () => '${HOY}';
const diasEntre = (a, b) => Math.floor((Date.parse(b) - Date.parse(a)) / 86400000);
const diaTz = (d) => d.toISOString().slice(0, 10), horaTz = () => '12';
const pausada = c => !!(c && c.pausaPayout);
const ddmmF = f => f ? String(f).slice(8, 10) + '/' + String(f).slice(5, 7) : '';
const baseCta = c => c.fechaFunded ? c.balIni : c.tam;
let SEL_CTA = null, MOVS = [], TR = {}, ST = {}, ULT = {}, CUENTAS = [], DOM = {};
const trFase = c => TR[c.id] || [], trCuenta = id => TR[id] || [];
const statsCuenta = c => ST[c.id] || { n: 0, wr: null, nRet: 0 };
const ultimaActividad = c => ULT[c.id] || '';
const rachaSL = c => (ST[c.id] || {}).racha || 0;
const $ = id => DOM[id];
` + lin('const splitVal') + lin('const cobroUsd') + lin('const r2 =')
  + fn('pnlCuenta') + fn('calcMinimo') + bloque('const INACT_SES_PCT', '// SL en la cuenta de reemplazo')
  + fn('estadoPropio') + fn('cicloCobro') + fn('normasFundDe') + lin('const ffSplitLee')
  + bloque('// RF-127 + RF-119 (mockup aprobado', '\nfunction dibujar(')
  + bloque('// RF-119: el formulario de Retiro', '// Contabilidad (mockup')
  + `;globalThis.__ = { tarjeta, cicloCobro, estadoPropio, etiquetaInact, inactInfo, splitVal, normasFundDe, ffSplitLee, ponSplitRetiro,
      set: (tr, st, ult, movs, ctas, dom) => { TR = tr || {}; ST = st || {}; ULT = ult || {}; MOVS = movs || [{ cuenta: 'f1', tipo: 'Retiro', fecha: '2026-12-20' }, { cuenta: 'f2', tipo: 'Retiro', fecha: '2026-12-20' }]; CUENTAS = ctas || []; DOM = dom || {}; },
      manual: v => { if (v !== undefined) MSPLIT_MANUAL = v; return MSPLIT_MANUAL; } };`, ctx);
const A = ctx.__;
const sin = (id, d) => { const x = {}; x[id] = new Date(Date.parse(HOY) - d * 86400000).toISOString().slice(0, 10); return x; };
const EV = {}, FU = {};
const C = {
  e1: { id: 'e1', nombre: 'Lucid 25K #2', firma: 'Lucid', fase: 'Evaluación', estado: 'Activa', activa: true, tam: 25000, dd: 1000, balance: 25840, minimo: 24840, objetivo: 1250, inactividad: 30, tipoDD: 'Trailing EOD', lockMin: 25100 },
  e2: { id: 'e2', nombre: 'Lucid 50K #1', firma: 'Lucid', fase: 'Evaluación', estado: 'Activa', activa: true, tam: 50000, dd: 2000, balance: 48900, minimo: 48000, objetivo: 3000, inactividad: 30, tipoDD: 'Trailing EOD', lockMin: 50100 },
  e3: { id: 'e3', nombre: 'MFFU 25K #1', firma: 'MFFU', fase: 'Evaluación', estado: 'Activa', activa: true, tam: 25000, dd: 1000, balance: 26320, minimo: 25100, objetivo: 1250, inactividad: 7, tipoDD: 'Trailing EOD', lockMin: 25100 },
  f1: { id: 'f1', nombre: 'MFFU 50K F1', firma: 'MFFU', fase: 'Funded', estado: 'Activa', activa: true, enTurno: true, tam: 50000, dd: 2000, balance: 52850, minimo: 50100, lockMin: 50100, margenRetiro: 1, retirosMax: 4, splitTrader: 80, consistencia: 50, cobroTipo: 'pct', cobroObj: 3, fechaFunded: '2026-12-10', balIni: 50000, inactividad: 7, tipoDD: 'Trailing EOD', normasFunded: {} },
  f2: { id: 'f2', nombre: 'Lucid 25K F1', firma: 'Lucid', fase: 'Funded', estado: 'Activa', activa: true, tam: 25000, dd: 1000, balance: 27180, minimo: 25100, lockMin: 25100, margenRetiro: 1, retirosMax: 4, splitTrader: 90, consistencia: 100, cobroTipo: 'pct', cobroObj: 3, fechaFunded: '2026-12-01', balIni: 25000, inactividad: 30, tipoDD: 'Trailing EOD', normasFunded: {} },
  f3: { id: 'f3', nombre: 'Lucid 100K F1', firma: 'Lucid', fase: 'Funded', estado: 'Activa', activa: true, tam: 100000, dd: 3000, balance: 101200, minimo: 98600, lockMin: 100100, margenRetiro: 1, retirosMax: 4, splitTrader: 90, consistencia: 100, cobroTipo: 'pct', cobroObj: 3, fechaFunded: '2026-12-01', balIni: 100000, inactividad: 30, tipoDD: 'Trailing EOD', normasFunded: {} },
  fSin: { id: 'fSin', nombre: 'Lucid 50K F2', firma: 'Lucid', fase: 'Funded', estado: 'Activa', activa: true, tam: 50000, dd: 2000, balance: 51200, minimo: 49400, lockMin: 50100, margenRetiro: 1, retirosMax: 4, splitTrader: null, consistencia: 100, cobroTipo: 'pct', cobroObj: 3, fechaFunded: '2026-12-01', balIni: 50000, inactividad: 30, tipoDD: 'Trailing EOD', normasFunded: {} },
};
const ST = { e1: { n: 18, wr: .5, nRet: 0 }, e2: { n: 22, wr: .41, nRet: 0, racha: 2 }, e3: { n: 15, wr: .53, nRet: 0 },
  f1: { n: 26, wr: .46, nRet: 1 }, f2: { n: 31, wr: .48, nRet: 2 }, f3: { n: 12, wr: .42, nRet: 0, racha: 2 }, fSin: { n: 9, wr: .44, nRet: 0 } };
const ULT = { ...sin('e1', 1), ...sin('e2', 3), ...sin('e3', 0), ...sin('f1', 1), ...sin('f2', 2), ...sin('f3', 4), ...sin('fSin', 1) };
// f1 y f2 van por un ciclo posterior: su inicio sale del último 💵 Retiro (balance − lo ganado desde entonces), no del balance de la funded
const TR = { f1: [{ fecha: '2026-12-27', usd: 330 }, { fecha: '2026-12-28', usd: 420 }], f2: [{ fecha: '2026-12-27', usd: 1080 }] };
Object.values(C).forEach(c => c.syncAt = Date.parse('2026-12-29T12:00:00Z'));
const tar = (c, e) => { A.set(TR, ST, ULT); return A.tarjeta(c, e); };
const limpio = h => h.replace(/<[^>]+>/g, ' ').replace('⟳', ' ').replace(/\s+/g, ' ');

test('1 · cuentas del mockup: textos y porcentajes', () => {
  assert.match(limpio(tar(C.e1)), /Lucid 25K #2 Evaluación · en rotación 25\.840 \$ \+3,36 % Progress 67 % faltan 410 \$ · objetivo 26\.250 \$ Margin to Max DD 100 % quedan 1\.000 \$ de 1\.000 \$ · suelo 24\.840 \$ Sin operar 1 día · 18 trades · 50 % WR/);
  assert.match(limpio(tar(C.e2)), /Progress 0 % faltan 4\.100 \$ · objetivo 53\.000 \$ Margin to Max DD 45 % quedan 900 \$ de 2\.000 \$ · suelo 48\.000 \$ Sin operar 3 días · 22 trades · 41 % WR · 🟡 2 SL/);
  const e3 = tar(C.e3); assert.match(e3, /tag ok">Objetivo alcanzado/); assert.match(limpio(e3), /Progress 100 % objetivo 26\.250 \$ Margin to Max DD 100 % quedan 1\.220 \$ · suelo 25\.100 \$/);
  assert.match(limpio(tar(C.f1)), /MFFU 50K F1 Funded · en turno 52\.850 \$ \+5,70 % Progress 50 % faltan 750 \$ · retiro desde 53\.600 \$ Margin to Max DD 100 % quedan 2\.750 \$ · suelo bloqueado en 50\.100 \$ Retira 1\.500 \$ · cobra 1\.200 \$ \(80 %\) · retiros 1\/4 Sin operar 1 día · 26 trades · 46 % WR Mejor día 420 \$ de 750 \$/);
  const f2 = tar(C.f2); assert.match(f2, /tag ok">Puede cobrar/);
  assert.match(limpio(f2), /Progress 100 % retiro desde 26\.850 \$ Margin to Max DD 100 % quedan 2\.080 \$ · suelo bloqueado en 25\.100 \$ Retira 1\.080 \$ · cobra 972 \$ \(90 %\) · retiros 2\/4/);
  assert.match(limpio(tar(C.f3)), /Progress 19 % faltan 4\.900 \$ · retiro desde 106\.100 \$ Colchón: se bloquea al cerrar en 103\.100 \$ · faltan 1\.900 \$ Margin to Max DD 86 % quedan 2\.600 \$ de 3\.000 \$ · suelo 98\.600 \$ Retira 3\.000 \$ · cobra 2\.700 \$ \(90 %\) · retiros 0\/4/);
  const fs = tar(C.fSin); assert.match(limpio(fs), /Progress 33 % faltan 2\.400 \$ · retiro desde 53\.600 \$ Colchón: se bloquea al cerrar en 52\.100 \$ · faltan 900 \$ Margin to Max DD 90 % quedan 1\.800 \$ de 2\.000 \$ · suelo 49\.400 \$ Retira 1\.500 \$ · retiros 0\/4/);
  assert.doesNotMatch(fs, /cobra [0-9]|cobra el/);
});

test('2 · cicloCobro: campos de antes iguales + base y sinCons; estadoPropio', () => {
  A.set(TR, ST, ULT);
  const r = A.cicloCobro(C.f1, 52850);
  assert.deepEqual({ obj: r.obj, suelo: r.suelo, desde: r.desde, mejor: r.mejor, lim: r.lim, pasada: r.pasada, tpHoy: r.tpHoy, listo: r.listo },
    { obj: 1500, suelo: 52100, desde: 53600, mejor: 420, lim: 750, pasada: false, tpHoy: 750, listo: false });
  assert.equal(r.base, 52100); assert.equal(r.sinCons, 53600);
  const p = A.estadoPropio({ ...C.e1, syncAt: Date.parse('2026-12-28T12:00:00Z') });
  assert.equal(p.balance, 25840); assert.equal(p.minimo, 24840); assert.equal(p.margen, 1000); assert.equal(p.bloqueado, false);
});

test('3 · colchón: antes de bloquear, bloqueado, segundo ciclo, Estático y sin lockMin', () => {
  const f3 = tar(C.f3); assert.match(f3, /data-col/); assert.match(f3, /Colchón: se bloquea al cerrar en 103\.100 \$ · faltan 1\.900 \$/);
  assert.match(f3, /left:50\.8/);
  assert.doesNotMatch(tar(C.f1), /data-col/); // segundo ciclo, suelo ya bloqueado
  assert.match(limpio(tar(C.f1)), /suelo bloqueado en 50\.100 \$/);
  assert.doesNotMatch(tar({ ...C.f3, tipoDD: 'Estático' }), /data-col/);
  assert.doesNotMatch(tar({ ...C.f3, lockMin: 0 }), /data-col/);
  const pasado = tar({ ...C.fSin, balance: 52500 }); // ya pasó el cierre, suelo sin bloquear: marca sin «faltan»
  assert.match(pasado, /Colchón: se bloquea al cerrar en 52\.100 \$"/);
});

test('4 · por consistency: frena, no frena y falta por las dos cosas', () => {
  const cons = { ...C.f1, syncAt: Date.parse('2026-12-29T12:00:00Z'), id: 'fCons', nombre: 'MFFU 50K F2', enTurno: false, balance: 53650 };
  A.set({ fCons: [{ fecha: '2026-12-27', usd: 650 }, { fecha: '2026-12-28', usd: 900 }] }, { fCons: { n: 24, wr: .46, nRet: 1 } }, sin('fCons', 0), [{ cuenta: 'fCons', tipo: 'Retiro', fecha: '2026-12-20' }]);
  const h = A.tarjeta(cons);
  assert.match(limpio(h), /Progress 86 % faltan 250 \$ por consistency · retiro desde 53\.900 \$/);
  assert.doesNotMatch(tar(C.f1), /por consistency/); // falta por las dos cosas (balance bajo el umbral sin consistency)
  assert.doesNotMatch(tar({ ...cons, balance: 53950 }), /por consistency/); // ya llegó
});

test('5 · etiquetas: orden e inactividad (hoy, miércoles, lejos, festivo/finde, sin sesiones)', () => {
  assert.equal(A.etiquetaInact({ fin: HOY }).tx, 'Operar hoy');
  assert.equal(A.etiquetaInact({ fin: '2026-12-30' }).tx, 'Operar hasta el miércoles');
  assert.equal(A.etiquetaInact({ fin: '2027-01-08' }).tx, 'Operar hasta el viernes 08/01');
  assert.equal(A.etiquetaInact({ fin: '2027-01-01' }).tx, 'Operar hasta el jueves'); // 01/01 festivo
  assert.equal(A.etiquetaInact({ fin: '2027-01-03' }).tx, 'Operar hasta el jueves'); // finde + festivo
  const sinSes = A.etiquetaInact({ fin: '2026-12-28' }); assert.equal(sinSes.tx, 'Revisar inactividad'); assert.equal(sinSes.clase, 'q');
  const inac = { ...C.f1, syncAt: Date.parse('2026-12-29T12:00:00Z'), id: 'fInac', nombre: 'MFFU 50K F3', enTurno: false, balance: 52600, pausaPayout: '2026-12-27' };
  A.set({}, { fInac: { n: 19, wr: .47, nRet: 1 } }, sin('fInac', 5));
  const h = A.tarjeta(inac); // inactividad manda sobre payout
  assert.match(h, /tag warn">Operar hasta el miércoles/); assert.match(h, /warnTx">Sin operar 5 días/);
  assert.match(limpio(h), /⏸ Payout desde 27\/12 · reanudar/);
});

test('5b · el % va sobre el balance con que empezó la funded, no sobre el tamaño; una fase que no es Evaluación no muestra Progress', () => {
  A.set({}, {}, {}, []);
  assert.match(limpio(A.tarjeta({ ...C.f3, balIni: 101000 })), /\+0,20 %/);
  const cp = A.tarjeta({ ...C.e1, fase: 'Capital propio' });
  assert.doesNotMatch(cp, /Progress|Pasar a funded/); assert.match(cp, /💵 Retiro/);
});

test('6 · líder en pausa por payout: enseña su propio balance y margen', () => {
  const lider = { ...C.f2, id: 'lid', nombre: 'Lucid 25K F3', balance: 27450, pausaPayout: '2026-12-27' };
  A.set({}, { lid: { n: 33, wr: .48, nRet: 2 } }, sin('lid', 2));
  const h = A.tarjeta(lider, { balance: 99999, margen: 8888, minimo: 91111, bloqueado: true, actua: { id: 'copia' } });
  assert.match(limpio(h), /27\.450 \$/); assert.doesNotMatch(h, /99\.999|8\.888/);
  assert.match(limpio(h), /quedan 2\.350 \$ · suelo bloqueado en 25\.100 \$/);
  assert.match(h, /tag warn">Payout en trámite/);
});

test('7 · reserva, pasada, quemada, funded sin normas y margen bajo 0', () => {
  const res = { ...C.e1, id: 'res', nombre: 'Lucid 25K #5', activa: false, balance: 25000, minimo: 24000 };
  A.set({}, { res: { n: 0, wr: null, nRet: 0 } }, sin('res', 6));
  assert.match(limpio(A.tarjeta(res)), /Evaluación · reserva 25\.000 \$ 0,00 % Progress 0 % faltan 1\.250 \$ · objetivo 26\.250 \$ Margin to Max DD 100 % quedan 1\.000 \$ de 1\.000 \$ · suelo 24\.000 \$ Sin operar 6 días · 0 trades/);
  for (const [est, bal, n, wr, racha] of [['Pasada', 26280, 21, .52, 0], ['Quemada', 23980, 17, .29, 4]]) {
    const c = { ...C.e1, id: est, nombre: 'Lucid 25K #0', estado: est, activa: false, balance: bal, minimo: 24000 };
    A.set({}, { [est]: { n, wr, nRet: 0, racha } }, sin(est, 3));
    const h = A.tarjeta(c);
    assert.doesNotMatch(h, /Progress|Margin|Sin operar|tag/); assert.match(limpio(h), new RegExp('Evaluación · ' + est.toLowerCase()));
    assert.equal((h.match(/<button/g) || []).length, 1); // solo ✏️
  }
  const sinNormas = { ...C.f2, id: 'fsn', retirosMax: 0, normasFunded: null };
  A.set({}, { fsn: { n: 5, wr: .4, nRet: 0 } }, sin('fsn', 1));
  const h = A.tarjeta(sinNormas);
  assert.doesNotMatch(h, /Progress|Retira/); assert.match(h, /Margin to Max DD/); assert.match(h, /★ Pasar a funded/);
  const roja = tar({ ...C.e1, id: 'eRoja', balance: 24180, minimo: 24000 });
  assert.match(limpio(roja), /Margin to Max DD 18 % quedan 180 \$ de 1\.000 \$ · suelo 24\.000 \$/);
  const bajo = tar({ ...C.e1, balance: 23900, minimo: 24000 });
  assert.match(limpio(bajo), /Margin to Max DD 0 % quedan −100 \$ de 1\.000 \$/);
});

test('8 · splitTrader: válido, vacío, inválido, herencia y mSplit al cambiar de cuenta', () => {
  assert.equal(A.splitVal(80), 80); assert.equal(A.splitVal(''), null); assert.equal(A.splitVal(0), null);
  assert.equal(A.splitVal(101), null); assert.equal(A.splitVal('abc'), null);
  A.set({}, {}, {}, [], [], { ffSplit: { value: '' } }); assert.equal(A.ffSplitLee(), null);
  A.set({}, {}, {}, [], [], { ffSplit: { value: '85' } }); assert.equal(A.ffSplitLee(), 85);
  A.set({}, {}, {}, [], [], { ffSplit: { value: '120' } }); assert.ok(Number.isNaN(A.ffSplitLee()));
  assert.equal(A.normasFundDe({ normasFunded: { splitTrader: 80 }, splitTrader: 90 }).splitTrader, 80);
  assert.equal(A.normasFundDe({ normasFunded: {}, splitTrader: 90 }).splitTrader, 90);
  assert.equal(A.normasFundDe({ tam: 50000, dd: 2000, splitTrader: null }).splitTrader, null);
  const dom = { mCta: { value: 'f1' }, mSplit: { value: '90' } };
  A.set({}, {}, {}, [], [C.f1, C.fSin], dom); A.ponSplitRetiro(); assert.equal(dom.mSplit.value, 80);
  dom.mCta.value = 'fSin'; A.ponSplitRetiro(); assert.equal(dom.mSplit.value, 90); // sin %: 90, como hoy
  A.manual(true); assert.equal(A.manual(), true); A.ponSplitRetiro(); assert.equal(A.manual(), false);
});
