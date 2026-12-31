// RF-116 + RF-74 · columnas de Monte Carlo y normas que mandan. Funciones REALES de index.html.
// Ejecutar: node --test tests/*.test.mjs (la comparación con c411a05 necesita el historial completo de git)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';

const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const corta = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return s.slice(i, j); };
function app(codigo) {
  const ctx = { console, setTimeout, CUENTAS: [], CH_R_PCT: 0.01, CH_MIN_PCT: 0.004,
    num: v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isNaN(n) ? 0 : n; },
    money: x => x == null || isNaN(x) ? '—' : Math.round(x) + ' $',
    firmaKey: s => String(s || '').trim().toLowerCase(), normasDe: c => c };
  vm.createContext(ctx);
  vm.runInContext(codigo + ';globalThis.__={reChReal,reChOpciones,reChSel,reSimParalelo,reMonteCarlo,reMcManda,RE_MC_COLS:typeof RE_MC_COLS!=="undefined"?RE_MC_COLS:null,rePrecioMedio:typeof rePrecioMedio!=="undefined"?rePrecioMedio:null,reCostPerFunded:typeof reCostPerFunded!=="undefined"?reCostPerFunded:null,reMcCelda:typeof reMcCelda!=="undefined"?reMcCelda:null,cols:()=>({mc:RE_MC_COLS.filter(reMcColVis).map(c=>c.k),rk:RE_COLS.filter(reColVis).map(c=>c.k)}),setCols:(mc,rk)=>{RE_MC_COL=mc;RE_COL=rk;}};', ctx);
  return Object.assign(ctx.__, { setCuentas: L => { ctx.CUENTAS = L; } });
}
const A = app(corta(src, 'const RE_MODELOS', '// Caché en memoria'));
// cuenta challenge en rotación con sus normas; extra pisa lo que haga falta
const cta = (cons, fecha, extra = {}) => Object.assign({ firma: 'Lucid', tam: 25000, objetivo: 1250, dd: 1000, minimo: 24000,
  sinCons: cons == null, consistencia: cons ?? 0, tipoDD: 'Trailing EOD', lockMin: 25100, fecha,
  activa: true, estado: 'Activa', fase: 'Evaluación', coste: 0 }, extra);
const rep = (n, c) => Array.from({ length: n }, () => Object.assign({}, c));

// ---- B · RF-74: normas que más se repiten en rotación ----
test('RF-74 tabla B: 3×50 % + 1×40 % manda 50 % (fuera la consistencia más restrictiva)', () => {
  A.setCuentas([...rep(3, cta(50, '2026-12-01')), cta(40, '2026-12-10')]);
  const r = A.reChReal(); assert.equal(r.N, 4); assert.equal(r.P.cons, 0.5); assert.match(r.P.nom, /50 %/);
});
test('RF-74 tabla B: 3 Lucid 40 % + 1 MFFU 50K sin consistencia más nueva manda Lucid 40 % (existe)', () => {
  A.setCuentas([...rep(3, cta(40, '2026-12-01')),
    cta(null, '2026-12-10', { firma: 'MFFU', tam: 50000, objetivo: 3000, dd: 2000, minimo: 48000, lockMin: 0 })]);
  const r = A.reChReal(); assert.equal(r.P.firma, 'Lucid'); assert.equal(r.P.cons, 0.4);
  assert.ok(A.reChOpciones().some(o => o.key === r.P.key), 'las normas elegidas son de una compra que existe');
  assert.equal(A.reChSel().prueba, false);
});
test('RF-74 tabla B: 3×40 % + 1×50 % más nueva sigue mandando 40 %', () => {
  A.setCuentas([...rep(3, cta(40, '2026-12-01')), cta(50, '2026-12-10')]);
  assert.equal(A.reChReal().P.cons, 0.4);
});
test('RF-74 empate por cantidad: gana la compra más reciente; empate en fecha: primero en reChOpciones()', () => {
  A.setCuentas([...rep(2, cta(40, '2026-12-01')), ...rep(2, cta(50, '2026-12-10'))]);
  assert.equal(A.reChReal().P.cons, 0.5);
  A.setCuentas([...rep(2, cta(50, '2026-12-10')), ...rep(2, cta(40, '2026-12-10'))]);
  const L = A.reChOpciones();
  assert.equal(A.reChReal(L).P.key, L[0].key);
});
test('RF-74 sin challenges en rotación: N = 0, igual que hoy; la reserva no cuenta', () => {
  A.setCuentas([cta(40, '2026-12-01', { activa: false }), cta(50, '2026-12-10', { fase: 'Funded' })]);
  const r = A.reChReal(); assert.equal(r.N, 0); assert.ok(r.P.ok);
  A.setCuentas([...rep(3, cta(40, '2026-12-01')), ...rep(5, cta(50, '2026-12-10', { activa: false }))]);
  assert.equal(A.reChReal().P.cons, 0.4); assert.equal(A.reChReal().N, 3);
});

// ---- A · RF-116: columnas, precio y métricas ----
test('columnas de entrada = las de hoy, en orden; las nuevas detrás', () => {
  assert.equal(A.RE_MC_COLS.map(c => c.k).join(), 'rate,p1090,avg,beats,ttp,cpf,dtp,p1f,mbr');
  A.setCols(null, null);
  assert.equal(A.cols().mc.join(), 'rate,p1090,avg,beats,ttp');
});
test('mcCols y rkCols no se pisan; en solo lectura no se guarda', () => {
  A.setCols(['rate', 'cpf'], ['exp']);
  assert.equal(A.cols().mc.join(), 'rate,cpf'); assert.equal(A.cols().rk.join(), 'exp');
  A.setCols(null, null);
  const bloque = corta(src, 'if (tg.dataset.mccol)', "if (tg.id === 'reEx')");
  assert.match(bloque, /if \(U && !RO\(\)\) setDoc\(uref\('meta', 'prefs'\), \{ mcCols: RE_MC_COL \}/);
  assert.doesNotMatch(bloque, /rkCols:/);
});
test('precio medio: varias compras, una sola, sin precio, 25K y 50K sin mezclarse', () => {
  const P = { firma: 'Lucid', tam: 25000 };
  A.setCuentas([cta(40, '2026-12-01', { coste: 100 }), cta(50, '2026-12-02', { coste: 140, estado: 'Quemada' }),
    cta(40, '2026-12-03', { coste: 0 }), cta(40, '2026-12-04', { tam: 50000, coste: 300 }),
    cta(40, '2026-12-05', { firma: 'MFFU', coste: 999 }), cta(40, '2026-12-06', { coste: 80, fase: 'Funded' })]);
  assert.equal(A.rePrecioMedio(P), (100 + 140 + 80) / 3);
  A.setCuentas([cta(40, '2026-12-01', { coste: 125 })]);
  assert.equal(A.rePrecioMedio(P), 125);
  A.setCuentas([cta(40, '2026-12-01', { coste: 0 })]);
  assert.equal(A.rePrecioMedio(P), null);
});
test('Cost per funded: precio × cerradas ÷ pasadas; Avg P = 0 o sin precio → «—»', () => {
  assert.equal(A.reCostPerFunded({ avgP: 2, avgB: 2, avgO: 5 }, 100), 200);
  assert.equal(A.reCostPerFunded({ avgP: 0, avgB: 3, avgO: 0 }, 100), null);
  assert.equal(A.reCostPerFunded({ avgP: 2, avgB: 2, avgO: 0 }, null), null);
  assert.equal(A.reMcCelda({ avgP: 0, avgB: 3 }, { k: 'cpf' }, 100, 'g15'), '—');
  assert.equal(A.reMcCelda({ dtp: 6.44 }, { k: 'dtp' }, null, 'g15'), '6,4');
  assert.equal(A.reMcCelda({ mbr: null }, { k: 'mbr' }, null, 'g15'), '—');
});
const P40 = { key: 'lucid|25000', firma: 'Lucid', tam: 25000, objetivo: 1250, dd: 1000, minimo: 24000, sinCons: false, cons: 0.4, tipoDD: 'Trailing EOD', lockMin: 25100, lockCierre: 26100, ok: true };
const tr = (dia, r) => ({ fecha: 'd' + dia, hora: '15:30', num: dia, mfe: r > 0 ? 2 : 0.4, mfeBE: 0,
  g: { g1: r, g15: r, g2: r, be15: r, be2: r, liqBe1: r, liqSinBe: r } });
test('secuencia a mano: pasa en 4 días, quema dos seguidas, pasa otra vez', () => {
  // +1,5R = 375 $/día (tope de consistencia 500 $): pasa el día 4. −1R = −250 $/día: quema el día 4.
  const lista = [1, 2, 3, 4].map(d => tr(d, 1.5))
    .concat([5, 6, 7, 8].map(d => tr(d, -1)), [9, 10, 11, 12].map(d => tr(d, -1)), [13, 14, 15, 16].map(d => tr(d, 1.5)));
  const o = A.reSimParalelo(lista, 'g15', 0, 1, P40, 250);
  assert.equal(o.passed, 2); assert.equal(o.burned, 2); assert.equal(o.open, 0);
  assert.equal(o.dtp, 4); assert.equal(o.mbr, 2);
  assert.ok(o.mbr <= o.burned, 'Max burns in a row nunca supera a las quemadas');
});
test('P(≥1 funded) y Days to pass en el Monte Carlo: días idénticos → secuencia segura', async () => {
  const gana = [1, 2, 3, 4].map(d => tr(d, 1.5)); // cualquier remuestreo: 4 días ganadores, pasa al final
  const mc = await A.reMonteCarlo(gana, 0, 1, P40, 250, 'g15');
  const f = mc.filas.find(x => x.k === 'g15');
  assert.equal(f.p1f, 100); assert.equal(f.dtp, 4); assert.equal(f.mbr, 0); assert.equal(f.avgP, 1);
  const pierde = [1, 2, 3, 4].map(d => tr(d, -1));
  const mc2 = await A.reMonteCarlo(pierde, 0, 1, P40, 250, 'g15');
  const f2 = mc2.filas.find(x => x.k === 'g15');
  assert.equal(f2.p1f, 0); assert.equal(f2.dtp, null); assert.equal(f2.mbr, 1); assert.equal(f2.avgP, 0);
});
test('el Monte Carlo da lo mismo que en c411a05 y reMcManda elige lo mismo', async () => {
  const viejo = execFileSync('git', ['show', 'c411a05:index.html'], { cwd: new URL('..', import.meta.url), encoding: 'utf8', maxBuffer: 4e6 }).replace(/\r\n/g, '\n');
  const B = app(corta(viejo, 'const RE_MODELOS', '// Caché en memoria'));
  const lista = [];
  for (let d = 0; d < 16; d++) for (let t = 0; t < 2; t++) {
    const i = d * 2 + t, gana = (i * 7) % 20 < 9;
    lista.push({ fecha: 'd' + d, hora: '15:30', num: i, mfe: gana ? 2.2 : 0.4, mfeBE: 0,
      g: { g1: gana ? 1 : -1, g15: gana ? 1.5 : -1, g2: gana ? 2 : -1, be15: gana ? 1.5 : -1, be2: gana ? 2 : -1, liqBe1: gana ? 2 : -1, liqSinBe: gana ? 2 : -1 } });
  }
  const [nuevo, antes] = [await A.reMonteCarlo(lista, 0.02, 3, P40, 250, 'g15'), await B.reMonteCarlo(lista, 0.02, 3, P40, 250, 'g15')];
  assert.equal(nuevo.filas.length, antes.filas.length);
  nuevo.filas.forEach((f, i) => {
    const o = antes.filas[i]; assert.equal(f.k, o.k);
    for (const k of ['rate', 'p10', 'p90', 'beats', 'ttp', 'avgP', 'avgB', 'avgO']) assert.equal(f[k], o[k], f.k + '.' + k);
    assert.ok(f.mbr <= f.avgB + 1e-9, 'mbr media ≤ quemadas medias');
    assert.ok(f.p1f >= 0 && f.p1f <= 100);
  });
  assert.equal(A.reMcManda(nuevo, lista.length).k, B.reMcManda(antes, lista.length).k);
});
