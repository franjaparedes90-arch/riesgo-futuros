// RF-67 + RF-106 · v53 · 3 días perdedores: aviso desde las 17:30, ASR que decide el reset y vuelta en día operativo.
// Carga el código REAL de index.html. Ejecutar: node --test tests/*.test.mjs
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
const codigo = [corta('const num = ', '\n'), corta('const fmtR = ', '\n'), corta('const ddmmF = ', '\n'), corta('const ejVivas = ', '\n'), corta('const ejecIds = ', '\n'), corta('const sumaDias = ', '// { nombre, completo }'),
  corta('const festivoEEUU = ', '\n'), corta('const esSesion = ', '\n'), corta('const RESET_DIAS', 'const FRASE_RESET'), corta('function avisoReset', 'const NOTA_RESET')].join('\n');
const ms = (f, h = '17:00') => Date.parse(f + 'T' + h + ':00+01:00');
const T = (fecha, rr, P = [], x = {}) => ({ fecha, rr, plan: P.length ? 'No' : 'Sí', preguntas: P, registrado: ms(fecha), cuenta: 'A', ...x });
const C = (id, syncAt = 0, estado = 'Activa') => ({ id, nombre: id, estado, syncAt });
function app(ahora, trades, { asr = {}, ov = {}, cuentas = [C('A', ms('2027-12-31'))], tj = {} } = {}) {
  const [hoy, hora] = ahora.split(' '), els = {};
  const ctx = { hoyES: () => hoy, horaTz: () => hora || '12:00', TRADES: trades, RESET_OV: ov, CUENTAS: cuentas, TJ: tj, vuid: () => 'u1', esc: x => x, fmtF: x => x, FRASE_RESET: '',
    $: id => els[id] || (/^rs/.test(id) ? (els[id] = {}) : null), document: { createElement: () => ({ remove() { delete els.trOv; } }), body: { appendChild: e => { els[e.id] = e; } } },
    diaTz: (d, tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d) };
  vm.createContext(ctx);
  vm.runInContext(codigo + '\n;ASR3 = ' + JSON.stringify(asr) + ';globalThis.__ = { resets, resetEn, rachas, rachaAviso, rachaHtml, resetHtml, avisoReset };', ctx);
  return { ...ctx.__, els };
}
const J = x => JSON.parse(JSON.stringify(x));
// lun 11, mar 12, mié 13 de enero de 2027
const L3 = [T('2027-01-11', -1), T('2027-01-12', -1), T('2027-01-13', -1)];
const F3 = ['2027-01-11', '2027-01-12', '2027-01-13'];

test('el aviso sale el mismo día, desde las 17:30, aunque se haya cumplido el plan; sin ASR no hay reset', () => {
  assert.equal(app('2027-01-13 17:29', L3).rachaAviso(), null);
  const A = app('2027-01-13 17:30', L3);
  assert.deepEqual(J(A.rachaAviso()), { dias: F3, asr: false, faltan: [] });
  assert.equal(A.resets().length, 0);
  const B = app('2027-01-14 10:00', [T('2027-01-11', -1, ['P3']), L3[1], L3[2]]);
  assert.ok(B.rachaAviso()); assert.equal(B.resets().length, 0);
});

test('con un trade de hoy sin completar espera; al día siguiente sale igual', () => {
  const t = [L3[0], L3[1], T('2027-01-13', -1, [], { rapido: true })];
  assert.equal(app('2027-01-13 18:00', t).rachaAviso(), null);
  assert.ok(app('2027-01-14 09:00', t).rachaAviso());
  assert.ok(app('2027-01-13 18:00', [L3[0], L3[1], { ...t[2], completo: true }]).rachaAviso());
});

test('día en positivo: con trades válidos o BE corta; gracias a P1 o P5 cuenta como perdedor', () => {
  const con = (...x) => app('2027-01-14 09:00', [L3[0], L3[1], ...x]).rachaAviso();
  assert.equal(con(T('2027-01-13', 1.5)), null);
  assert.equal(con(T('2027-01-13', 1.5, ['P3'])), null);
  assert.equal(con(T('2027-01-13', 0)), null);
  assert.ok(con(T('2027-01-13', 1.5, ['P1'])));
  assert.ok(con(T('2027-01-13', -1), T('2027-01-13', 1.5, ['P5'])));
  assert.equal(con(T('2027-01-13', 1.5), T('2027-01-13', 1.5, ['P1'])), null, 'sin el trade no válido igual es ganador');
  // también en el 2.º día
  assert.ok(app('2027-01-14 09:00', [L3[0], T('2027-01-12', 1.5, ['P1']), L3[2]]).rachaAviso());
});

test('ASR = varianza: el aviso se va, no hay reset y la cuenta empieza de cero', () => {
  const asr = { '2027-01-13': { at: ms('2027-01-13', '18:30'), reset: false } };
  assert.equal(app('2027-01-13 18:31', L3, { asr }).rachaAviso(), null);
  const A = app('2027-01-18 09:00', [...L3, T('2027-01-14', -1), T('2027-01-15', -1)], { asr });
  assert.equal(A.rachaAviso(), null); assert.equal(A.resets().length, 0);
});

test('ASR con incumplimiento: empieza al día siguiente si ya se operó, el mismo día si no; vuelta en día operativo', () => {
  const r = app('2027-01-13 18:31', L3, { asr: { '2027-01-13': { at: ms('2027-01-13', '18:30'), reset: true, motivo: 'P3 el 12/01' } } });
  // pausa 14–16/01; el 17 es domingo y el 18 es MLK → martes 19
  assert.deepEqual([r.resets()[0].desde, r.resets()[0].fin, r.resets()[0].vuelta], ['2027-01-14', '2027-01-16', '2027-01-19']);
  assert.ok(r.resetHtml().includes('Mañana empieza el reset') && r.resetHtml().includes('P3 el 12/01') && r.resetHtml().includes('14/01 – 16/01'));
  const asr = { '2027-01-13': { at: ms('2027-01-14', '10:00'), reset: true } };
  assert.equal(app('2027-01-14 10:01', L3, { asr }).resets()[0].desde, '2027-01-14');
  // un trade registrado después del ASR (Registrar igual) no corre la fecha; uno anterior sí
  assert.equal(app('2027-01-14 18:00', [...L3, T('2027-01-14', -1, ['P5'])], { asr }).resets()[0].desde, '2027-01-14');
  assert.equal(app('2027-01-14 18:00', [...L3, T('2027-01-14', -1, ['P5'], { registrado: ms('2027-01-14', '09:30') })], { asr: { '2027-01-14': { at: ms('2027-01-14', '10:00'), reset: true } } }).resets()[0].desde, '2027-01-15');
});

test('RF-106: Navidad y fin de semana; también al cambiar la fecha a mano', () => {
  const t = [T('2026-12-17', -1, ['P3']), T('2026-12-18', -1), T('2026-12-21', -1)]; // regla v50.4 (antes de publicar v53)
  const r = app('2026-12-22', t).resets()[0];
  assert.deepEqual([r.desde, r.fin, r.vuelta, r.motivo], ['2026-12-22', '2026-12-24', '2026-12-28', 'P3 el 17/12']);
  assert.equal(app('2026-12-22', t, { ov: { '2026-12-21': { vuelta: '2027-01-01' } } }).resets()[0].vuelta, '2027-01-04');
});

test('4.º día perdedor sin ASR: mismo aviso con ese día; el ASR del último día lo cierra todo', () => {
  const t = [...L3, T('2027-01-14', -1, ['P5'])];
  const A = app('2027-01-15 09:00', t); assert.equal(A.rachaAviso().dias.length, 4); assert.ok(A.rachaHtml().includes('4 días perdedores seguidos'));
  const B = app('2027-01-15 09:00', t, { asr: { '2027-01-14': { at: ms('2027-01-15', '09:00'), reset: true } } });
  assert.equal(B.rachaAviso(), null); assert.equal(B.resets().length, 1); assert.equal(B.resets()[0].desde, '2027-01-15');
});

test('con el ASR pendiente, operar igual (P5) no tapa el aviso, ni en TP ni en BE', () => {
  for (const x of [1.5, 0]) assert.ok(app('2027-01-15 09:00', [...L3, T('2027-01-14', x, ['P5'])]).rachaAviso(), String(x));
});

test('fallo encontrado tarde con un día ganador válido después: nada', () => {
  assert.equal(app('2027-01-18 09:00', [L3[0], L3[1], T('2027-01-13', 1.5, ['P1']), T('2027-01-14', 1.5)]).rachaAviso(), null);
});

test('cuentas: faltan las operadas esos días sin sincronizar después (copias incluidas, quemadas no)', () => {
  const t = [T('2027-01-11', -1), T('2027-01-12', -1, [], { ejecuciones: [{ cuenta: 'A' }, { cuenta: 'B' }] }), T('2027-01-13', -1, [], { cuenta: 'Q' })];
  const cuentas = [C('A', ms('2027-01-13', '18:00')), C('B', ms('2027-01-12', '10:00')), C('Q', 0, 'Quemada'), C('Z')];
  const A = app('2027-01-13 18:10', t, { cuentas }); assert.deepEqual(A.rachaAviso().faltan.map(c => c.id), ['B']);
  assert.ok(A.rachaHtml().includes('Cuentas: falta 1') && A.rachaHtml().includes('id="sbAbrir"'));
  const B = app('2027-01-13 18:10', t, { cuentas, asr: { '2027-01-13': { at: ms('2027-01-13', '18:05'), reset: false } } });
  assert.ok(B.rachaHtml().includes('✓ ASR hecho'), 'con el ASR hecho sigue visible hasta sincronizar');
});

test('ventana al registrar: solo con el ASR pendiente de un día anterior, y durante el reset', () => {
  const v = (A, f) => { let k; A.avisoReset(f, x => { k = x; }); if (A.els.trOv) { const h = A.els.trOv.innerHTML; A.els.rsSi.onclick(); return [k, h]; } return [k, '']; };
  assert.equal(v(app('2027-01-13 18:00', L3), '2027-01-13')[0], false);
  const [k, h] = v(app('2027-01-14 15:40', L3), '2027-01-14'); assert.equal(k, 'asr'); assert.ok(h.includes('Falta el ASR'));
  const asr = { '2027-01-13': { at: ms('2027-01-13', '18:30'), reset: true } };
  const [k2, h2] = v(app('2027-01-14 15:40', L3, { asr }), '2027-01-14'); assert.equal(k2, 'reset'); assert.ok(h2.includes('Estás en reset'));
});

test('ASR hecho por Javier para otro (config/tarjetas.asr3) y 2.º reset seguido = 1 semana', () => {
  const tj = { asr3: { '2027-01-13': { u1: { at: ms('2027-01-13', '18:00'), reset: true }, u2: { at: 1, reset: false } }, '2027-01-21': { u1: { at: ms('2027-01-21', '18:00'), reset: true } } } };
  const r = app('2027-01-22 09:00', [...L3, T('2027-01-19', -1), T('2027-01-20', -1), T('2027-01-21', -1)], { tj }).resets();
  assert.equal(r.length, 2); assert.equal(r[1].semana, true); assert.equal(r[1].vuelta, '2027-01-29');
});

test('RF-108: P7 sola en una racha anterior al 26/12 no activa el reset; con P3 sí', () => {
  const L = P => [T('2026-12-14', -1), T('2026-12-15', -1), T('2026-12-16', -1, P)];
  assert.equal(app('2026-12-18 10:00', L(['P7'])).resets().length, 0);
  assert.equal(app('2026-12-18 10:00', L(['P3', 'P7'])).resets().length, 1);
});

test('publicación el 23/12/2026: una racha que cierra el 22/12 ya va por la regla nueva (P0 el 18/12: aviso, sin reset); el ASR decide', () => {
  const t = [T('2026-12-18', -1, ['P0']), T('2026-12-21', -3), T('2026-12-22', -1, [], { rapido: true })], D = ['2026-12-18', '2026-12-21', '2026-12-22'];
  const A = app('2026-12-23 15:30', t);
  assert.deepEqual(J(A.rachaAviso()).dias, D); assert.equal(A.resets().length, 0); assert.equal(A.resetEn('2026-12-23'), null);
  const at = ms('2026-12-23', '18:00');
  assert.equal(app('2026-12-24 09:00', t, { asr: { '2026-12-22': { at, reset: false } } }).resets().length, 0);
  const R = app('2026-12-24 09:00', t, { tj: { asr3: { '2026-12-22': { u1: { at, reset: true, motivo: 'P5 el 22/12' } } } } }).resets();
  assert.equal(R.length, 1); assert.equal(R[0].desde, '2026-12-23'); assert.equal(R[0].vuelta, '2026-12-28');
});

test('RF-123: en reset no se puede cambiar la fecha de vuelta', () => {
  const at = ms('2027-01-14', '09:00'), h = app('2027-01-14 10:00', [T('2027-01-11', -1, ['P3']), L3[1], L3[2]], { asr: { '2027-01-13': { at, reset: true } } }).resetHtml();
  assert.match(h, /Estamos en reset/); assert.doesNotMatch(h, /<input|<button|Cambiar fecha/);
  assert.equal((h.match(/<div/g) || []).length, (h.match(/<\/div>/g) || []).length);
  assert.ok(!src.includes('rsGuardar'));
});

test('RF-123: una fecha puesta a mano no saca del reset (caso real 23/12/2026)', () => {
  const t = [T('2026-12-18', -1, ['P3']), T('2026-12-21', -3), T('2026-12-22', -1)], at = ms('2026-12-23', '16:40');
  const A = app('2026-12-23 16:50', t, { tj: { asr3: { '2026-12-22': { u1: { at, reset: true, motivo: 'P3 el 18/12' } } } }, ov: { '2026-12-22': { vuelta: '2026-12-23' } } });
  assert.equal(A.resetEn('2026-12-23').vuelta, '2026-12-28'); assert.ok(A.resetEn('2026-12-24'));
});
