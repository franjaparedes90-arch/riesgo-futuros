// RF-96 · v49.1 / v49.2 · tests de la alerta de inactividad.
// Carga las funciones REALES de index.html (bloque de inactividad + cuentaOperar + avisosCuentas) y las ejecuta con datos de prueba.
// Ejecutar: node --test tests/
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
const codigo = [
  corta('const INACT_SES_PCT', '// SL en la cuenta de reemplazo'),
  corta('function avisosCuentas', '// RF-27'),
  'const diasEntre = (a, b) => Math.floor((Date.parse(b) - Date.parse(a)) / 86400000);',
].join('\n');

const HOY = '2026-12-09'; // miércoles

// Monta la app con unas cuentas; ult = { idCuenta: fecha de la última actividad (trade o copia 1:1) }.
function app(cuentas, ult, grupos = {}) {
  const ctx = {
    CUENTAS: cuentas, hoyES: () => HOY, ultimaActividad: c => ult[c.id] || '',
    cola: E => E, fuera: () => false, esc: s => String(s), fmtF: f => f,
    grupoDeLider: id => grupos[id] || null, grupoDeCopia: () => null,
  };
  vm.createContext(ctx);
  vm.runInContext(codigo + '\n;globalThis.__ = { inactInfo, inactRiesgo, cuentaOperar, avisosCuentas };', ctx);
  return ctx.__;
}
const mffu = (id = 'mffu') => ({ id, nombre: 'MFFU · Cuenta 001', estado: 'Activa', activa: true, inactividad: 7 });
const lucid = (id = 'lucid') => ({ id, nombre: 'Lucid · Cuenta 003', estado: 'Activa', activa: true, inactividad: 30 });
const grupoB = { id: 'gB', nombre: 'Grupo B', estado: 'Activa', activa: true, inactividad: 30 };

// Busca la fecha de última actividad que deja exactamente n días de sesión hasta el límite.
function ultConSesiones(c, n) {
  for (let k = 0; k < 60; k++) {
    const u = new Date(Date.parse(HOY) - k * 86400000).toISOString().slice(0, 10);
    const r = app([c], { [c.id]: u }).inactInfo(c, HOY);
    if (r && r.ses === n) return u;
  }
  throw new Error('sin fecha con ' + n + ' días de sesión');
}

test('MFFU operada ayer con SL: el turno es del Grupo B y la MFFU no sale como «próxima»', () => {
  const C = [mffu(), grupoB];
  const A = app(C, { mffu: '2026-12-08', gB: '2026-12-08' });
  const r = A.inactInfo(C[0], HOY);
  assert.equal(r.ses, 4); assert.equal(r.sesTot, 5); assert.equal(r.umbral, 2); assert.equal(r.alerta, false);
  assert.deepEqual(A.inactRiesgo(), []);
  // tras el SL el turno pasó al Grupo B
  const E = [{ c: C[0] }, { c: C[1] }]; C[1].enTurno = true;
  const op = A.cuentaOperar(E);
  assert.equal(op.c.id, 'gB'); assert.ok(!op.porInact);
  // v49.2: sin franja de inactividad
  assert.equal(A.avisosCuentas(null).length, 0);
});

test('MFFU con 2 días de sesión restantes: entra al turno', () => {
  const C = [mffu(), grupoB]; C[1].enTurno = true;
  const A = app(C, { mffu: '2026-12-04', gB: '2026-12-08' }); // vence el jueves 10: quedan mié 9 y jue 10
  const r = A.inactInfo(C[0], HOY);
  assert.equal(r.ses, 2); assert.equal(r.umbral, 2); assert.equal(r.alerta, true);
  const op = A.cuentaOperar([{ c: C[0] }, { c: C[1] }]);
  assert.equal(op.c.id, 'mffu'); assert.equal(op.porInact, true);
  const z = Object.assign({}, r);
  assert.match(A.avisosCuentas(z).map(x => x.t).join('\n'), /pasa a ser la próxima a operar por inactividad/);
});

test('MFFU con 3 días de sesión restantes: todavía no entra', () => {
  const C = [mffu()];
  const r = app(C, { mffu: '2026-12-05' }).inactInfo(C[0], HOY); // vence el viernes 11
  assert.equal(r.ses, 3); assert.equal(r.alerta, false);
});

test('Lucid de 30 días: con 10 días de sesión restantes no entra; con 5 entra', () => {
  const c = lucid();
  const r10 = app([c], { lucid: ultConSesiones(c, 10) }).inactInfo(c, HOY);
  assert.ok(r10.sesTot >= 19 && r10.sesTot <= 22, 'sesTot ' + r10.sesTot);
  assert.ok(r10.umbral >= 5 && r10.umbral <= 6, 'umbral ' + r10.umbral);
  assert.equal(r10.alerta, false);
  const r5 = app([c], { lucid: ultConSesiones(c, 5) }).inactInfo(c, HOY);
  assert.equal(r5.alerta, true);
});

test('Dos cuentas en riesgo a la vez: manda la de menos días de sesión restantes', () => {
  const C = [lucid(), mffu(), grupoB]; C[2].enTurno = true;
  const ult = { lucid: ultConSesiones(C[0], 5), mffu: '2026-12-04', gB: '2026-12-08' };
  const A = app(C, ult);
  assert.deepEqual(A.inactRiesgo().map(r => [r.c.id, r.ses]), [['mffu', 2], ['lucid', 5]]);
  assert.equal(A.cuentaOperar([{ c: C[0] }, { c: C[1] }, { c: C[2] }]).c.id, 'mffu');
});

test('Un trade (o copia 1:1) hoy reinicia el contador', () => {
  const C = [mffu()];
  const r = app(C, { mffu: HOY }).inactInfo(C[0], HOY);
  assert.equal(r.d, 0); assert.equal(r.ses, r.sesTot); assert.equal(r.alerta, false);
});

// v49.2 · la franja ⏳ solo sale cuando la cuenta entra al turno por inactividad.
const franja = (C, ult) => { const A = app(C, ult); return A.avisosCuentas(A.inactRiesgo()[0] || null).map(x => x.t).join('\n'); };

test('v49.2 · MFFU con 0, 1 o 2 días de sesión sin operar: sin franja', () => {
  // HOY = mié 9: última actividad mié 9 (0), mar 8 (1), lun 7 (2)
  for (const [u, k] of [['2026-12-09', 0], ['2026-12-08', 1], ['2026-12-07', 2]]) {
    const r = app([mffu()], { mffu: u }).inactInfo(mffu(), HOY);
    assert.equal(r.sesTot - r.ses, k);
    assert.equal(franja([mffu()], { mffu: u }), '', 'con ' + k + ' días sin operar no debe salir');
  }
});

test('v49.2 · MFFU con 3 días de sesión sin operar = 2 restantes: franja (es el umbral)', () => {
  const r = app([mffu()], { mffu: '2026-12-04' }).inactInfo(mffu(), HOY);
  assert.equal(r.sesTot - r.ses, 3); assert.equal(r.ses, 2);
  assert.match(franja([mffu()], { mffu: '2026-12-04' }), /⏳/);
});

test('v49.2 · MFFU con 2 días de sesión restantes: franja + «próxima»', () => {
  const t = franja([mffu()], { mffu: '2026-12-04' });
  assert.match(t, /⏳/); assert.match(t, /2 días de sesión/);
  assert.match(t, /MFFU · Cuenta 001 pasa a ser la próxima a operar por inactividad/);
});

test('v49.2 · Lucid 30 con 5 días de sesión restantes: franja; con 10, nada', () => {
  const c = lucid();
  assert.match(franja([c], { lucid: ultConSesiones(c, 5) }), /Lucid · Cuenta 003 pasa a ser la próxima/);
  assert.equal(franja([c], { lucid: ultConSesiones(c, 10) }), '');
});
