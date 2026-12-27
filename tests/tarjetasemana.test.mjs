// RF-115 · v51 · tarjeta de la semana: semanas ISO, comparación al escribir, si se cumplió y cuándo sale la ventana.
// Carga el bloque REAL de index.html. Ejecutar: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const corta = (desde, hasta) => { const i = src.indexOf(desde), j = src.indexOf(hasta, i); assert.ok(i >= 0 && j > i, 'no encuentro «' + desde + '»'); return src.slice(i, j); };
const codigo = [corta('const num = ', '\n'), corta('const sumDias = ', '\n'), corta('const TJ_DESDE', '// ---------- fin RF-115')].join('\n');

function app(hoy, { tj = true, ro = false, view = 'hoy', descanso = false, reset = null, chks = {}, hecho = true } = {}) {
  const els = {}, ctx = { hoyES: () => hoy, VIEW: view, U: { uid: 'u1', displayName: 'Ana Pérez' }, IS_ADMIN: true, RO: () => ro, vuid: () => 'u1', VA_USERS: [], CHKS: chks,
    descansoHoy: () => descanso, resetEn: () => reset, esc: x => x, console, creadas: 0,
    $: id => els[id] || (els.trOv && /^tj/.test(id) ? (els[id] = { addEventListener() {}, focus() {} }) : null),
    document: { addEventListener() {}, createElement: () => ({}), body: { appendChild(e) { els[e.id] = e; ctx.creadas++; } } } };
  vm.createContext(ctx);
  vm.runInContext(codigo + ';globalThis.T={semISO,lunesDe,asrSem,tjNorm,tjEscrito,tjCumplida,tarjetaDia,tarjetaLinea,avisoAsrHtml};', ctx);
  vm.runInContext('TJ_OK=true;TJ_SEM=asrSem(hoyES());TJ_FALTAN=' + JSON.stringify(Array.isArray(hecho) ? hecho : hecho ? [] : ['2026-W52']) + ';' + (tj ? "TJ.asig[TJ_SEM]={u1:{id:'lotes',texto:'Verificar los lotes antes de entrar',p:'P3'}};" : ''), ctx);
  return ctx;
}
const A = app('2026-12-28').T;

test('semanas ISO, con cambio de año y vuelta al lunes', () => {
  for (const [f, w] of [['2026-12-21', '2026-W52'], ['2026-12-27', '2026-W52'], ['2026-12-28', '2026-W53'], ['2027-01-03', '2026-W53'], ['2027-01-04', '2027-W01'], ['2026-01-01', '2026-W01'], ['2025-12-29', '2026-W01'], ['2028-12-31', '2028-W52']]) assert.equal(A.semISO(f), w, f);
  assert.equal(A.lunesDe('2026-W53'), '2026-12-28'); assert.equal(A.lunesDe('2027-W01'), '2027-01-04'); assert.equal(A.lunesDe('2026-W01'), '2025-12-29');
  assert.equal(A.asrSem('2027-01-04'), '2026-W53');
});
test('al escribir no cuentan mayúsculas, tildes ni puntuación; sí las palabras', () => {
  const t = 'Entrada, SL y TP según la estrategia';
  assert.equal(A.tjNorm('entrada sl Y tp segun  la estrategia.'), A.tjNorm(t));
  assert.equal(t.slice(0, A.tjEscrito(t, 'entrada sl')), 'Entrada, SL');
  assert.equal(A.tjEscrito(t, 'entrada tp'), 0); assert.equal(A.tjEscrito(t, ''), 0);
});
test('cumplida: sin fallos de esa P en el ASR siguiente, o lo que diga el ASR', () => {
  const t = { id: 'x', p: 'P3' }, a = (P3, n = 5) => ({ ejecucion: { trades: n, fallos: { P3 } } });
  assert.equal(A.tjCumplida(t, a(0)), 'Sí'); assert.equal(A.tjCumplida(t, a(2)), 'No');
  assert.equal(A.tjCumplida(t, a(0, 0)), '—'); assert.equal(A.tjCumplida(t, null), '—'); assert.equal(A.tjCumplida({ id: 'turno', p: '' }, a(0)), '—');
  assert.equal(A.tjCumplida({ id: 'turno', p: '' }, { tarjetaCumplida: 'No' }), 'No');
});
test('la ventana sale el día de operativa sin escribir, y solo entonces', () => {
  const sale = (h, o) => { const c = app(h, o); c.T.tarjetaDia(); return c.creadas; };
  assert.equal(sale('2026-12-28'), 1); assert.equal(sale('2026-12-29', { chks: { '2026-12-28': { tarjeta: 'lotes' } } }), 1);
  assert.equal(sale('2026-12-28', { chks: { '2026-12-28': { tarjeta: 'lotes' } } }), 0);
  for (const o of [{ tj: false }, { ro: true }, { view: 'trades' }, { descanso: true }, { reset: {} }]) assert.equal(sale('2026-12-28', o), 0, JSON.stringify(o));
});
test('la línea caduca sola al cambiar de semana', () => {
  const c = app('2026-12-31'); assert.match(c.T.tarjetaLinea(), /Verificar los lotes/);
  c.hoyES = () => '2027-01-04'; assert.equal(c.T.tarjetaLinea(), '');
});
test('aviso de ASR: solo si falta; también en descanso y con varias semanas', () => {
  assert.match(app('2026-12-28', { hecho: false }).T.avisoAsrHtml(), /Falta el ASR de la semana W52\./);
  assert.match(app('2026-12-27', { hecho: false, descanso: true }).T.avisoAsrHtml(), /semana W52/);
  assert.match(app('2027-01-04', { hecho: ['2026-W52', '2026-W53'] }).T.avisoAsrHtml(), /semanas W52 y W53\./);
  assert.equal(app('2026-12-28').T.avisoAsrHtml(), '');
});
