// RF-89 · pantalla ASR: la tarjeta sale sola (tjCalc), Decisiones, aviso, resets de otra persona y qué ve cada uno.
// Carga el código REAL de index.html. Ejecutar: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const corta = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert.ok(i >= 0 && j > i, 'no encuentro «' + a + '»'); return src.slice(i, j); };
const codigo = [corta('const num = ', '\n'), corta('const ddmmF = ', '\n'),
corta('const RESET_DIAS', 'const RACHA_DESDE'), corta('const RACHA_DESDE', 'function resets()'),
  corta('const TJ_DESDE', '// ---------- fin RF-115')].join('\n');
const J = x => JSON.parse(JSON.stringify(x));

function app(o = {}) {
  const els = {}, handlers = [], ctx = {
    console, hoyES: () => o.hoy || '2026-12-29', horaTz: () => '12:00', diaTz: d => d.toISOString().slice(0, 10),
    U: { uid: 'uJ', displayName: 'Javier Paredes', email: 'franjaparedes90@gmail.com' }, IS_ADMIN: true,
    RO: () => false, vuid: () => 'uJ', VU: null, VA_USERS: [], ALLOW: {}, TRADES: [], ASR3: {}, RESET_OV: {}, CHKS: {},
    VIEW: 'asr', descansoHoy: () => false, resetEn: () => null, esc: x => String(x ?? ''),
    SEED_ALLOW: { 'franjaparedes90@gmail.com': 'Javier', 'agustinpar92@gmail.com': 'José', 'pedropar0595@gmail.com': 'Pedro' },
    esSesion: f => { const w = new Date(Date.parse(f)).getUTCDay(); return w > 0 && w < 6; },
    $: id => els[id] || (els[id] = { innerHTML: '', textContent: '', className: '', disabled: false, focus() {}, addEventListener() {} }),
    document: { addEventListener: (t, f) => handlers.push(f), querySelector: sel => els[sel] || (els[sel] = { disabled: false }),
      createElement: () => ({}), body: { appendChild() {} } },
    window: { scrollTo() {} }, db: {},
    collection: (db, ...path) => ({ path }), doc: (db, ...path) => ({ path }),
    getDocs: async () => ({ docs: [] }), getDoc: async () => ({ exists: () => false, data: () => ({}) }), setDoc: async () => {},
    uref: (...path) => ({ path }), ucol: c => ({ path: ['users', ctx.vuid(), c] }),
    ir: v => { ctx.VIEW = v; }, roNom: () => 'Pedro', vaUsuarios: async () => {},
    ...o.ctx
  };
  vm.createContext(ctx);
  vm.runInContext(codigo + ';globalThis.T={tjCalc,tjCumplida,tjPend,asrParse,avisoAsrHtml,asrPersonas,asrTodos,asrDatos,asrPantalla,asrPintar,rachas,asr3De,resetMarca,asrRango,asrDec,semISO,lunesDe};', ctx);
  ctx.els = els; ctx.handlers = handlers;
  ctx.set = code => vm.runInContext(code, ctx);
  return ctx;
}
const A = (t, sf, cf, f, x = {}) => ({ ejecucion: { trades: t, perfectas: sf, con_fallo: cf, sin_apuntar: 0,
  fallos: { P0: 0, P1: 0, P2: 0, P3: 0, P4: 0, P5: 0, P6: 0, P7: 0, ...f } }, conclusion: 'Conclusión.', ...x });
// Los datos inventados del mockup aprobado (W49–W53), que cuadran con la regla.
const MOCK = {
  javier: { '2026-W49': A(5, 3, 2, { P3: 2 }), '2026-W50': A(6, 4, 2, { P1: 1, P4: 1 }), '2026-W51': A(4, 3, 1, { P4: 1 }),
    '2026-W52': A(5, 3, 2, { P2: 1, P3: 1 }), '2026-W53': A(6, 4, 2, { P3: 2 }) },
  pedro: { '2026-W49': A(4, 2, 2, { P6: 2 }), '2026-W50': A(5, 3, 2, { P6: 1, P2: 1 }), '2026-W51': A(3, 3, 0, {}),
    '2026-W52': A(5, 2, 3, { P6: 2, P3: 1 }), '2026-W53': A(5, 2, 3, { P3: 2, P6: 1 }) },
  jose: { '2026-W49': A(3, 1, 2, { P7: 2 }), '2026-W50': A(2, 2, 0, {}), '2026-W51': A(4, 2, 2, { P1: 2 }),
    '2026-W52': A(3, 2, 1, { P5: 1 }), '2026-W53': A(4, 3, 1, { P1: 1 }) }
};
const sig = (T, w) => T.semISO(new Date(Date.parse(T.lunesDe(w)) + 7 * 864e5).toISOString().slice(0, 10));

test('1 · las 15 filas del mockup dan su tarjeta, motivo y «Cumplida»', () => {
  const { T } = app();
  const esperado = {
    javier: [['P3', 'P3 ×2', 'Sí'], ['P1', 'P1 ×1 · empate', 'Sí'], ['P4', 'P4 ×1', 'Sí'], ['P2', 'P2 ×1 · empate', 'Sí'], ['P3', 'P3 ×2', '—']],
    pedro: [['P6', 'P6 ×2', 'No'], ['P6', 'P6 ×1 · empate', 'Sí'], ['P6', 'sin fallos, sigue', 'No'], ['P6', 'P6 ×2', 'No'], ['P3', 'P3 ×2', '—']],
    jose: [['P7', 'P7 ×2', 'Sí'], ['P7', 'sin fallos, sigue', 'Sí'], ['P1', 'P1 ×2', 'Sí'], ['P5', 'P5 ×1', 'Sí'], ['P1', 'P1 ×1', '—']]
  };
  for (const [uid, asrs] of Object.entries(MOCK)) Object.keys(asrs).sort().forEach((w, i) => {
    const t = T.tjCalc(asrs, w);
    assert.deepEqual([t.p, t.motivo, T.tjCumplida(t, asrs[sig(T, w)])], esperado[uid][i], uid + ' ' + w);
    assert.ok(t.id && t.texto, uid + ' ' + w);
  });
  assert.equal(T.tjCalc(MOCK.pedro, '2026-W53').texto, 'Verificar los lotes antes de entrar');
  assert.equal(T.tjCalc(MOCK.pedro, '2026-W49').texto, 'Registrar con capturas y comentario'); // P6 nueva
});

test('2 · empates: con la anterior, sin la anterior, las dos antes y la anterior sin ASR', () => {
  const { T } = app(), a = f => A(4, 2, 2, f);
  // la que también falló la semana inmediatamente anterior
  assert.equal(T.tjCalc({ '2026-W52': a({ P4: 1 }), '2026-W53': a({ P2: 1, P4: 1 }) }, '2026-W53').p, 'P4');
  // ninguna falló antes → la de número más bajo
  assert.equal(T.tjCalc({ '2026-W52': a({ P1: 1 }), '2026-W53': a({ P2: 1, P4: 1 }) }, '2026-W53').p, 'P2');
  // fallaron las dos la semana anterior → también la más baja
  const dos = T.tjCalc({ '2026-W52': a({ P2: 1, P4: 1 }), '2026-W53': a({ P2: 1, P4: 1 }) }, '2026-W53');
  assert.deepEqual([dos.p, dos.motivo], ['P2', 'P2 ×1 · empate']);
  // la semana anterior no tiene ASR (aunque la de antes sí) → la más baja
  assert.equal(T.tjCalc({ '2026-W51': a({ P4: 2 }), '2026-W53': a({ P2: 1, P4: 1 }) }, '2026-W53').p, 'P2');
  // sin empate no dice «empate»
  assert.equal(T.tjCalc({ '2026-W53': a({ P3: 2, P4: 1 }) }, '2026-W53').motivo, 'P3 ×2');
});

test('3 · sin fallos: una semana, dos seguidas, hueco en medio, sin anterior y cambio de año', () => {
  const { T } = app(), a = f => A(3, 3, 0, f);
  const una = T.tjCalc({ '2026-W52': a({ P3: 1 }), '2026-W53': a({}) }, '2026-W53');
  assert.deepEqual([una.p, una.motivo], ['P3', 'sin fallos, sigue']);
  assert.equal(T.tjCalc({ '2026-W51': a({ P3: 1 }), '2026-W52': a({}), '2026-W53': a({}) }, '2026-W53').p, 'P3'); // dos seguidas
  assert.equal(T.tjCalc({ '2026-W51': a({ P5: 1 }), '2026-W53': a({}) }, '2026-W53').p, 'P5'); // una semana sin ASR en medio
  assert.equal(T.tjCalc({ '2026-W53': a({}) }, '2026-W53'), null); // sin ninguna anterior: «—» y no sale la ventana
  assert.equal(T.tjCalc({ '2026-W53': a({ P3: 2 }), '2027-W01': a({}) }, '2027-W01').p, 'P3'); // W53 → W01
  assert.equal(T.tjCalc({}, '2026-W53'), null);
});

test('4 · W52 con y sin asig; W53 no mira un asig viejo; P6 sin lista guardada; P7=?', () => {
  const { T } = app(), asig = { id: 'setup', texto: 'Entrar solo con setup válido', p: 'P1' };
  const con = T.tjCalc({ '2026-W52': A(5, 3, 2, { P3: 2 }) }, '2026-W52', asig);
  assert.deepEqual(J(con), { id: 'setup', texto: 'Entrar solo con setup válido', p: 'P1', motivo: '' }); // W52 manda lo asignado, sin motivo
  assert.equal(T.tjCalc({ '2026-W52': A(5, 3, 2, { P3: 2 }) }, '2026-W52', null).p, 'P3'); // sin asig, sale sola
  assert.equal(T.tjCalc({ '2026-W52': A(5, 3, 2, { P3: 2 }), '2026-W53': A(5, 4, 1, { P4: 1 }) }, '2026-W53', asig).p, 'P4');
  // la lista guardada en Firestore puede no tener P6: el texto sale de TJ_SEED igual
  assert.deepEqual(J(T.tjCalc({ '2026-W53': A(4, 2, 2, { P6: 2 }) }, '2026-W53')),
    { id: 'registrar', texto: 'Registrar con capturas y comentario', p: 'P6', motivo: 'P6 ×2' });
  // P7=? no suma como fallo ni rompe el cálculo
  const sinP7 = A(4, 3, 1, { P3: 1 }); delete sinP7.ejecucion.fallos.P7;
  assert.equal(T.tjCalc({ '2026-W53': sinP7 }, '2026-W53').p, 'P3');
});

test('5 · ASR reabierto: falta en la tabla, pero la tarjeta sigue con lo guardado', async () => {
  const docs = [{ id: '2026-W52', data: () => ({ ...A(5, 3, 2, { P3: 2 }), abierto: true, _suyo: true }) },
    { id: '2026-W53', data: () => A(3, 3, 0, {}) }];
  const ctx = app({ ctx: { getDocs: async () => ({ docs }) } });
  const t = await ctx.T.asrTodos('uP');
  assert.equal(t.pres['2026-W52'], undefined); // en la tabla sale «Falta su ASR»
  assert.equal(ctx.T.tjCalc(t.calc, '2026-W53').p, 'P3'); // sin fallos: sigue la del reabierto
  assert.equal(ctx.T.tjCalc(t.calc, '2026-W52').p, 'P3');
});

const B = (o = {}) => { const v = { Semana: '2026-W53', Trades: 3, Perfectas: 1, 'Con fallo': 2, 'Sin apuntar': 0,
  Fallos: 'P3=1, P6=1', 'Tarjeta cumplida': 'Sí', 'Conclusión': 'Bien.', ...o };
  return ['RF-ASR v1', ...Object.entries(v).filter(x => x[1] !== null).map(x => x.join(': ')), 'FIN'].join('\n'); };
const BD = dec => ['RF-ASR v1', 'Semana: 2026-W53', 'Trades: 3', 'Perfectas: 1', 'Con fallo: 2', 'Sin apuntar: 0',
  'Fallos: P3=1, P6=1', 'Tarjeta cumplida: Sí', ...(dec === null ? [] : ['Decisiones: ' + dec]), 'Conclusión: Bien.', 'FIN'].join('\n');

test('6 · Decisiones: con, sin, vacía, «ninguna», en varias líneas y repetida', () => {
  const { T } = app(), p = txt => J(T.asrParse(txt));
  assert.equal(p(BD('Bajar el riesgo a 0,8 %.')).d.decisiones, 'Bajar el riesgo a 0,8 %.');
  assert.deepEqual(p(BD(null)).err, []); assert.equal(p(BD(null)).d.decisiones, ''); // los ASR sin la línea siguen valiendo
  assert.equal(p(BD('')).d.decisiones, '');
  assert.equal(p(BD('ninguna')).d.decisiones, ''); assert.equal(p(BD('Ninguna.')).d.decisiones, '');
  assert.equal(p(BD('Primera decisión.\nSegunda decisión, con: dos puntos.')).d.decisiones,
    'Primera decisión. Segunda decisión, con: dos puntos.');
  assert.match(p(BD('Una.') + '').err.join('|'), /^$/);
  const rep = BD('Una.').replace('Conclusión:', 'Decisiones: Otra.\nConclusión:');
  assert.match(p(rep).err.join('|'), /Línea repetida: Decisiones/);
  assert.equal(p(BD('x'.repeat(700))).d.decisiones.length, 600);
  assert.deepEqual(p(B()).err, []);
});

test('7 · resets: rachas() sin argumentos como siempre; con datos de otro, los suyos; globales intactas', () => {
  const ms = (f, h = '17:00') => Date.parse(f + 'T' + h + ':00+01:00');
  const T3 = (fecha, P) => ({ fecha, rr: -1, plan: 'No', preguntas: P, registrado: ms(fecha), cuenta: 'A' });
  const mios = [T3('2026-12-18', []), T3('2026-12-21', ['P3']), T3('2026-12-22', [])];
  const dePedro = [T3('2026-12-16', ['P1']), T3('2026-12-17', []), T3('2026-12-18', [])];
  const ctx = app({ ctx: { TRADES: mios, VU: 'uJ' } });
  ctx.set("ASR3={'2026-12-22':{at:" + ms('2026-12-22', '18:30') + ",reset:true,motivo:'P3'}};globalThis.__asr3=ASR3;");
  const antes = { trades: ctx.TRADES, asr3: ctx.__asr3, vu: ctx.VU };
  const r = ctx.T.rachas();
  assert.equal(r.resets.length, 1);
  assert.deepEqual(J(r.resets[0].dias), ['2026-12-18', '2026-12-21', '2026-12-22']);
  assert.equal(r.resets[0].desde, '2026-12-23'); assert.equal(r.resets[0].fin, '2026-12-25');
  assert.equal(ctx.T.resetMarca(r.resets[0], mios), 'Reset 23–25/12 · P3');
  const rp = ctx.T.rachas({ trades: dePedro, asr3: { '2026-12-18': { at: ms('2026-12-18', '18:30'), reset: true } }, uid: 'uP', ov: {} });
  assert.equal(rp.resets.length, 1); assert.equal(rp.resets[0].desde, '2026-12-19');
  assert.equal(ctx.T.resetMarca(rp.resets[0], dePedro), 'Reset 19–21/12 · P1');
  ctx.set('globalThis.__asr3b=ASR3;');
  assert.equal(ctx.TRADES, antes.trades); assert.equal(ctx.__asr3b, antes.asr3); assert.equal(ctx.VU, antes.vu);
  // asr3De con otra persona: su meta/asr3 + lo que Javier corrió por él en config/tarjetas.asr3
  ctx.set("TJ.asr3={'2026-12-18':{uP:{reset:true},uJ:{reset:false}}};");
  assert.deepEqual(J(ctx.T.asr3De('uP', {})), { '2026-12-18': { reset: true } });
  // marca que cruza de mes y P fuera de RACHA_P
  assert.equal(ctx.T.resetMarca({ desde: '2026-12-30', fin: '2027-01-02', dias: ['2026-12-29'] },
    [{ fecha: '2026-12-29', preguntas: ['P5', 'P7'] }]), 'Reset 30/12–02/01 · P5');
  assert.equal(ctx.T.resetMarca({ desde: '2026-12-30', fin: '2027-01-02', dias: ['2026-12-29'] }, []), 'Reset 30/12–02/01');
});

test('8 · aviso: pendiente, revisado, propio y con «No cuadra»; Revisar abre la pantalla', () => {
  const ctx = app();
  assert.equal(ctx.T.tjPend('2026-W53', 'uP'), true);
  assert.equal(ctx.T.tjPend('2026-W53', 'uJ'), false); // el propio no queda pendiente
  ctx.set("TJ.visto={'2026-W53':{uP:123}};");
  assert.equal(ctx.T.tjPend('2026-W53', 'uP'), false); // ya revisado
  ctx.set(`TJ_OK=true;TJ_FALTAN=[];TJ_PEND=[{w:'2026-W53',uid:'uP',nom:'Pedro',difs:['P6 (ASR 1 · RF 2)'],
    tj:{id:'lotes',texto:'Verificar los lotes antes de entrar',p:'P3',motivo:'P3 ×2'}}];`);
  const h = ctx.T.avisoAsrHtml();
  assert.match(h, /ASR W53 de Pedro listo\./);
  assert.match(h, /No cuadra: P6 \(ASR 1 · RF 2\)\. Tarjeta: «Verificar los lotes antes de entrar» · P3 ×2/);
  assert.match(h, /Revisar →/); assert.doesNotMatch(h, /Falta elegir|Elegir →/);
  // tocar Revisar: abre ASR en esa semana con Pedro elegido y marca visto
  const el = { dataset: { asrir: '2026-W53', asruid: 'uP' } };
  ctx.handlers.forEach(f => f({ target: { closest: () => el } }));
  assert.equal(ctx.VIEW, 'asr');
  ctx.set('globalThis.__sel=ASR_SEL;globalThis.__sem=ASR_SEM;');
  assert.equal(ctx.__sel, 'uP'); assert.equal(ctx.__sem, '2026-W53');
});

test('pantalla: Javier con Pedro elegido, historial con reset y semana pasada con Cumplida', () => {
  const ctx = app();
  const pedro = { ...MOCK.pedro, '2026-W53': { ...MOCK.pedro['2026-W53'], decisiones: 'Bajar el riesgo a 0,8 %.', difs: ['P6 (ASR 1 · RF 2)'], _suyo: true } };
  ctx.set(`ASR_GENTE=[{uid:'uJ',nom:'Javier'},{uid:'uP',nom:'Pedro'},{uid:'uJo',nom:'José'}];
    ASR_TODOS={uJ:{calc:${JSON.stringify(MOCK.javier)},pres:${JSON.stringify(MOCK.javier)}},
      uP:{calc:${JSON.stringify(pedro)},pres:${JSON.stringify(pedro)}},
      uJo:{calc:${JSON.stringify(MOCK.jose)},pres:${JSON.stringify(MOCK.jose)}}};
    ASR_SEL='uP';ASR_SEM='2026-W53';
    ASR_DATOS={uP:{trades:[{fecha:'2026-12-21',preguntas:['P3']}],resets:[{desde:'2026-12-23',fin:'2026-12-25',dias:['2026-12-21']}]}};`);
  ctx.T.asrPintar();
  const tb = ctx.els.asrTb.innerHTML, hist = ctx.els.asrHist.innerHTML;
  assert.match(tb, /<th class="c">P0<\/th>/); // P0 nueva
  assert.match(tb, /class="per sel" data-asrper="uP"/);
  assert.match(tb, /Verificar los lotes antes de entrar<span class="mot">P3 ×2<\/span>/);
  assert.match(tb, /<b>Decisiones:<\/b> Bajar el riesgo a 0,8 %\./);
  assert.match(tb, /No cuadra con sus trades: P6 \(ASR 1 · RF 2\)/);
  assert.match(tb, /data-asrre="uP">Reabrir/);
  assert.doesNotMatch(tb, /<select|Elegí tarjeta|Nueva tarjeta/);
  assert.match(hist, /Historial · Pedro/);
  assert.match(hist, /Reset 23–25\/12 · P3/);
  assert.match(hist, /data-asrhist="2026-W52"/);
  assert.doesNotMatch(hist, /data-asrhist="2026-W53"/); // la última no se repite en el historial
  // semana pasada: columna Cumplida
  ctx.hoyES = () => '2027-01-04'; // ya es semana pasada
  ctx.set("ASR_SEM='2026-W52';"); ctx.T.asrPintar();
  assert.match(ctx.els.asrTb.innerHTML, /<th>Cumplida<\/th>/);
  assert.match(ctx.els.asrHist.innerHTML, /class="act"/);
  assert.equal(ctx.T.asrRango('2026-W53'), '28/12–01/01');
  assert.equal(ctx.T.asrRango('2026-W50'), '07–11/12');
});

test('pantalla: falta el ASR propio (Pegar) y en Vista administrador no se pega ni se reabre', () => {
  const ctx = app();
  ctx.set(`ASR_GENTE=[{uid:'uJ',nom:'Javier'}];ASR_TODOS={uJ:{calc:{},pres:{}}};ASR_SEL='uJ';ASR_SEM='2026-W53';ASR_DATOS={uJ:{trades:[],resets:[]}};`);
  ctx.T.asrPintar();
  assert.match(ctx.els.asrTb.innerHTML, /Falta su ASR/);
  assert.doesNotMatch(ctx.els.asrTb.innerHTML, /Pegar ASR/); // la semana todavía no terminó
  ctx.set(`TJ_FALTAN=['2026-W53'];`); ctx.T.asrPintar();
  assert.match(ctx.els.asrTb.innerHTML, /data-asrpegar="1">Pegar ASR →/);
  assert.match(ctx.els.asrHist.innerHTML, /Sin semanas anteriores\./);
  const ro = app({ ctx: { RO: () => true, vuid: () => 'uP' } });
  ro.set(`ASR_GENTE=[{uid:'uP',nom:'Pedro'}];ASR_TODOS={uP:{calc:{},pres:{}}};ASR_SEL='uP';ASR_SEM='2026-W53';ASR_DATOS={uP:{trades:[],resets:[]}};`);
  ro.T.asrPintar();
  assert.match(ro.els.asrTb.innerHTML, /Falta su ASR/);
  assert.doesNotMatch(ro.els.asrTb.innerHTML, /Pegar ASR|Reabrir/);
});

test('como Pedro: solo su fila y ninguna lectura que las reglas no le permiten', async () => {
  const leidos = [];
  const reglas = path => { // docs/firestore.rules: users/{uid}/** solo el dueño o el admin; allow y users, no
    leidos.push(path.join('/'));
    if (path[0] === 'allow' || (path[0] === 'users' && path.length === 1)) throw new Error('permission-denied');
    if (path[0] === 'users' && path[1] !== 'uP') throw new Error('permission-denied');
  };
  const ctx = app({ ctx: {
    U: { uid: 'uP', displayName: 'Pedro Paredes', email: 'pedropar0595@gmail.com' }, IS_ADMIN: false,
    vuid: () => 'uP', VA_USERS: null, // si pasara por asrGente()/vaUsuarios(), esto revienta
    getDocs: async ref => { reglas(ref.path); return { docs: [
      { id: '2026-W52', data: () => MOCK.pedro['2026-W52'] }, { id: '2026-W53', data: () => MOCK.pedro['2026-W53'] }] }; },
    getDoc: async ref => { reglas(ref.path); return { exists: () => false, data: () => ({}) }; }
  } });
  assert.deepEqual(J(ctx.T.asrPersonas()), [{ uid: 'uP', nom: 'Pedro' }]);
  await ctx.T.asrPantalla();
  assert.deepEqual(leidos, ['users/uP/asr']); // ni allow, ni users, ni los ASR de Javier o José
  const tb = ctx.els.asrTb.innerHTML;
  assert.match(tb, /Pedro/); assert.doesNotMatch(tb, /Javier|José|Reabrir/);
  assert.match(ctx.els.asrHist.innerHTML, /Historial · Pedro/);
  assert.match(ctx.els.asrHist.innerHTML, /data-asrhist="2026-W52"/);
});

test('resets: la persona cargada siempre al día; de otra se lee también su meta/reset', async () => {
  const leidas = [], ctx = app({ ctx: { getDoc: async r => { leidas.push(r.path.join('/')); return { exists: () => false, data: () => ({}) }; } } });
  assert.equal((await ctx.T.asrDatos('uJ')).trades.length, 0);
  ctx.TRADES.push({ fecha: '2026-12-28', plan: 'Sí' });
  assert.equal((await ctx.T.asrDatos('uJ')).trades.length, 1); assert.deepEqual(leidas, []);
  await ctx.T.asrDatos('uP'); assert.deepEqual(leidas.sort(), ['users/uP/meta/asr3', 'users/uP/meta/reset']);
  await ctx.T.asrDatos('uP'); assert.equal(leidas.length, 2); // una vez por visita
});

test('decisiones: texto, lista de la skill, lista vacía y sin ellas', () => {
  const { T } = app();
  assert.equal(T.asrDec('Una'), 'Una'); assert.equal(T.asrDec([{ decision: 'A', motivo: 'x' }, { decision: 'B' }]), 'A · B');
  assert.equal(T.asrDec([]), ''); assert.equal(T.asrDec(undefined), '');
});
