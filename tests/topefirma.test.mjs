// RF-42 · v50.8 · tope diario de la firma con la regla del 0,4 % y nombre único «Consistency margin». Ejecutar: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const fn = n => { const i = src.indexOf('\nfunction ' + n + '('); assert.ok(i >= 0, n); return src.slice(i, src.indexOf('\n}\n', i) + 2); };
const ctx = {}; vm.createContext(ctx);
vm.runInContext("const CH_MIN_PCT=0.004,esc=x=>x,money=x=>x+' $',nomCorto=c=>c.n,faseCorta=c=>c.fase,consTxt=c=>c.consistencia+' %';" + fn('bloqueoDia') + fn('grupoDesplegable') + ';globalThis.B=(c,hoy)=>{const e={target:"2R",tpUsd:500};bloqueoDia(e,Object.assign({tam:25000},c),{hoy});return e};globalThis.G=grupoDesplegable;', ctx);
const mot = (c, h) => (ctx.B(c, h).bloqDia || {}).motivo || '';
const T = { topeGanancia: 600, topeSancion: true };

test('bloquea cuando queda menos del 0,4 % (100 $ en 25K), no antes', () => {
  assert.equal(mot(T, 500), ''); assert.equal(mot(T, 501), 'Tope diario de la firma: quedan 99 $ (< 0,4 %)');
  assert.equal(mot(T, 700), 'Tope diario de la firma: quedan 0 $ (< 0,4 %)'); assert.equal(ctx.B(T, 501).target, '—');
});
test('un día en pérdidas no agranda ni gasta el tope', () => assert.equal(mot(T, -300), ''));
test('sin sanción o sin tope, nada cambia', () => { assert.equal(mot({ topeGanancia: 600 }, 900), ''); assert.equal(mot({ topeGanancia: 0, topeSancion: true }, 900), ''); });
test('v54 · RF-122: el DLL ya no va por el 0,4 % (limiteDia lo compara con el riesgo)', () => assert.equal(mot({ dll: 600 }, -550), ''));
test('tabla del grupo: Consistency margin y sin columna Broker (aunque haya un tope guardado)', () => {
  const c = (n, fase) => ({ n, fase, consistencia: 40 }), f = [{ c: c('A', 'Funded'), rol: 'Líder', hoy: 0, tp: null }, { c: c('B', 'Evaluación'), rol: 'Copia', hoy: 0, tp: 500, min: 100 }];
  const h = ctx.G({ grupo: { g: { id: 'g1', nombre: 'Grupo B', tope: 600 }, filas: f, manda: f[1] } });
  assert.match(h, /<th>Consistency margin<\/th><\/tr>/); assert.match(h, /500 \$ ◂ corta/); assert.doesNotMatch(h, /Broker|Tope diario|600/);
  assert.equal((h.match(/<th>/g) || []).length * 2, (h.match(/<td/g) || []).length);
});
test('ningún texto visible usa ya los nombres viejos', () => {
  const visible = src.slice(src.indexOf('\n<style>')).split('\n').filter(l => !/^\s*(\/\/|\/\*)/.test(l)).map(l => l.replace(/\/\*.*?\*\//g, '').replace(/ \/\/ .*$/, '')).join('\n');
  assert.doesNotMatch(visible, /Max TP today|TP máx|Tope diario en el broker/);
});
