// RF-128 · v56 · «Pegar ASR»: formato RF-ASR v1 y comparación con los trades. Carga el bloque REAL de index.html.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const corta = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return src.slice(i, j); };
const codigo = [corta('const num = ', '\n'), corta('const sumDias = ', '\n'), corta('const planNo = ', '\n'), corta('const pregDe = ', '\n'), corta('const TJ_DESDE', '// ---------- fin RF-128')].join('\n');
const ctx = { TRADES: [], hoyES: () => '2026-12-27', document: { addEventListener() {} }, console };
vm.createContext(ctx); vm.runInContext(codigo + ";TJ_FALTAN=['2026-W52'];TJ_TOCA='2026-W52';globalThis.T={asrParse,asrRevisar};", ctx);
const J = x => JSON.parse(JSON.stringify(x));
const B = (o = {}) => { const v = Object.assign({ Semana: '2026-W52', Trades: 3, Perfectas: 1, 'Con fallo': 2, 'Sin apuntar': 0, Fallos: 'P3=1, P6=2', 'Tarjeta cumplida': 'Sí', 'Conclusión': 'Bien: sin prisa.' }, o); return ['RF-ASR v1', ...Object.entries(v).filter(x => x[1] !== null).map(x => x.join(': ')), 'FIN'].join('\n'); };
test('lee el bloque, también con texto alrededor, ``` y conclusión en varias líneas', () => {
  const x = J(ctx.T.asrParse('Acá va:\n```\n' + B({ 'Conclusión': 'Bien: sin prisa.\nOjo al riesgo' }) + '\n```'));
  assert.deepEqual(x.err, []); assert.equal(x.d.conclusion, 'Bien: sin prisa. Ojo al riesgo');
  assert.deepEqual(x.d.ejecucion, { trades: 3, perfectas: 1, con_fallo: 2, sin_apuntar: 0, fallos: { P0: 0, P1: 0, P2: 0, P3: 1, P4: 0, P5: 0, P6: 2, P7: 0 } });
});
test('«ninguno» y P7=? (rotación sin verificar)', () => {
  assert.equal(J(ctx.T.asrParse(B({ Fallos: 'ninguno' }))).d.ejecucion.fallos.P3, 0);
  assert.ok(!('P7' in J(ctx.T.asrParse(B({ Fallos: 'P3=1, P7=?' }))).d.ejecucion.fallos));
});
test('dice qué está mal', () => {
  const e = o => J(ctx.T.asrParse(B(o))).err.join('|');
  assert.match(e({ Perfectas: null }), /Falta: Perfectas/); assert.match(e({ Trades: '3 trades' }), /Trades: solo un número/); assert.match(e({ Trades: 5 }), /Trades tiene que ser/);
  assert.match(e({ Fallos: 'P9=1' }), /Fallos: van como/); assert.match(e({ 'Tarjeta cumplida': 'casi' }), /Sí, No o No aplica/); assert.match(e({ Semana: 'W52' }), /2026-W52/); assert.match(e({ Extra: 'x' }), /no va|^$/);
});
test('compara con RF, avisa de los sin completar y solo deja las semanas que faltan', () => {
  const t = (fecha, plan, preguntas, x) => ({ fecha, plan, preguntas, ...x });
  ctx.TRADES.push(t('2026-12-21', 'Sí', []), t('2026-12-22', 'No', ['P3', 'P6']), t('2026-12-23', 'No', ['P6']), t('2026-12-23', 'No', ['P3'], { fuente: 'Bot' }), t('2026-12-18', 'No', ['P1']));
  assert.deepEqual(J(ctx.T.asrRevisar(B()).mal), []); assert.deepEqual(J(ctx.T.asrRevisar(B({ Fallos: 'P3=1, P6=1' })).mal), ['P6 (ASR 1 · RF 2)']);
  ctx.TRADES.push(t('2026-12-24', '', [], { rapido: true, num: 86 })); assert.deepEqual(J(ctx.T.asrRevisar(B()).faltan).map(x => x.num), [86]);
  assert.match(ctx.T.asrRevisar(B({ Semana: '2026-W53' })).err[0], /todavía no terminó/); assert.match(ctx.T.asrRevisar(B({ Semana: '2026-W51' })).err[0], /ya tiene su ASR/);
});
