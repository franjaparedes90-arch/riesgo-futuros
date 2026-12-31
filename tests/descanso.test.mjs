// RF-65 · v49.6 · tests del modo descanso y de los festivos de EE. UU. por regla.
// Carga las funciones REALES de index.html y las ejecuta. Ejecutar: node --test tests/*.test.mjs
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
  corta('const sumaDias', '// d = días sin operar'),
  corta('// v49.6 · RF-65 · modo descanso', 'function renderChk'),
  corta('const ctxTexto', '\n'),
].join('\n');
function app(hoy, ses) {
  const ctx = { hoyES: () => hoy, sesActual: () => ses, esc: s => String(s), ddmmF: f => f.slice(8, 10) + '/' + f.slice(5, 7) };
  vm.createContext(ctx);
  vm.runInContext(codigo + '\n;globalThis.__ = { festivoEEUU, cierreTemprano, esSesion, descansa, proxSesion, descansoHoy, descansoHtml, ctxTexto };', ctx);
  return ctx.__;
}
const A = app('2026-12-10', 'NY');

test('la regla da exactamente la lista fija anterior (FEST_EEUU 2026–2027)', () => {
  const viejo = ['2026-01-01', '2026-01-19', '2026-02-16', '2026-04-03', '2026-05-25', '2026-06-19', '2026-07-03', '2026-09-07', '2026-11-26', '2026-12-25',
    '2027-01-01', '2027-01-18', '2027-02-15', '2027-03-26', '2027-05-31', '2027-06-18', '2027-07-05', '2027-09-06', '2027-11-25', '2027-12-24'];
  for (let d = Date.parse('2026-01-01'); d <= Date.parse('2027-12-31'); d += 86400000) {
    const f = new Date(d).toISOString().slice(0, 10);
    assert.equal(!!A.festivoEEUU(f), viejo.includes(f), f);
  }
});

test('años siguientes: Viernes Santo 2028 = 14/04, Thanksgiving 2028 = 23/11, Año Nuevo 2028 (sábado) sin festivo, 2029 (lunes)', () => {
  assert.equal(A.festivoEEUU('2028-04-14').nombre, 'Viernes Santo');
  assert.equal(A.festivoEEUU('2028-11-23').nombre, 'Thanksgiving');
  assert.equal(A.festivoEEUU('2027-12-31'), null);
  assert.equal(A.festivoEEUU('2029-01-01').nombre, 'Año Nuevo');
});

test('NY descansa todos los festivos; LND solo en cierres completos', () => {
  assert.equal(A.descansa('2027-01-18', 'NY'), true);   // MLK
  assert.equal(A.descansa('2027-01-18', 'LND'), false);
  assert.equal(A.descansa('2026-12-25', 'LND'), true);  // Navidad
  assert.equal(A.descansa('2027-03-26', 'LND'), true);  // Viernes Santo
  assert.equal(A.descansa('2026-12-12', 'LND'), true);  // sábado
  assert.equal(A.descansa('2026-12-10', 'NY'), false);
});

test('Próxima sesión', () => {
  assert.equal(A.proxSesion('2026-12-12', 'NY'), '2026-12-14');  // sáb → lun
  assert.equal(A.proxSesion('2027-01-18', 'NY'), '2027-01-19');  // MLK → mar
  assert.equal(A.proxSesion('2026-12-24', 'NY'), '2026-12-28');  // jue 24 → vie 25 Navidad → lun 28
});

test('línea de descanso (sábado y festivo)', () => {
  const s = app('2026-12-12', 'NY'); assert.ok(s.descansoHoy());
  assert.match(s.descansoHtml(), /Sábado · descanso — hoy no se opera.*Próxima sesión: lun 14\/12/);
  const m = app('2027-01-18', 'NY');
  assert.match(m.descansoHtml(), /Lun 18\/01 · festivo EE\. UU\. \(MLK\) — hoy no se opera.*Próxima sesión: mar 19\/01/);
  assert.equal(app('2026-11-26', 'LND').descansoHoy(), false); // festivo de NY con LND abierta (desde 2027, LND en pausa: RF-132)
  assert.equal(app('2026-12-10', 'NY').descansoHoy(), false);
});

test('cierre temprano: viernes tras Thanksgiving y 24/12 (si es día de sesión)', () => {
  assert.ok(A.cierreTemprano('2026-11-27'));
  assert.ok(A.cierreTemprano('2026-12-24'));
  assert.equal(A.cierreTemprano('2027-12-24'), null); // ese año el 24 es el festivo de Navidad
  assert.equal(A.cierreTemprano('2026-12-23'), null);
});

test('esSesion (inactividad) usa la misma función', () => {
  assert.equal(A.esSesion('2027-01-18'), false);
  assert.equal(A.esSesion('2027-01-19'), true);
  assert.equal(A.esSesion('2028-04-14'), false);
});

test('contexto del trade con el nombre concreto del festivo', () => {
  assert.equal(A.ctxTexto({ impacto: 'festivo', nombre: 'Bank holiday UK' }), 'Festivo · Bank holiday UK');
  assert.equal(A.ctxTexto({ impacto: 'festivo', nombre: 'Festivo EE. UU.' }), 'Festivo EE. UU.');
  assert.equal(A.ctxTexto({ impacto: 'alto', nombre: 'CPI', hora: '14:30' }), 'Operado en noticias (alto) · CPI 14:30');
  assert.equal(A.ctxTexto(null), 'Normal');
});
