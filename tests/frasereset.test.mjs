// RF-12 · v50.5 · la frase solo en el reset: aviso rojo durante la pausa y ventana el día de vuelta (una vez al día por usuario).
// Carga resets(), resetHtml() y vueltaReset() REALES de index.html. Ejecutar: node --test tests/*.test.mjs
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
const codigo = [corta('const num = ', '\n'), corta('const ddmmF = ', '\n'), corta('const sumaDias = ', '// { nombre, completo }'), corta('const festivoEEUU = ', '\n'), corta('const esSesion = ', '\n'), corta('const RESET_DIAS', 'function avisoReset')].join('\n');
const FRASE = 'Ni fe ciega ni rendición anticipada. Un día a la vez, una prueba a la vez.';
const ms = (f, h = '20:00') => Date.parse(f + 'T' + h + ':00+01:00');
const T = (fecha, rr, plan = 'Sí') => ({ fecha, rr, plan, registrado: ms(fecha) });
// 3 días perdedores con plan = No el 16 → reset 18–20, vuelta el lunes 21/12
const TR = [T('2026-12-15', -1), T('2026-12-16', -1, 'No'), T('2026-12-17', -1)];

function app(hoy, store = {}, { view = 'hoy', ro = false } = {}) {
  const els = {}, body = { appendChild: e => { els[e.id] = e; e.remove = () => delete els[e.id]; } };
  const ctx = { hoyES: () => hoy, horaTz: () => '12:00', TJ: {}, vuid: () => 'u1', TRADES: TR, RESET_OV: {}, VIEW: view, U: { uid: 'u1' }, RO: () => ro, CHK_OPEN: false, chk: 0,
    fmtDia: x => x, fmtF: x => x, esc: x => x,
    renderChk() { ctx.chk++; }, tarjetaDia() {},
    btn: {}, // el botón «Comenzar a operar» (en el navegador lo crea innerHTML)
    $: id => els[id] || (id === 'chkBox' ? { scrollIntoView() {} } : id === 'rsVolver' && els.trOv ? ctx.btn : null),
    document: { createElement: () => ({}), body },
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
    diaTz: (d, tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d) };
  vm.createContext(ctx);
  vm.runInContext(codigo + '\n;globalThis.__ = { resetHtml, vueltaReset };', ctx);
  return { ...ctx.__, ctx, els, store };
}

test('durante el reset: la frase es la última línea del aviso, antes de «Ver protocolo»', () => {
  const h = app('2026-12-18').resetHtml();
  assert.ok(h.includes('⏸ Estamos en reset'));
  const i = h.indexOf(FRASE);
  assert.ok(i > h.indexOf('3 Repasar plan y reglas') && i < h.indexOf('Ver protocolo'));
});

test('durante el reset no sale la ventana', () => {
  const A = app('2026-12-18'); A.vueltaReset();
  assert.equal(A.els.trOv, undefined);
});

test('día de vuelta: sin franja, ventana con la frase una sola vez; «Comenzar a operar» abre la checklist', () => {
  const store = {}, A = app('2026-12-21', store);
  assert.equal(A.resetHtml(), '');
  A.vueltaReset();
  const o = A.els.trOv; assert.ok(o, 'falta la ventana');
  assert.ok(o.innerHTML.includes('Ni fe ciega ni rendición anticipada.<br>Un día a la vez, una prueba a la vez.'));
  assert.ok(o.innerHTML.includes('Volviste del reset: menos trades, más paciencia, foco en ejecutar.'));
  assert.equal(store['rf-vuelta-reset-u1'], '2026-12-21');
  const B = app('2026-12-21', store); B.vueltaReset();
  assert.equal(B.els.trOv, undefined, 'al recargar no vuelve a salir');
});

test('«Comenzar a operar» cierra la ventana y despliega la checklist', () => {
  const A = app('2026-12-21');
  A.vueltaReset();
  A.ctx.btn.onclick();
  assert.equal(A.els.trOv, undefined);
  assert.equal(A.ctx.CHK_OPEN, true); assert.equal(A.ctx.chk, 1);
});

test('fuera del reset (ni pausa ni vuelta), en otra pantalla o viendo otro usuario: nada', () => {
  const D = app('2026-12-22'); assert.equal(D.resetHtml(), ''); D.vueltaReset(); assert.equal(D.els.trOv, undefined);
  const C = app('2026-12-21', {}, { view: 'trades' }); C.vueltaReset(); assert.equal(C.els.trOv, undefined);
  const R = app('2026-12-21', {}, { ro: true }); R.vueltaReset(); assert.equal(R.els.trOv, undefined);
});
