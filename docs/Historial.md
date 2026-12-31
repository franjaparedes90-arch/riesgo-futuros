# Historial · Riesgo Futuros

El más reciente primero. Una entrada por RF: qué, por qué, archivos, versión, cómo se probó y qué queda.

---

## v61 · RF-132 · Londres en pausa (31/12/2026)
Decisión de Javier: desde el 01/01/2027 no se opera LND hasta tener más datos (20 trades reales entre los tres, WR 25 %, −9,0R; NY +18,5R). Mientras, BT de Londres y ver la parte algorítmica; se revisa en el cierre de Q1 (26/03/2027). Mockup aprobado: `Mockups/2026-12-31_RF-132_londres-en-pausa.html`.
- `LND_PAUSA` (fecha de inicio; '' = se vuelve a operar), `enPausaLnd`, `lndPausa`, `lndPausaHtml`. En horario LND (antes de las 13:00) no salen la checklist, la tarjeta de riesgo ni las demás cuentas. Los avisos siguen. Finde y cierres completos: modo descanso, como antes.
- Sin registro rápido en ese horario: se carga desde Trades → «+ Nuevo trade». El trade LND se guarda con plan = No y P5 (`lndPausa: true`), y al editarlo no se puede quitar. Cuenta para la estadística (solo P1 la quita).
- La ventana de la tarjeta de la semana sale con NY (`descansoHoy`).
- Archivos: index.html, tests/lndpausa.test.mjs (nuevo), tests/descanso.test.mjs (el caso de LND abierta en festivo pasa a una fecha de 2026). Diff: Claude outputs/RF-132_v61_diff.txt. Navegador con Firebase simulado: LND, NY, finde, 31/12, celular y oscuro.

## v60 · RF-116 + RF-74 · Columnas de Monte Carlo y normas que mandan (31/12/2026)
Cierre de trimestre (RF-52). Mockup aprobado: `Mockups/2026-12-29_RF-116_RF-74_monte-carlo-columnas.html`. Código de Muse (torre-ux, PR 26), revisado y corregido por Claude; hecho sobre la v57 y pasado a la v59.1 (un solo choque, en `ir()`).
- RF-116: ⚙ en Challenge › Monte Carlo. Management fija; de entrada, las cinco de siempre; nuevas: Cost per funded, Days to pass, P(≥1 funded) y Max burns in a row. Se recuerdan por usuario en `meta/prefs.mcCols`; se atenúan con menos de 50 trades. Cost per funded = precio medio de compra de esa firma y tamaño (sin resets) × cuentas cerradas ÷ pasadas.
- RF-74: `reChReal()` usa las normas que más se repiten entre las challenges en rotación; empate, la compra más reciente. Fuera la consistencia más restrictiva de todas.
- Vigente sin cambio: el 31/12 hay 3 challenges en rotación, las tres Lucid 25K al 40 %.
- Prueba arreglada: `tarjetacuentas.test.mjs` usaba el reloj real y fallaba desde el 30/12; ahora va con la fecha fija. No era un fallo de la app.
- Archivos: index.html, tests/mccolumnas.test.mjs (nuevo), tests/tarjetacuentas.test.mjs. Diff: Claude outputs/RF-116_RF-74_v60_diff.txt. Navegador con Firebase simulado y datos inventados: 1440, 1240 y 390, claro y oscuro; Monte Carlo, Paralelo y Encadenada dan lo mismo que la v59.1.

## v59.1 · RF-89 · Decisiones guardadas como lista (29/12/2026)
Visto en vivo al publicar la v59: los ASR de Javier los escribe su skill con `decisiones` = lista de { decision, desde, motivo, segmento }, y salía «[object Object]». `asrDec()` lee las dos formas. Archivos: index.html, tests/pantallaasr.test.mjs. Diff: Claude outputs/RF-89_v59.1_diff.txt.

## v59 · RF-89 + RF-125 · Pantalla ASR y fuera «Trades sin registrar» (29/12/2026)
Mockup aprobado: `Mockups/2026-12-29_RF-89_pantalla-asr.html`. Código de Muse (torre-ux, PR 29), revisado y corregido por Claude.
- «ASR» en ANÁLISIS, para los tres. La tabla sale de Ajustes · Admin, suma P0 y es el selector de persona; debajo, el historial con marca de reset. Pedro, José y la Vista administrador ven solo una fila y no leen nada de los demás (`asrPersonas`).
- La tarjeta sale sola (`tjCalc`, no se guarda): P más repetida; empate, la que falló la semana anterior o la de número más bajo; sin fallos, sigue. P6 nueva: «Registrar con capturas y comentario». En W52 manda la puesta a mano (`config/tarjetas.asig`); desde W53, `asig` no se mira. Un ASR reabierto conserva su tarjeta.
- Pegar ASR: línea «Decisiones:» opcional (`decisiones`, 600 caracteres). Las skills se cambian después de esta versión.
- Resets de otra persona: `rachas(dat)` con sus trades, `meta/asr3` y `meta/reset`; sin argumentos, igual que antes.
- Corregido en la revisión: los resets propios se calculan siempre con lo último; «Pegar ASR →» solo si a esa semana le toca.
- RF-125: fuera el aviso «Trades sin registrar» y «No operé» (Javier): un día sin registro rápido es un día no operado. Los `checklists/{fecha}.noOpere` guardados quedan, sin uso. «Trades sin completar» sigue.
- Sin cambio de reglas de Firestore. Archivos: index.html, tests/pantallaasr.test.mjs (nuevo), tests/registro.test.mjs, tests/cuentaturno.test.mjs. Diff: Claude outputs/RF-89_v59_diff.txt. Navegador con Firebase simulado y datos reales.

## v58 · RF-127 + RF-119 · Tarjetas de Cuentas y lo que se cobra en un retiro (29/12/2026)
Mockup aprobado: `Mockups/2026-12-29_RF-127_RF-119_tarjetas-cuentas.html`. Código de Muse (torre-ux, PR 27), revisado y corregido por Claude.
- Tarjeta (`tarjeta`): fase · situación, Progress, Margin to Max DD y una sola etiqueta (inactividad › payout › último retiro › puede cobrar › objetivo alcanzado). Pasada y Quemada, sin barras.
- Progress en Funded: desde el inicio del ciclo hasta `desde`. `cicloCobro` devuelve además `base` y `sinCons` (umbral sin consistency); con eso sale «por consistency» solo si es lo único que frena.
- Línea del colchón (idea de Javier): `lockMin + dd` sobre Progress, solo Funded y mientras el suelo no se bloqueó. En Margin no entra: ese punto queda siempre fuera de la barra.
- Inactividad: usa `inactInfo().alerta` y la última SESIÓN hasta `fin`, nunca festivo ni fin de semana.
- FALLO arreglado: con la líder de un grupo en pausa por payout, su tarjeta mostraba el balance de la copia que opera (`e.actua`). Ahora `estadoPropio()`, que también usa `estadoCuentas()`.
- RF-119: `splitTrader` en la cuenta y en `normasFunded` (> 0 y hasta 100, o null; no obligatorio; se copia de la última funded de la misma firma y tamaño). El formulario de Retiro arranca con ese %; sin %, 90. Sin % no se muestra lo que se cobra. En el último retiro, sin importe.
- Corregido en la revisión: % de ganancia sobre `baseCta` y no sobre el tamaño; Progress y botones de las fases que no son Evaluación ni Funded, como antes; tras guardar un retiro el % vuelve al de la cuenta; letra de la situación.
- Archivos: index.html, tests/tarjetacuentas.test.mjs (nuevo), tests/tirodegracia.test.mjs (extrae `estadoPropio`). Diff: Claude outputs/RF-127_v58_diff.txt. 173 pruebas. Navegador con Firebase simulado y las cuentas reales: balance, margen y umbral de retiro iguales que en la v57.
- Visto y no tocado: a 360 px la pantalla Cuentas se sale 15 px por la curva; ya pasaba en la v57.

## v57 · RF-108 · Trade operado en otra cuenta, al sincronizar (PUBLICADA 28/12/2026)
Mockup aprobado: `Mockups/2026-12-17_RF-107_registro-sync_RF-108.html`, bloque gris. Código de Muse (torre-ux, PR 23), revisado y corregido por Claude el 28/12/2026.
- Al guardar la última cuenta de la ronda, `detectarRotSync` busca dos partes (grupo de copia = una) con dif. de signo contrario y mismo importe (0,05 % del tamaño, la menor). Con un solo trade que cuadre (`usd` ≈ −dif) pregunta; si no, «revisar a mano».
- «Sí, mover» (`moverRotSync`): cuenta, ejecuciones, estado, P7, `rotacion`, `detalle` y `editado`. No toca captura, num, registrado, usd, rr, turno ni balances. «No»: `meta/rotSync.respondidas`. Sin contestar: `meta/rotSync.pendiente`, vuelve al abrir. Sin reglas de Firestore nuevas.
- Corregido en la revisión: el trade se busca por cuándo se REGISTRÓ, no por la hora de apertura (uno registrado tarde se escapaba); si la cuenta destino era la que tocaba, no pide motivo ni marca P7; `tocaba` = la que mandaba la app; cuenta guardada dos veces en la ronda: las dif. se suman; antes de mover se vuelve a comprobar.
- Límite: si en la otra cuenta no hay ningún trade registrado desde la última sincronización, la app no la pide y no puede detectarlo.
- Archivos: index.html, tests/rotsync.test.mjs (nuevo). Diff: Claude outputs/RF-108_v57_diff.txt. 164 pruebas. Navegador con Firebase simulado: preguntar, reabrir, mover, No, era la que tocaba, dos candidatos, registro rápido, sin diferencias.

## v56 · RF-128 · «Pegar ASR» y ASR cerrado (PUBLICADA 27/12/2026)
Mockup aprobado: `Mockups/2026-12-27_RF-128_pegar-asr.html`. Pedro y José igual; lo escribe la IA de cada uno, que lee en su skill el formato y dónde va.
- Botón «Pegar ASR →» en «Falta el ASR» (`#asrPegar`) → ventana (`#asrTx`, `#asrGo`). FORMATO «RF-ASR v1» en `ASR_CAMPOS` / `asrParse`: si cambia, cambia en las skills.
- No deja guardar: formato mal (dice qué línea), semana que no toca o trades de esa semana sin completar. Si no cuadra con RF (`asrComparar`: totales y P0–P7), avisa y deja; queda en `difs` y Javier lo ve en su aviso y en Admin.
- Guarda en `users/{uid}/asr/{W}` con la forma de siempre + `difs`, `origen: 'pegado'`, `at`. «Reabrir» (Admin, fila abierta): `abierto: true`; vuelve a faltar y se puede guardar otra vez.
- El aviso a Javier mira ahora las últimas 5 semanas, por si se guarda con retraso; en semanas pasadas solo se revisa, no se elige tarjeta.
- Reglas de Firestore nuevas: `docs/firestore.rules` (el dueño crea su ASR, no lo cambia ni lo borra; el resto igual). Van aparte del código, con OK de Javier.
- Archivos: index.html, tests/pegarasr.test.mjs (nuevo). Diff: Claude outputs/RF-128_v56_diff.txt. Navegador con Firebase simulado: guardar, sin completar, no cuadra, reabrir, retraso.

## v55 · RF-124 + RF-125 + RF-69 · Avisos: ASR, trades sin registrar y sin completar (PUBLICADA 27/12/2026)
Mockups aprobados por Javier en el chat el 27/12 (copia: `Mockups/2026-12-27_RF-124_RF-125_avisos.html`).
- «Falta el ASR»: desde el sábado (semana que termina) y también en descanso y festivos, hasta que se haga; si faltan varias, las nombra (`TJ_FALTAN`). Cuenta desde W52 o el primer trade de cada uno. Avisa, no bloquea.
- Aviso a Javier de cada ASR de Pedro o José, aunque la tarjeta ya esté elegida; se quita con «Revisar» o al elegir tarjeta (`config/tarjetas.visto[W][uid]`).
- «Trades sin registrar»: día de sesión sin trades, desde las 17:30 de ese día y desde el 28/12/2026 (`SR_DESDE`). No cuentan fines de semana, festivos, reset ni quien no tiene cuentas activas; un trade de bot no vale. «Registrar» abre el formulario con esa fecha y la hora vacía; «No operé» = `checklists/{fecha}.noOpere`.
- «Trades sin completar»: registro rápido sin completar, con enlace a cada uno.
- Sin cambio de reglas de Firestore. Archivos: index.html, tests/registro.test.mjs (nuevo), tests/tarjetasemana.test.mjs. Diff: Claude outputs/RF-124_v55_diff.txt. Navegador con Firebase simulado (Pedro y Javier, escritorio y 390 px).
- Pruebas: 144/144. La de la semilla del Monte Carlo (tests/liqsinbe.test.mjs) necesita el historial completo de git: en una copia parcial da error sin que haya fallo (`git fetch --unshallow`).

## v54 · RF-122 · Tiro de gracia, Trailing DD alcanzado y daily loss limit (PUBLICADA 23/12/2026)
Mockup aprobado: `Mockups/2026-12-23_RF-122_tiro-de-gracia.html` (v4; v1 de Muse en torre-ux, pull request nº 2).
- Tiro de gracia (`aplicarGracia`): balance − mínimo < riesgo vigente (en Eval, < 0,4 %, donde ya salía «Reset recomendado.») → riesgo = todo lo que queda, entre o no el SL. No es P3. Reemplaza el aviso rojo «No se puede arriesgar…». Sustituye «solo si el SL entra con 1 MNQ» (regla v7 y 23/10).
- Trailing DD alcanzado (queda menos de 1 $): fuera de la rotación (`fuera`), sin riesgo, target ni registro rápido. En su tarjeta, «✗ Quemada» y «Sincronizar» (`abrirSync(id)`). La app no la quema sola.
- Daily loss limit (`limiteDia`): contra el riesgo vigente. No entra 1R → «Bloqueada hoy»; entra 1R y no 2R → «Último trade de hoy». Sustituye el 0,4 % de RF-93 solo para el DLL. En Eval el DLL ya no baja el riesgo.
- Grupos: el grupo arriesga lo que le queda a la cuenta en tiro de gracia; con una en Trailing DD alcanzado se salta el grupo entero.
- **Dato para las skills del ASR:** la captura del trade lleva `gracia: true`.
- Sin cuenta para operar, las tarjetas ya no caen en la columna ancha.
- Archivos: index.html, tests/tirodegracia.test.mjs (nuevo), tests/topefirma.test.mjs (el DLL sale de ahí). Diff: Claude outputs/RF-122_v54_diff.txt. Pruebas: 141/141 y 10 casos en navegador con Firebase simulado (registrar, sincronizar y quemar incluidos).
- Visto y no tocado: a 360 px la tarjeta en turno se sale de ancho; ya pasaba en la v53.1.

## v53.1 · RF-123 · El reset no deja cambiar la fecha de vuelta (23/12/2026)
- Qué: fuera el campo de fecha y «Cambiar fecha de vuelta» del aviso de reset, para todos. Pedido por Javier el 23/12 («es un error»); reemplaza lo que mostraba el mockup de RF-67 + RF-106. La vuelta la calcula solo la app (3 días naturales y siguiente día operativo).
- Por qué urgente: José lo usó el mismo 23/12 para salir del reset confirmado (vuelta puesta a 23/12). No llegó a operar.
- `RESET_OV` (`meta/reset`) solo se respeta en resets con último día perdedor anterior a `RACHA_DESDE`: las fechas viejas (Javier, octubre) siguen igual y la que puso José deja de contar.
- Archivos: index.html, tests/racha.test.mjs. Diff: Claude outputs/RF-123_v53.1_diff.txt.

## v53 · RF-108 · P7 «¿Cuenta en turno?» (PUBLICADA 23/12/2026, junto a RF-67 + RF-106)
Mockup aprobado: `Mockups/2026-12-22_RF-108_cuenta-en-turno.html`.
- Qué: si el trade no va en la cuenta que la app mandaba operar, debajo de «Cuenta» sale «Tocaba X. ¿Por qué operaste otra?»: Despiste / A propósito = plan No con P7; No entraba el SL = plan B, no toca el plan. En la cuenta correcta el formulario no cambia.
- Cuál tocaba: `captura.cuenta` (registro rápido) o el campo nuevo `turno` { fecha, cuenta, cuentas } del formulario completo, que solo vale si la fecha del trade es la del día en que se abrió. No se usa `cuentaTurno`: un reemplazo por consistencia o un trade por inactividad no es error. Cualquier cuenta del mismo grupo de copia vale. Antes de `P7_DESDE` (2026-12-26) no pregunta solo; P7 se puede marcar a mano y pide el motivo.
- Límite conocido: registrado en la cuenta correcta y ejecutado en otra solo sale al corregir «Cuenta». La detección al sincronizar (aprobada 17/12) queda para después del 26/12.
- P7 no entra en `RACHA_P` y, sola, tampoco activa un reset con la regla anterior al 26/12 (si no, marcar el #66 podía crear uno). No saca el trade de la estadística.
- ASR semanal: columna P7 («–» si ese ASR no la trae) y «6/6» pasa a «Sin fallo». La tarjeta «Verificar la cuenta en turno» queda unida a P7, también la ya guardada en Firestore sin P.
- **Datos para las skills del ASR:** cada trade lleva `rotacion` = { motivo: 'despiste' | 'proposito' | 'sl', tocaba: id de cuenta o '' }; en el ASR semanal, `ejecucion.fallos.P7` = nº de trades con P7, y `perfectas` = sin ningún fallo P1–P7. El reset por rotación lo decide el ASR (a propósito, dos en los 3 días o P3).
- Archivos: index.html, tests/cuentaturno.test.mjs (nuevo), tests/racha.test.mjs (+1). Diff: Claude outputs/RF-108_v53_diff.txt (sobre f525a3f). Pruebas: 122/122 y navegador con Firebase simulado (registrar, motivo obligatorio, guardar, editar y volver atrás, #66, ASR semanal).
- Queda: publicar el 26/12 con OK de Javier; ese día, skills asr-semanal con P7 y `rotacion`, y marcar el #66 con P7.

## v53 · RF-67 + RF-106 · 3 días perdedores, ASR y reset (PUBLICADA 23/12/2026; estaba prevista para el 26/12)
- **Publicación adelantada (23/12, pedida por Javier, urgente):** a José le saltó un reset con la regla v50.4 por 18, 21 y 22/12, sin ASR. El único plan = No venía del trade del 18/12, hecho durante el reset anterior, que ya era erróneo (RF-111). `RACHA_DESDE` pasa de 2026-12-26 a **2026-12-22**, para que esa racha vaya por la regla nueva. Con los datos reales, solo cambia José. `P7_DESDE` sigue en 2026-12-26. Unida con la v52.2 (128 pruebas previas + 1 nueva).
Mockup aprobado: `Mockups/2026-12-22_RF-67_RF-106_reset.html`.
- Qué: con el 3.er día perdedor cerrado (desde las 17:30 de Madrid, con los trades del día completos; si falta alguno, al completarlo o al día siguiente) sale siempre el aviso con «Sincronizar ahora» y ASR de esos días. Se va cuando están las dos cosas. Un 4.º día perdedor sin ASR se suma al mismo aviso.
- El reset lo activa SOLO el ASR (sustituye a v50.4: plan = No). Empieza el día del ASR si todavía no se operó; si ya se operó, al día siguiente (sustituye a «nunca el mismo día»). Se mantiene el 2.º reset seguido = 1 semana.
- Un día en positivo gracias a un trade con P1 o P5 cuenta como perdedor: se quitan los ganadores no válidos y, si el día no queda ganador, no corta la racha. Ganador o BE con trades válidos: la corta.
- RF-106: la pausa se cuenta en días naturales; la vuelta salta fines de semana y festivos de EE. UU. (`vueltaOp`), también al cambiarla a mano.
- Registrar un trade con el ASR pendiente de un día anterior: ventana «Falta el ASR» → «Registrar igual» lo marca con P5 (sin `enReset`).
- **Datos para las skills del ASR:** `users/{uid}/meta/asr3` = { '<AAAA-MM-DD del ÚLTIMO día perdedor de la racha>': { at: ms, reset: true|false, motivo: 'P3 el 12/01' } } con merge. El de José, que lo corre Javier: `config/tarjetas.asr3[día][uid]`, con merge. La clave es el último día perdedor, no la fecha en que se hace el ASR. Si el ASR semanal ya incluye la racha, escribe también esta entrada. La rotación (a propósito, dos en los 3 días o P3) la decide el ASR con `reset`.
- `RACHA_DESDE` = 2026-12-22 (antes 2026-12-26): las rachas que cierran antes siguen con la regla v50.4, para no mover la historia. Si se publica otro día, ajustarla.
- Las cuentas de la racha se piden en «Sincronizar balances» aunque no toque por 10 trades ni por vuelta completa.
- Archivos: index.html, tests/racha.test.mjs (12 casos), tests/reset.test.mjs y tests/frasereset.test.mjs (contexto). Diff: Claude outputs/RF-67_RF-106_v53_diff.txt. Pruebas: 109/109; navegador con Firebase simulado (17:29 → 17:30 sin perder lo escrito, sincronizar, ventana, reset, P1, móvil).
- Queda: OK de Javier para publicar; al publicar, actualizar las skills asr-semanal (Javier, José y Pedro) para que escriban `asr3`, y el changelog del Trading Plan.
## v52.2 · RF-121 · El «Ranking completo» recuerda si está abierto (23/12/2026)
- Qué: Risk engine › Funded. La tabla de las ★ queda como la dejó cada usuario (abierta o plegada), también al recargar. Cambia lo de RF-45 (v50.7: entraba siempre plegada), pedido por Javier el 23/12 porque no encontraba las ★. De entrada sigue plegada.
- Cómo: `RE_RK` ya no se reinicia al cambiar de pantalla; se guarda en `meta/prefs.rkAb`. En Vista administrador no se guarda. El motor no cambia.
- Archivos: index.html. Diff: Claude outputs/RF-121_v52.2_diff.txt.

## v52.1 · RF-120 · Risk engine: «Decisión» por modelo (22/12/2026) · publicado 23/12/2026 con OK de Javier
Mockup aprobado: `Mockups/2026-12-22_RF-120_decision-por-modelo.html`. Reemplaza la forma del bloque «Decisión» de RF-79 (Challenge) y RF-95 (Funded).
- Qué: una fila General y una por modelo con trades n/50, Expectancy y Win rate de su gestión vigente, vigente, candidata y cuánto falta. Menos de 50 (o sesión LND / Todas) = en gris e informativo. En Challenge se ve también en Paralelo y Encadenada.
- Fuera el desplegable «Modelo»: se elige tocando la fila; arriba queda «ORB ✕» para volver. El filtro Sesión sigue.
- Arreglo: desde que lo general pasó de 50, elegir un modelo con menos de 50 mostraba las tablas con TODOS los trades; ahora usa los suyos.
- Cómo: `reVer(modelo)` (lo que se mira) llama a `reDecidir` con solo los trades del modelo y la decisión de NY como fija; `reDecTabla` / `reDecHtml` pintan. **El motor no cambia**: reDecidir, reFuente, reGuardar, reMcDecidir y la calibración RF-52, intactos. Los Monte Carlo que faltan se piden de uno en uno (unos 3 s en total) y quedan en caché.
- Por sesión (NY / LND bajo cada modelo) = RF-94, aparte: cambia quién decide.
- Archivos: index.html, tests/decision.test.mjs. Diff: Claude outputs/RF-120_v52.1_diff.txt. Pruebas: 103/103; navegador con Firebase simulado (ninguno en 50, ORB en 55, modelo sin trades, LND, oscuro, 390 px); la fila General da lo mismo que la v52. Queda: verlo con datos reales.
- Ojo al juntar rf-67-106 (v53): las dos ramas tocan la cabecera de versión.

## v52 · RF-76 · Vista administrador: corregir trades de otro participante (22/12/2026)
Mockup aprobado: `Mockups/2026-12-22_RF-76_corregir-trades.html`. Para que Javier corrija los trades de José mientras le haga él el ASR (RF-114); vale para cualquier participante.
- Qué: en la Vista administrador, el ✎ de siempre (editar o completar) ya guarda. Todo lo demás sigue bloqueado: crear, borrar, cuentas, balances, turno, checklist. Barra: «Viendo los datos de José · solo se corrigen trades»; el formulario dice «de José».
- Cómo: `roBloq` deja pasar solo `users/{VU}/trades/{RO_TR}`; `RO_TR` se pone en `guardarTrade` justo antes de escribir y se limpia al terminar o fallar.
- Registro: `trades/{id}.correcciones` = [{ at, por, cambios: [{ campo, antes, despues }] }], una por corrección (`cambiosTrade`; sin las gestiones derivadas). Se ve arriba en 👁 («Corregido», `corrTxt`) y se conserva cuando el dueño edita después. Sin cambios no se guarda.
- Fallo previo arreglado: con un trade de otro abierto, al volver a la vista propia y guardar se creaba como trade nuevo. `vaAplicar` cierra el formulario y `guardarTrade` corta si el trade editado no está en la vista.
- **Reglas de Firestore (publicadas 22/12/2026 con OK de Javier)**, bloque nuevo: `match /users/{uid}/trades/{id} { allow update: if admin() && request.resource.data.num == resource.data.num && request.resource.data.correcciones.size() == resource.data.get('correcciones', []).size() + 1; }`. El admin solo modifica trades que existen, sin cambiar el número y agregando siempre una corrección.
- Archivos: index.html, tests/corregirtrades.test.mjs. Diff: Claude outputs/RF-76_v52_diff.txt. Pruebas: 97/97; navegador con Firebase simulado (corregir, sin cambios, salir con el formulario abierto, borrar bloqueado); zona de pruebas de Firebase: admin permitido, Pedro sobre un trade de José rechazado. Queda: ver la primera corrección real (ASR de José, W52).

## v51 · RF-115 · Tarjeta de la semana (22/12/2026)
Mockup aprobado: `Mockups/2026-12-22_RF-115_tarjeta-semana.html`. Sustituye a RF-112 y al chip «⚠ Verificá lotes» (RF-86, quitado).
- Qué: cada día de operativa, antes de la checklist, sale la tarjeta que dejó el ASR de la semana pasada y hay que escribirla entera (sin copiar, pegar ni arrastrar; no cuentan mayúsculas, tildes ni puntuación). Línea 📌 toda la semana en la tarjeta en turno, también en pantalla completa; caduca sola al cambiar de semana ISO. No sale en descanso, reset ni Vista administrador; el día de vuelta del reset sale detrás de su ventana.
- Sin ASR de la semana pasada: aviso «Falta el ASR… Hacelo antes de operar» (no bloquea), desde W52 (`TJ_DESDE`).
- Ajustes · Admin → «ASR semanal»: una fila por usuario autorizado (modelo de la pestaña Ejecución del artefacto «ASR Semanal»), conclusión al tocar el nombre, tarjeta por persona o «+ Nueva tarjeta…», y ‹ › para semanas anteriores con «Cumplida» (sin fallos de esa P en el ASR siguiente, o `tarjetaCumplida` si el ASR lo dice). Aviso 📌 a Javier en Journal si hay un ASR sin tarjeta.
- Datos (para las skills del ASR, RF-114): el resultado se guarda en `users/{uid}/asr/{AAAA-Wnn}` = { rango, fecha, ejecucion: { trades, perfectas, con_fallo, sin_apuntar, fallos: { P1..P6 } }, conclusion, tarjetaCumplida? } (mismo id y `ejecucion` que el artefacto). El de José, que lo corre Javier, en `config/tarjetas.asr[AAAA-Wnn][uid]` con la misma forma (merge). `config/tarjetas`: lista (repositorio) y asig[semana][uid]. Escrita del día: `checklists/{fecha}.tarjeta`.
- Reglas de Firestore leídas en la consola el 22/12: ya lo permiten (config lo leen los autorizados y lo escribe el admin; cada uno escribe lo suyo). No se tocan.
- Archivos: index.html, tests/tarjetasemana.test.mjs, tests/frasereset.test.mjs. Diff: Claude outputs/RF-115_v51_diff.txt. Pruebas: 91 tests y navegador con Firebase simulado (Javier y Pedro, W52→W53→W01, móvil, sin permiso). Publicado 22/12/2026 (commit 277ab75) y comprobado en vivo con la sesión de Javier (Journal y Admin). Falta RF-114: que las skills guarden el ASR aquí.

## v50.9 · RF-117 · Objetivo de cobro y consistency en funded (22/12/2026)
Mockup aprobado: `Mockups/2026-12-22_RF-117_consistencia-funded.html`.
- Qué: «Retiro mínimo ($)» → «Objetivo de cobro» (`cobroObj` + `cobroTipo` pct/usd; 3 % de entrada, editable en cada cuenta; no es norma universal). `retiroMin` queda guardado sin usar. Sustituye la norma del 07/12 (retirar el mínimo).
- Cálculo (`cicloCobro`): se cobra desde mínimo bloqueado + margen × DD (donde se frena el trailing) + objetivo. Beneficio del ciclo = eso − balance de inicio (1.er ciclo: balance de la funded; después: el que queda tras el 💵 Retiro). Con consistency (> 0 y < 100 %): máximo del día = % × beneficio del ciclo; si un día lo pasa, el umbral sube a mejor día ÷ % y no sale «Solicitar payout» hasta cumplir.
- `capFunded`: corta el target en el Consistency margin; < 0,4 % de la cuenta → bloqueada hoy (igual que challenge). En grupos entra como una cuenta más. Lucid funded (100 %) no corta; la cortan las challenges que la copian.
- Decidido (Javier, 22/12): el beneficio del colchón cuenta en el primer ciclo; no se consulta a MFFU.
- Publicado 22/12/2026 (commit bb29de0) y comprobado en vivo con datos reales.
- Archivos: index.html, tests/cobro.test.mjs. Diff: Claude outputs/RF-117_v50.9_diff.txt. Pruebas: 85 tests (con los días reales de la MFFU) y Hoy, Cuentas y ficha vistas en navegador con datos simulados.

## v50.8 · RF-42 · «Consistency margin» y tope diario de la firma (22/12/2026)
Mockup aprobado 18/12: `Mockups/2026-12-18_RF-42_daily-cap.html`.
- Qué: (1) un solo nombre visible, «Consistency margin», en la tabla del grupo, avisos de bloqueo, registro rápido y «Plan al abrir». (2) Fuera la columna «Broker» y el campo «Tope diario en el broker» de Gestión de copias; los grupos nuevos ya no nacen con 600. El `tope` guardado en meta/copias se conserva sin usar. (3) `bloqueoDia`: con «Con sanción», bloquea cuando lo que queda del tope de la firma es < 0,4 % de la cuenta (antes, al alcanzarlo).
- Comprobado en los datos reales antes de quitarlo: las líderes 002 y 003 tenían 600 $ en el grupo y 0 en sus normas. Esos 600 $ eran nuestros (PDPT de Tradesea, 13/11), no de Lucid; decisión del 18/12: sin topes propios. No se migra nada.
- Archivos: index.html, tests/topefirma.test.mjs. Diff: Claude outputs/RF-42_v50.8_diff.txt. Pruebas: 78 tests en verde y Gestión de copias vista en navegador con datos inventados.

## v50.7 · RF-45 · Columnas del «Ranking completo» (22/12/2026)
Mockup aprobado: `Mockups/2026-12-22_RF-45_columnas-ranking.html`.
- Qué: Risk engine › Funded. «Ranking completo» entra siempre plegado (Javier: no hace falta tenerlo a la vista); se abre al pulsar el título. Con ⚙ se eligen las columnas (Management fija); se recuerdan por usuario en `meta/prefs.rkCols`. En vista de solo lectura no se guarda. «Excluir top» pasa de la barra de arriba a la línea del Ranking, junto al ⚙ (solo afecta a esa tabla; OK de Javier 22/12).
- Métricas y mínimo de trades reales: Expectancy 50, Win rate 30, Profit factor 50, Max DD 100 (las 4 de entrada) · Exp. ex-top 5 % 50, BE rate 30 (±0,2R), Max losing streak 100 (un BE corta la racha), Return / DD 100. Con menos, la cabecera sale atenuada (`RE_COLS`, `d.total`).
- El motor no cambia: `reStats` solo añade s5, be, ls y rd. Las columnas de Monte Carlo quedan para el cierre de Q4 (RF-116; calibración RF-52 congelada).
- Archivos: index.html, tests/columnas.test.mjs. Diff: Claude outputs/RF-45_v50.7_diff.txt.
- Pruebas: 72 tests en verde; pantalla probada en navegador con trades inventados (abrir, elegir, guardar, clic fuera, móvil). Falta: verlo con datos reales.

## v50.6 · RF-113 · arreglo · Próximo POI obligatorio (21/12/2026)
- Qué: «Próximo POI en la dirección del trade» arrancaba con «Ninguno» (texto del hueco vacío) y se guardaba así sin elegir. Ahora arranca en «Elegí…» y validarTrade no deja guardar sin elegir; «Ninguno» sigue como respuesta.
- Archivos: index.html (trade nuevo poi: '', completar rápido poiV2 → vacío, sel sin placeholder «Ninguno», validarTrade). Diff: Claude outputs/RF-113_v50.6_diff.txt.
- Pruebas: node --check del script. Falta: registrar/completar un trade real.
- Ojo datos: trades poiV2 guardados desde v32 (25/11) con «Ninguno» pueden ser por defecto.

## v50.5 · 18/12/2026 · RF-12 · La frase solo en el reset
Mockup aprobado: `Mockups/2026-12-18_RF-12_frase-reset.html` (commit 2a8274b). Frase fija para los tres usuarios: «Ni fe ciega ni rendición anticipada. Un día a la vez, una prueba a la vez.» (`FRASE_RESET`).
- **resetHtml()**: durante la pausa, la frase es la última línea visible del aviso rojo (itálica, gris), debajo de «1 Parar… · 2… · 3…» y antes de «Ver protocolo». Sin botón. El día de vuelta ya no devuelve la franja «🚶 Volviste del reset…».
- **vueltaReset()** (nueva, llamada desde renderHoy tras los avisos): si hoy es la `vuelta` de algún reset y estás en Hoy, abre la ventana #trOv / .bx con la frase grande en itálica, «Volviste del reset: menos trades, más paciencia, foco en ejecutar.» y «Comenzar a operar» (cierra y pone CHK_OPEN = true → checklist desplegada). Solo una vez al día por usuario: marca `rf-vuelta-reset-<uid>` = fecha en localStorage (try/catch). No sale en solo lectura (admin mirando a otro usuario) ni si ya hay otra ventana abierta.
- No cambia: resets(), resetEn(), RESET_OV, fechas, avisoReset, RF-111/RF-106.
- Pruebas: `tests/frasereset.test.mjs` (5 casos: frase en el aviso y su posición, sin ventana durante la pausa, ventana una sola vez y marca, botón abre la checklist, nada fuera del reset / otra pantalla / solo lectura); 66/66 en verde; `node --check` del script OK. Publicada con la web de GitHub (commit d1b1017), blob = local (b05c131) y Pages muestra v50.5. No probado con sesión real en la app (Firebase) ni en un día de vuelta real.

## v50.4 · 18/12/2026 · RF-111 · Reset del Trader: solo con plan = No y al cierre de día
Urgente, OK de Javier 18/12 16:24 (sin mockup: el aviso no cambia). Regla vigente desde el 30/11 (ASR W48, RF-67): solo hay reset si en alguno de los 3 días perdedores hubo incumplimiento del plan.
- **resets()**: solo cuentan días cerrados (`fecha < hoyES()`); hoy nunca entra en la racha. Al llegar a RESET_DIAS sin ningún día con plan = No, la racha se reinicia y no hay reset. Con algún No, igual que antes (2.º reset seguido → 1 semana; RESET_OV respetado).
- **Registro tarde**: `desde` = máx(disparo + 1, día siguiente al `registrado` más reciente de la racha, hora de Madrid); `vuelta` = desde + duración. Se usa `registrado` y no «mañana» literal para que los resets pasados no se muevan cada día.
- **Diagnóstico José**: reset por 14/12 (−1), 15/12 (−1) y 17/12 (−0,5: TP +1,5 y dos SL), todos plan = Sí; el último SL del 17 se registró el 17 a las 20:50 → reset 18–20/12. El trade de esta mañana era de HOY (18/12 09:08, SL −1, registrado 09:13, plan = No por «Registrar igual»): el aviso salió porque hoy ya estaba en reset.
- **Datos reales**: Javier (14, 15, 16/12, plan Sí) y José → sin reset con v50.4; con esos días en plan = No se mantienen (Javier 17–19/12, José 18–20/12). Pedro: sin reset hoy; aparece uno histórico 01–03/12 (25/11 No, 27/11 No, 30/11) que antes tapaba una racha previa sin errores.
- Pruebas: `tests/reset.test.mjs` (9 casos); 61/61 en verde. Publicada con la web de GitHub (commit 2f8c0f7), Pages muestra v50.4 y en la app de Javier ya no sale «Estamos en reset».
- Queda: rediseño fino de qué conductas cuentan → RF-67 (cierre de Q4). RF-106 no aparece en código ni docs: no se tocó.

## v50.3 · 18/12/2026 · RF-57 · Risk engine: gestión «Target liq. sin BE»
Mockup aprobado: `Mockups/2026-12-18_RF-57_poi-sin-be.html` (commit 62ab8ca).
- **GESTIONES**: `liqSinBe` («Target liq. sin BE», est: 1) detrás de `liqBe1`.
- **reTrade()**: `liqSinBe = fijo(objLiq)` (MFE ≥ distancia al POI → +distancia; si no, −1R o el R al cierre si sigue abierto). objLiq ya existía: solo poiV2, «Ninguno» = 2R.
- Por ser est:1 sale «en estudio · n/50» al final del Ranking y no compite por ★, recomendación, Monte Carlo (reMcManda) ni Funded (elegible). El ⬇ CSV recorre GESTIONES: columna «R · Target liq. sin BE» sola.
- **reSemilla()**: excluye `liqSinBe`. La semilla mezclaba el R de todas las gestiones; sin esto, el Monte Carlo congelado (RF-52) habría cambiado sus secuencias y resultados solo por añadir la fila.
- No cambia: motor, cascada, umbrales, tarjeta de Hoy ni validarTrade.
- Pruebas: `tests/liqsinbe.test.mjs` (fórmula, Ninguno/sin poiV2, en estudio, semilla = v50.2); 52/52 en verde. No probado en la app con sesión (Firebase).

## v50.2 · 17/12/2026 · RF-107 · Registro de cada sincronización
Mockup aprobado: `Mockups/2026-12-17_RF-107_registro-sync_RF-108.html` (commit 063d920). Antes la dif. app/firma solo vivía en memoria (SB_DIF) y se perdía al cerrar la ventana.
- **Colección `users/{uid}/sincronizaciones`** (las reglas de Firestore ya la cubren): una línea por cuenta y por Guardar, que nunca se modifica. Campos: cuenta, at (= syncAt de la cuenta), origen (banner | ventana | edicion), balApp, balFirma, minApp, minFirma, dif, difPct (% del tamaño), tam, **syncAntes** (syncAt anterior) y **ronda** (meta/sync.at al guardar), corrige (id de la línea corregida).
- **regSync()** la escribe en el mismo batch que la cuenta, en los tres caminos: guardarSyncB, guardarSync y guardarCuenta (✏️, solo si cambia balance o mínimo). Alta, reset y paso a funded no son sincronizaciones: no registran.
- **baseSync()** · corrección = volver a guardar el mismo día, sin trades ni movimientos de la cuenta registrados después. Se compara con la app de antes de la primera y hereda syncAntes y ronda; la vieja queda señalada por `corrige` (gris con ✎), sin tocarla.
- Dato no escrito = null («—»), para no registrar una dif. 0 falsa.
- **abrirRegSync()**: popover con las últimas 10 y ⬇ CSV desde la fecha «Sincronizada» de Cuentas y «Últ. sync» de ⟳. `bajarCsv()` sale de descargarCsv (cola común). «✓ Guardada» lee la dif. del registro.
- No cambia: umbral 0,2 %, colores ni re-anclaje de curvas.

**Archivos**: `index.html`, `tests/registrosync.test.mjs` (7 nuevos), `CLAUDE.md`.
**Cómo se probó**: 46/46 tests; emulador de Firebase con los tres caminos reales (banner −155 $ que sigue al reabrir, ⟳ +156 $ que cierra la ronda, ✏️ como corrección), CSV y móvil; en la web, popover abierto sin guardar nada.
**Queda:** ver la primera sincronización real. RF-108 (cierre Q4) usará syncAntes y ronda. Visto y no tocado: en ✏️, cambiar solo el mínimo con trades desde la última sync devuelve el balance al de esa sync (esos trades dejan de sumar); usar ⟳ para eso.

## v50.1 · 17/12/2026 · RF-109 · Cambiar la cuenta de un trade copiado
Fallo (caso real #66, 16/12 09:14 LND, −156 $): al editar un trade y cambiarle la cuenta, las ejecuciones se quedaban en el grupo viejo y «Estado de la cuenta al entrar» tomaba el estado actual. Sin cambio de reglas ni de pantalla.
- **cambiarCuentaForm()**: rehace las ejecuciones con el grupo de la cuenta nueva (líder + copias 1:1, mismo $) y quita las del viejo; cuenta sin grupo (o una copia suelta) = sin ejecuciones. Al editar no entra una copia que ya estaba pausada por payout en la fecha del trade. Si se vuelve a la cuenta guardada se recupera lo guardado (patas anuladas incluidas), salvo que sus ejecuciones fueran de otro grupo (caso #66): entonces se rehacen.
- **estadoAlEntrar() / estadoCuentaAl()**: balance sincronizado ± trades según fecha y hora, sin contar el propio trade (si es anterior a la sincronización, su $ ya está en el balance de la firma y se descuenta); umbrales de calcEstado; retiros posteriores ya sincronizados se vuelven a sumar; con 2+ funded en el grupo manda la más deteriorada (RF-85); antes del paso a funded = Challenge. También se usa en «Nuevo trade» al cambiar la cuenta.
- Límite: para trades anteriores a la última sincronización se usa el mínimo sincronizado (la app no guarda los mínimos anteriores; ver RF-107).
- No cambia: el turno al editar, y la captura «Plan al abrir» (RF-22: no se recalcula nunca, así que sigue mostrando el plan y el riesgo del grupo original).

**Archivos**: `index.html`, `tests/cambiocuenta.test.mjs` (9 nuevos), `CLAUDE.md`.
**Cómo se probó**: 39/39 tests; emulador de Firebase (Auth + Firestore, datos de ejemplo) con el formulario real: trade copiado de Leader 1 → Cuenta 003, guardado con ejecuciones 003 + copia, Defensa (24.547 sobre 24.000, con balance actual 25.091), turno sin mover; y el caso «cuenta 003 con patas de Leader 1» reparado cambiando a otra cuenta y volviendo a la 003.
**Queda:** Javier rehace el #66 en producción: ✎ → elegir otra cuenta → volver a Cuenta 003 → Guardar.

## v50 · RF-104 · Semanas de rollover NQ/MNQ (15/12/2026)
- Mockup: Mockups/2026-12-15_RF-104_rollover.html (aprobado 15/12/2026).
- `rolloverDe(fecha)`: cálculo puro por fecha, sin guardar nada en Firestore. Vencimiento = 3.er viernes de mar/jun/sep/dic; roll = jueves 8 días antes; semana = lun–vie. Vale para todos los usuarios y para los trades ya registrados.
- Hoy: `rolloverLinea()` debajo de `noticiasLinea()` en la tarjeta en turno (estilo newsl medio, «?» hlpRoll). Solo aviso.
- Trades: `ctxTagT(t)` añade 🔄 Roll / ⏳ Venc. junto al contexto de noticias; 👁 con fila «Rollover»; CSV con columna «Rollover» (Roll / Venc. / vacío).
- Dashboard › Por contexto: chips Noticias | Rollover (`DASH_CTX`, `rollKey`, `rollEtiq`).
- Calendario: icono 🔄/⏳ en la celda SEMANA.
- Probado: 07–11/12/2026 = roll (10/12), 14–18/12/2026 = venc. (18/12), 08–12/03/2027 roll, 15–19/03/2027 venc.; fines de semana y otras semanas = nada. `node --check` OK.

## v49.8 · 14/12/2026 · RF-103 · Target difuminado hasta elegir modelo
Mockup aprobado: `Mockups/2026-12-14_RF-103_target-difuminado.html` (commit b2c4484).
- **mdlObligatorio()**: true en cuanto UN modelo tiene ≥ RE_MIN (50) trades reales en reBase() (NY, igual que la decisión). `mdlFalta()` = obligatorio y sin MODELO_SEL.
- **reChipsHtml**: con un modelo en 50 desaparece «Todos»; sin modelo elegido, línea «Gestión: elegí el modelo ?».
- **tarjetaTurno**: tile Target con clase `.blr` (blur 8px + «Elegí modelo») mientras falte el modelo; la tarjeta lleva clase `mdl` y en pantalla completa (⛶) se muestran los chips (sin la línea Gestión).
- **qrHtml / qrGuardar**: Guardar apagado y aviso «Elegí el modelo.» si falta.
- **qrConfirmar**: el registro rápido guarda `t.modelo = MODELO_SEL` (antes no lo guardaba; se ponía al Completar). Tras guardar, si es obligatorio, MODELO_SEL vuelve a '' (vuelve a difuminado).
- Regla de métricas (Javier): el trade cuenta siempre, también para el 50 de su modelo; usar otro target es incumplimiento aparte.
- Hasta el primer 50 (hoy ORB 22/50) todo igual que v49.7.
Prueba: tests/modelo.test.mjs (3 nuevos; 30/30). En la web (v49.8 en vivo, Claude in Chrome, datos reales): estado real sin cambios («Todos» presente, sin blur); copia de la página en la pestaña con mdlObligatorio forzado a true (sin guardar nada): sin «Todos», Target difuminado, Guardar apagado; al elegir ORB se ve el target y Guardar se activa; en ⛶ salen los 4 chips y se puede cambiar de modelo.

---

## v49.7 · 14/12/2026 · RF-98 (Jornal) + RF-34 · Hoy más limpio y tarjeta a pantalla completa
Mockup aprobado: `Mockups/2026-12-14_RF-98_jornal-limpio_RF-34.html` (bajado de Drive, commit ed21f60).
- **tarjetaTurno**: fuera la línea de cuentas del grupo bajo el nombre («X + Y · copia 1:1»); la línea fina queda con el estado (o la pastilla de la peor, RF-85). Quedan «Líder · Corta» del desplegable (grupoDesplegable).
- **nomCorto** (fallo vs RF-92): firma corta = primera palabra de `c.firma`. Si el nombre ya empieza por ella no se antepone («Lucid · Cuenta 003», antes «Lucid Trading · Lucid · Cuenta 003»); si no, «Lucid · LFE025-…». **nomLista**: en la lista de un grupo (tarjeta «siguiente»), la firma solo en la primera de cada firma. nomCorto solo se usa en Hoy y Gestión de copias (Trades, Cuentas y CSV no lo usan).
- **qrHtml**: el texto «P&L de la líder…; las copias llevan el mismo trade (1:1)» pasa a un «?» junto a Guardar.
- **RF-34**: botón ⛶ en la esquina de la tarjeta en turno → clase `.fs` (position fixed, z-index 45, por debajo de las ventanas de confirmar) sobre la MISMA tarjeta: se ven riesgo, target, consistency margin, SL de la sesión, avisos, TP/SL/BE y Guardar (mismos ids, mismo guardado); se ocultan línea fina, desplegable del grupo y chips de modelo; arriba «Líder: X · estado». Se cambia la clase en sitio (no se pierde lo escrito) y `HOY_FS` la conserva al repintar. Esc o ✕ para volver.

**Archivos**: `index.html`, `tests/nomcorto.test.mjs`. Diff y capturas: `Claude outputs/RF-98_RF-34_v49.7_diff.txt`, `RF-98_v49.7_hoy.png`, `RF-34_v49.7_pantalla-completa.png`. Commit 239b1c3 (main, blob 5e3a7cd = local).
**Prueba**: navegador headless con Firebase simulado (Grupo B: Lucid · Cuenta 003 + LFE025-…TEST006; Leader 1 con 3 cuentas; MFFU suelta): textos como el mockup, guardar TP desde pantalla completa (confirmación encima, guardado #1), Esc vuelve; sin errores de consola; `node --test tests/*.test.mjs` 27/27.
**Queda**: prueba con datos reales en la web (sesión en la nube sin acceso a github.io ni al login de Javier); después, Hecho en el Tablero (RF-34 y nota de RF-98).

---

## v49.6 · 11/12/2026 · RF-65 · Modo descanso
Mockup aprobado: `Mockups/2026-12-10_RF-65_modo-descanso.html` (reglas en la nota de RF-65 del Tablero).
- **festivoEEUU(f)** por regla (sustituye la lista fija `FEST_EEUU`): Año Nuevo, MLK, Presidents, Viernes Santo, Memorial, Juneteenth, 4 de julio, Labor, Thanksgiving, Navidad; observado sáb→vie, dom→lun (Año Nuevo en sábado no se adelanta). `completo` = cierre completo del CME (Año Nuevo, Viernes Santo, Navidad). `esSesion` (inactividad) la usa.
- **Descanso** (`descansa`, `proxSesion`, `descansoHtml`): fin de semana (las dos sesiones) y festivos (NY siempre; LND solo con cierre completo) → en el hueco de la checklist, «☾ Sábado · descanso — hoy no se opera · Próxima sesión: lun 14/12» o «🏖 Lun 18/01 · festivo EE. UU. (MLK) — …». Tarjeta con etiqueta «Siguiente»; TP/SL/BE igual.
- **cierreTemprano(f)**: viernes tras Thanksgiving y 24/12 (si es día de sesión) → aviso ámbar «⏱ Sesión corta» encima de la checklist.
- **ctxTexto**: «Festivo · <nombre del catálogo>» (antes siempre «Festivo EE. UU. · …»). Bank holidays UK: sin código, como noticia de tipo festivo desde la checklist.

**Archivos**: `index.html`, `tests/descanso.test.mjs`. Diff: `Claude outputs/RF-65_v49.6_diff.txt`. Commit 35f722c.
**Prueba**: `node --test tests/*.test.mjs` → 23/23 (la regla coincide día por día con la lista vieja 2026–2027). No visto en pantalla (login).
**Queda:** ver la línea de descanso el sábado 12/12. Propuesta sin aplicar: «Festivo EE. UU.» → «Festivo» en el selector de contexto y en el ítem de la checklist.

## v49.5 · 10/12/2026 · RF-99 · Risk engine: herencia al ramificar por modelo
Fallo: cuando un modelo llegaba a 50 trades reales, su vigente arrancaba en 1,5R (Challenge) y en la Tabla maestra (Funded), así que podía saltar hacia atrás respecto de lo general.
- **reVigDe(scope)** (nueva): un modelo sin vigente propia hereda la de lo general (`RE_VIG['']`: challenge y funded por estado; por estado, la propia del modelo pisa a la general). Sin vigente general, como antes.
- La usan **reDecidir** (guard) y **reMcDecidir** (vigK/cur): el Monte Carlo del modelo compara contra la heredada; solo cambia con ≥ 80 % Beats vigente. Funded: umbral por criterio sin cambios.
- **reGuardar**: lo general se procesa primero; si cambió, un modelo que ramifica en la misma carga hereda lo de hoy.
- Solo lógica; calibración RF-52 intacta. Ningún modelo había llegado a 50 (ORB 22/50): nada que corregir en datos.

**Archivos**: `index.html`, `tests/herencia.test.mjs`. Diff: `Claude outputs/RF-99_v49.5_diff.txt`. Commit f6790b9.
**Prueba**: `node --test tests/*.test.mjs` → 15/15 (con v49.4 fallan 3 de los 5 de herencia). Caso simulado: general 2R + modelo con 50 trades → arranca en 2R y no vuelve a 1,5R.
**Queda:** confirmar en la web que la versión en vivo es v49.5.

## v49.4 · 10/12/2026 · arreglo · estado de la funded sin el daily loss limit
Javier 10/12: al pasar la MFFU 50K a funded (DD 2.000 $, DLL 1.000 $) la tarjeta salía en Defensa (300 $ · 1R) estando en máximos: `calcEstado` medía el % con `min(margen, quedaDia)`, así que una cuenta con DLL = 50 % del DD nunca podía pasar de Defensa.
- **calcEstado**: el % del estado = margen ÷ DD (sin el DLL). `efectivo` (con el DLL de hoy) se queda para los SL que aguanta, el riesgo en rojo y el bloqueo del día de v46. Devuelve también `quedaDia`.
- **Aviso** de la tarjeta: si el riesgo supera lo que queda y lo que limita es el DLL → «⚠ No se puede arriesgar X: la pérdida diaria que queda hoy es Y» (si no, «el margen efectivo», como antes).
- Lucid (sin DLL): sin cambios. MFFU hoy → Aceleración, 500 $, 2R.

**Archivos**: `index.html`. Mockup aprobado: `Mockups/2026-12-10_RF-dll-estado.html`. Diff: `Claude outputs/RF-dll-estado_v49.4_diff.txt`.
**Prueba**: `node --check` del módulo; comprobación en la web publicada (tarjeta de la MFFU).

## v49.3 · 10/12/2026 · RF-87 · «Cuenta para estadística» se corrige sola
Javier 10/12: el campo se guarda solo, no es algo que se elija; el aviso «1 trade no cuadra…» le salía a Pedro (#53, guardado antes de v42) y no se podía arreglar (Guardar cambios desactivado sin cambios).
- **csAutoFix** (sustituye a `migrarRF87`, que solo corría para el admin y solo con #52/#54/#55): al cargar, cada usuario (no en vista de solo lectura) recalcula con `csRegla` y guarda `cuentaStats` + `detalle['Cuenta para Estadística']` de sus trades desde W49 que no cuadran; marca `csAutoFix` con la hora.
- **Fuera el aviso ámbar de Trades** (`trCs` queda vacío): ya no puede quedar un trade descuadrado.

**Archivos**: `index.html`.
**Cómo se probó**: JS sin errores de sintaxis (node --check). Se comprueba con el flujo real cuando Pedro abra la app: su #53 pasa a Sí y no sale aviso.
**Queda:** —

## v49.2 · 09/12/2026 · RF-96 · Franja de inactividad solo al entrar al turno
- Decidido por Javier el 09/12 (norma minimalista): la franja ámbar ⏳ sale SOLO cuando la cuenta cumple el criterio de v49.1 (entra al turno), con «pasa a ser la próxima…». Fuera de eso no se muestra nada; no se guarda estado.
- Código: fuera el campo `aviso` de `inactInfo` (el informativo con 75 % / ≤ 5 de sesión); `avisosCuentas` muestra la franja con `r.alerta`. Criterio, rotación y tests de v49.1 sin cambios.
- Tests (`tests/inactividad.test.mjs`, 10 en total): MFFU con 0, 1 o 2 días de sesión sin operar → sin franja; con 3 sin operar (= 2 restantes, el umbral) → franja; MFFU con 2 restantes → franja + «próxima»; Lucid 30 con 5 restantes → franja, con 10 → nada.

## v49.1 · 09/12/2026 · RF-96 · Arreglo de la alerta de inactividad
- Fallo visto en uso real el 09/12: «MFFU · Cuenta 001» (7 días naturales) salía «1 días sin operar · quedan 6 de 7 · 4 días de sesión» y aun así «pasa a ser la próxima a operar por inactividad»; tras un SL en la MFFU el turno no pasaba al Grupo B.
- Causa: `inactInfo` tenía dos disparadores (v34 · RF-29): ≥ 75 % del plazo en días naturales **o** quedan ≤ 5 días de sesión. Con 7 naturales (~5 de sesión) el segundo se cumple siempre.
- Arreglo (corrige lo acordado el 07/12, aviso hacia el día 5): un solo criterio, `alerta = ses ≤ max(2, ceil(25 % × sesTot))`, donde `sesTot` = días de sesión de la última actividad al límite (sin fines de semana ni festivos de EE. UU.). MFFU 7 → 2; Lucid 30 → ~6.
- La línea ámbar informativa se ve igual que antes (campo `aviso`, solo visual); la frase «pasa a ser la próxima…» y el cambio de turno solo con `alerta`. Sin cambios visuales.
- Tests: `tests/inactividad.test.mjs` (`node --test tests/`) carga las funciones reales de index.html: MFFU con SL ayer → turno Grupo B; MFFU con 2 ses. → entra, con 3 → no; Lucid 30 con 10 → no, con 5 → sí; dos en riesgo → la de menos días; trade hoy reinicia.

## v49 · 08/12/2026 · RF-95 · Risk engine › Funded: bloque «Decisión»
Mockup aprobado: `Mockups/2026-12-08_RF-95_funded-decision.html`. Solo visual: el motor no cambia (RF-52).
- **Bloque «Decisión»** debajo de la tabla de estados (`table.re.reFu`) y encima de «Ranking completo», con el estilo del de Challenge (v41 · RF-79): «Trades reales n/50 ✓» y una fila por grupo de estados (Acel. · Normal / Defensa · Crítica); si los dos estados del grupo tienen distinta vigente, una fila por estado.
- **Cada fila**: Vigente (`funded[est].k`) · más cercana (la candidata elegible —positiva sin su 5 % de mejores trades; en Win rate además con Expectancy > 0— con mejor criterio, sin contar la vigente) · ventaja frente a la meta con barra y raya amarilla: Expectancy +X R de +0,10R (`RE_FUND_MEJORA`) / Win rate +X pts de +5 pts (`RE_MEJORA_WR`) → «se mantiene» o «cambia → …» en verde con la barra llena. Sin candidata → «sin candidata válida», sin barra. Ventaja negativa = barra vacía. Con menos de 50 trades reales y ventaja ≥ meta: «cambiaría con 50 trades reales» (manda la Tabla maestra); con sesión LND/Todas: «informativo, manda NY» (igual que Challenge).
- **Quitado**: la línea «↳ X gana en … pero no cambia» (y su «?») de cada fila de la tabla de estados, sus números atenuados en Expectancy / Win rate, y el umbral del texto de cabecera. La explicación del umbral pasa al «?» del bloque; el «?» de la cabecera queda con el criterio de cada estado.
- CSS nuevo: `.fuDr` (fila en rejilla, una columna en < 700 px) y `.fuBar`.

**Archivos**: `index.html`.
**Cómo se probó**: JS del módulo sin errores de sintaxis; el código real del bloque y de la tabla, extraído de index.html, renderizado con el CSS de la app y datos de ejemplo en tres casos (los del mockup: +0,04R y +2 pts → se mantiene; meta alcanzada → «cambia → 2R fijo» en verde y grupo Acel./Normal partido en dos filas; ventaja negativa, < 50 trades y sin candidata válida). Prueba en `Claude outputs/RF-95_capturas/`. Con datos reales necesita sesión de Firebase: comprobar al abrir la app.
**Queda:** publicar (diff en `Claude outputs/RF-95_v49_diff.txt`, OK de Javier).

---

## v48 · 08/12/2026 · RF-40 · Solicitar payout
Mockup aprobado: `Mockups/2026-12-08_RF-40_solicitar-payout.html` (v2). Reutiliza RF-77 (normas de la funded) y el 💵 Retiro de Contabilidad; sin pantallas, filas ni estados de cuenta nuevos.
- **Aviso en Hoy** (verde, mismo patrón que «🎯 challenge superada»): funded activa con *Retiros hasta real* > 0 y disponible = balance − (mínimo bloqueado o mínimo + margen × DD) ≥ retiro mínimo → «💵 <Grupo · cuenta> · X $ disponibles para retirar… hoy se opera <siguiente>» con botón **💵 Solicitar payout**. En el retiro N−1: «Último retiro → retira el máximo y abandona la cuenta». Paso manual: nada se pausa sin pulsar.
- **Pausa**: `cuentas/{id}.pausaPayout = 'AAAA-MM-DD'` (el estado sigue Activa · Funded). Se pausa solo esa cuenta: su posición en la cola (grupo o cuenta suelta) pasa al final y, si estaba en turno, el turno va a la siguiente. El grupo sigue operando sin ella (si la pausada es la líder, actúa la primera copia no pausada en la misma posición de la cola). La cuenta suelta se salta mientras esté pausada (también cuando el turno pasa por SL).
- **Tarjetas de Hoy**: «⏸ <cuenta> pausada por payout (dd/mm)» en la tarjeta del grupo (en turno o apagada) y etiqueta «al final». Si al grupo le vuelve a tocar con la pausa activa → aviso ámbar «Revisa el copiador… o regístralo con 💵 para reactivarla».
- **Cobro**: guardar un 💵 Retiro de esa cuenta en Contabilidad quita la pausa sola. En Cuentas › tarjeta: «⏸ Payout en trámite desde dd/mm · reanudar» (reanudar = quitar la pausa sin retiro, con confirmación).
- **✏️ de una funded con normas**: muestra y deja editar Retiro mínimo ($), Margen tras retiro (DD) y Retiros hasta real (nº) con los mismos campos del panel «Pasar a Funded» y la línea «Primer retiro desde…» («Retiro desde…» si ya hay retiros). También se guardan en `normasFunded` (base de la próxima funded).
- **Arreglo**: «Pasar a Funded» no precargaba Retiro mínimo / Margen / Retiros (desde v46 esas asignaciones habían quedado dentro de un comentario).
- Sin cambios: motor, rotación de challenges y consistencia.

**Archivos**: `index.html`.
**Cómo se probó**: sustituciones con recuento exacto; JS sin errores de sintaxis (node --check) y la página carga sin errores. Las pantallas con datos necesitan sesión de Firebase: comprobar al abrir la app.
**Queda:** RF-40 Hecho en el Tablero.

---

## v47 · 08/12/2026 · IN-1 · Nombres de métricas en inglés
Lista aprobada por Javier el 08/12/2026 (filas 1–22 + título del heatmap; WR y PF se quedan como abreviatura en tablas).
- **Unificados**: Winrate → Win rate (Trades, Dashboard, Calendario, ficha de cuenta); Profit Factor → Profit factor; Max TP Streak → Max TP streak.
- **Traducidos**: Trades (day / week / month) en Calendario; trades/day, Cumulative avg (Monthly P&L), Streaks & DD · Duration y Heatmap WR · day × slot en Dashboard; Start balance (calc.) en Portfolio equity; Net withdrawn, Invested, Gross / Net (Retiros) en la ficha de cuenta; Cumulative net, Cost / Net (Ranking), Invested (Detalle), Funded / Cost / Net withdrawn / Net profit (Firmas) en Contabilidad; Today P&L y Max TP today en Hoy (también en los avisos de consistencia); Beats current en Risk engine (cabecera y «?»); Failed en la tabla de cuentas falladas de Trades.
- Sin cambios: subtextos explicativos, campos de la cuenta y claves del CSV («Preguntas Fallidas»).

**Cómo se probó**: sustituciones con recuento exacto; JS sin errores de sintaxis (node --check) y la página carga sin errores en Chromium. Las pantallas con datos necesitan sesión de Firebase: comprobar al abrir la app.
**Queda:** IN-1 Hecho en el Tablero.

---

## v46 · 07/12/2026 · RF-93 · Sesión de Londres (LND)
Mockup aprobado por Javier el 07/12/2026 (Mockups/2026-12-07_RF-93_sesion_LND.html).
- **Sesión del trade** (`sesion` = LND | NY): auto por la hora de apertura Madrid (< 13:00 = LND), registro rápido con la hora actual, formulario con chips «Sesión *» editables («auto por la hora · editable»). Aviso fino «Fuera de horario (P5)» fuera de 09:00–11:00 y 15:30–17:00. Trades viejos sin el campo = NY. La ventana de Nasdaq (09:30–12:00 NY) solo bloquea trades NY.
- **Zona: una o dos** en chips (máx. 2, el resto se apaga), guardada como `zonas: [...]` (+ `zona` en texto por compatibilidad); en LND 'NEW YORK' en lugar de 'LONDON'. Filtro Zona por cualquiera, «Por zona» cuenta en cada una (incluye NEW YORK), tabla con « + ». POI 'Nueva York'.
- **Checklist por día + sesión**: LND con 08:45 / 08:55, se rearma a las 13:00 con la de NY; noticias del día compartidas; P0 de la checklist de su sesión. Cabecera «○ Checklist LND pendiente» / «✓ Sesión LND preparada».
- **3 SL por sesión**: «SL LND n/3» en la línea de Consistency margin; con 3, aviso rojo con «?»; otro trade en esa sesión queda con P5 = No. No bloquea botones. El turno no se reinicia entre sesiones.
- **Margen diario = día entero**: DLL que queda < 0,4 % del tamaño, o tope diario de ganancia con la casilla nueva «Con sanción (bloquea)» (`topeSancion`, panel Pasar a funded) → «Bloqueada hoy» con el motivo y opera la siguiente como «Reemplazo de hoy»; en grupos de copia bloquea el grupo.
- **Filtro global Sesión** (después de Desde/Hasta). **Risk engine**: select Sesión (por defecto NY); la decisión (Hoy, Monte Carlo, Funded) solo con trades NY (también la comisión media); LND / Todas informativos («LND usa la gestión de NY · real n/50» + «?»). Heatmap con franjas LND 09:00–11:00+.
- Hora «LND 09:42» / «NY 15:47» en Trades y en el detalle 👁; columna «Sesión» en el CSV y en el detalle del trade.

**Cómo se probó**: local con Firebase simulado y reloj fijado (07/12/2026): trade rápido 09:30 → LND; formulario 15:45 → NY y a mano LND; 12:00 → aviso; zonas NEW YORK + IRL guardadas, filtro IRL y «Por zona»; checklist LND 08:45/08:55 y NY rearmada a las 13:00 sin repreguntar noticias; 3 SL en LND → aviso y P5 en el 4.º, NY a 0; DLL 1.000 $ en 25K con −920 $ → «Daily loss limit: quedan 80 $ (< 0,4 %)» y opera la siguiente (también en grupo); tope con y sin sanción; Risk engine NY idéntico tras añadir 20 trades LND; viejos como NY. Capturas: «Claude outputs/RF-93_capturas».

---

## RF-92 · Firma delante del nombre de cuenta en Hoy · v45 (07/12/2026) · PUBLICADO 07/12 (commit 5f2dcb4 en GitHub, sesión de Claude Code en la nube) · cabecera en vivo pendiente de comprobar al abrir la app

**Qué:** `nomCorto` recibe la cuenta y devuelve «Firma · nombre» con la firma del campo `c.firma` (si el nombre ya empieza por la firma no se repite; sin firma, solo el nombre). Rige en Hoy: cuenta suelta (en turno y «siguiente»), nombres del grupo, pill «de X» del estado (RF-85), Líder / Corta (RF-60), columna «Cuenta» de la tabla del grupo y la línea «P&L de la líder (…)» del registro rápido. El nombre del grupo no cambia; Gestión de copias sigue igual.
**Por qué:** con Lucid + MFFU las cuentas con el mismo nombre («Cuenta 001») se confundían en Hoy (riesgo de operar la equivocada). Detectado al dar de alta la MFFU Builder 50K.
**Mockup:** Mockups/2026-12-07_RF-92_firma_delante.html (aprobado 07/12). La tabla del grupo y la línea del registro rápido se añadieron tras revisar las capturas.
**Prueba:** local con Firebase simulado (Lucid y MFFU con el mismo nombre, sueltas y en grupo, claro y oscuro). Diff y capturas en la rama claude/brave-gauss-vf3249 de GitHub («Claude outputs/RF-92_…»), no en main.
**Queda:** alinear la copia local con GitHub (git fetch + reset a origin/main) en el próximo trabajo en local.

---

## RF-87 · «Cuenta para estadística»: solo P1 la pone en No · v42 (05/12/2026) · PUBLICADO 05/12 (commit f11ef04 en GitHub; local 6da683c, mismo index.html) · verificado en vivo con la sesión de Javier: v42, chip visible, aviso de Trades vacío (#52, #54 y #55 cuadran)

**Qué:**
- Regla única: `cuentaStats` = No SOLO con P1 (setup no válido). P0, P2–P5 y el modo Reset con setup válido dan Sí. Plan = No no cambia.
- Línea de lectura en el formulario, bajo las preguntas: «Cuenta para estadística: Sí · solo P1 (setup no válido) la pone en No ?» o «No · setup no válido (P1)».
- Aviso en Trades si algún trade desde W49 (30/11) no cuadra, con lista y «Ver». Desaparece solo cuando no queda ninguno.
- Migración única: #52, #54 y #55 de Javier pasan a Sí. Solo corre en la cuenta admin y solo si siguen sin cuadrar. Queda marcada en `meta/migraciones.rf87` y no se repite. No se recalcula nada anterior a W49.

**Por qué:** decisión del ASR W49 (04/12) y mockup aprobado el 05/12.

**Código (index.html):**
- `CS_DESDE`, `csRegla`, `csDe` y `csNoCuadran`.
- Cálculo al guardar: `cuentaStats = csRegla(fallidas)`.
- Reset: ya no fuerza No; recalcula con la regla.
- Línea en `renderForm`, `#trCs` en `renderTrades`.
- `migrarRF87()`, llamada desde `cargar()` antes de `reGuardar()`.

**Prueba:** local, Firebase simulado.
- Con la migración ya marcada, el aviso lista #52, #54, #55 (No → debería ser Sí) y #56 (un P1 con Sí → debería ser No).
- Sin marca, al cargar migra solo #52, #54 y #55 (`cuentaStats` y el detalle en Sí, `migradoRF87`) y el aviso queda solo con #56.
- Formulario: con P0 + P3 sale Sí; al marcar P1 sale No.

**Flujo real (formulario completo y Guardar):** #57 con P0 + P3 → plan No, `cuentaStats` Sí (y el detalle Sí). #58 con P1 → No. #59 con plan Sí en reset (tres días perdedores seguidos: aviso «Estás en reset hasta el 07/12/2026» → «Registrar igual») → plan No, P5, `enReset`, `cuentaStats` Sí. Ninguno de los tres aparece en el aviso de Trades.

**Tradinverso:** RF-88 dice que #47–#55 aún no están cargados en Tradinverso. Con la migración ya tienen Sí en `cuentaStats` y en el detalle, así que se exportan con Sí en el cierre de día (skill). La app no marca nada para reexportar.

Capturas: «Claude outputs/RF-87_capturas». Diff: «Claude outputs/RF-87_v42_diff.txt».

**Queda:** OK → publicar → Hecho en el Tablero. Al abrir Javier la app, comprobar en Trades que el aviso no lista #52, #54 ni #55.

---

## RF-86 · Chip «⚠ Verificá lotes» en Hoy · v42 (05/12/2026) · PUBLICADO 05/12 (commit f11ef04 en GitHub; local 6da683c, mismo index.html) · verificado en vivo con la sesión de Javier: v42, chip visible, aviso de Trades vacío (#52, #54 y #55 cuadran)

**Qué:** chip ámbar fijo «⚠ Verificá lotes» al lado del nombre de la cuenta o grupo en turno, con el tooltip «Antes de entrar, verificá el tamaño de la posición según tu stop». No bloquea, no se descarta y no sale en las tarjetas «siguiente».

**Por qué:** ASR W49, P3 por lotaje ×4.

**Código:** `tarjetaTurno` (`.top`) y CSS `.lotes`.

**Prueba:** local, en tema claro y oscuro. Sale un solo chip (en la tarjeta en turno) y el tooltip es correcto.

Capturas: «Claude outputs/RF-86_capturas». Diff: «Claude outputs/RF-86_v42_diff.txt».

**Queda:** OK → publicar → Hecho en el Tablero.

---

## RF-85 · Gestión de copias: líder challenge y estado más deteriorado · v41 (05/12/2026) · PUBLICADO (commit 43602b0)

**Qué:**
- Si el grupo tiene solo challenges, cualquier challenge puede ser líder, con la gestión de Challenge.
- Si hay alguna funded, la líder tiene que ser funded. Si no lo es, sale el aviso «Una funded no puede copiar a una challenge (usaría su riesgo). Poné la funded de líder.» en el grupo y «Guardar grupo» no guarda.
- Con 2 o más funded, la líder toma el estado MÁS DETERIORADO (Crítica > Defensa > Normal > Aceleración) con su riesgo, su target y sus reglas. Se ve en el grupo: «Gestión del grupo: 🔴 Crítica (de X, la más deteriorada) · 100 $ · 1R · máx. 1 trade/día · solo A+ ?». En Hoy aparece el pill «🔴 Crítica · de X», con las reglas en el title. Cambia solo cuando esa cuenta cambia de estado.
- Nombre del grupo editable con ✎: Enter o «Guardar grupo» guardan, Esc cancela. No admite vacíos ni repetidos (sin distinguir mayúsculas).
- Los textos «funded líder» pasan a «líder».

**Por qué:** pedido de Javier (03/12), con decisiones y mockup aprobado el 05/12.

**Código (index.html):**
- `aplicarGrupos`: guarda `L.propio` y, con 2+ funded, copia a la líder estado, riesgo, riesgoPct y target de la peor (`L.grupo.peor`).
- `EST_RANK` y `estReglas` (reglas = `TM[est].regla` sin la primera parte).
- `renderCopias`: añade la línea «Gestión del grupo», el aviso y el ✎.
- `cpMover`: se quita el bloqueo de líder no funded.
- `cpLiderMal`, `CP_LIDER_TXT`, `cpNombreMal` y `CP_REN`.
- `guardarCopias`: valida el nombre y la líder.
- `tarjetaTurno` (sub del grupo), más el keydown y el click ✎.

**Prueba:** copia local con Firebase simulado (6 cuentas: F1 Normal, F2 Crítica, F3 Normal, #2/#4/#5 challenges; Grupo A = F1 > F2 + #4, Grupo B = #2 > #5; 53 trades).
- (a) Grupo B con líder challenge: «Challenge · 250 $ · 2R (la de la líder)».
- (b) F3 como seguidora del Grupo B: aviso y no guarda (Firebase sin cambios).
- (c) Grupo A: Crítica de F2, 100 $, 1R. En Hoy: «🔴 Crítica · de Lucid 25K F2», Riesgo 100 $, Target 1R. Un SL rápido en el grupo se guardó con riesgo 100, estado Crítica y target 1R fijo, con ejecuciones F1/F2/#4.
- (d) Nombre: vacío y «grupo a» rechazados; «Copier Lucid 1» con Enter guardado, y se ve en Hoy.

Capturas: «Claude outputs/RF-85_capturas». Diff: «Claude outputs/RF-85_v41_diff.txt».

**Ojo:** el estado guardado en el trade de la líder pasa a ser el del grupo (el que fija el riesgo aplicado). Las capturas son solo en tema claro.

**Publicado:** 05/12, commit 43602b0 (subido por otra sesión de Claude; blob idéntico a la copia probada; en vivo = v41). Tablero: Hecho.

---

## RF-83 + RF-79 · Risk engine › Challenge más claro · v41 (05/12/2026) · PUBLICADO (commit 43602b0)

**Qué:**
- Monte Carlo:
  - Columna «Avg P / B / O»: medias por secuencia de cuentas pasadas, quemadas y abiertas, con las mismas secuencias para todas las gestiones.
  - El «?» explica también Avg P / B / O y Trades to pass.
  - Bloque «Decisión» (RF-79) en lugar de la línea «Vigente: … → se mantiene». Muestra trades reales n/50, la vigente frente a la mejor candidata y una barra de Beats vigente con raya amarilla en el 80 %, con el resultado («se mantiene / cambia → X / cambiaría con 50 trades reales / solo prueba»). Lleva su «?» con la regla.
- Paralelo: columna «Total» = Passed + Burned + Open, y en el «?» por qué no suman N. Burned ÷ Passed no se incluye.

**Código:**
- `reMonteCarlo` suma passed, burned y open por secuencia (`avgP`, `avgB`, `avgO`) sin tocar beats, rate ni decisión.
- `renderRisk` (rama Challenge).
- No se tocan rotación, criterios, el 80 %, la vigente ni RF-52.

**Prueba:** local, 53 trades simulados. Las columnas y la barra se ven bien y el Total cuadra (5 + 0 + 3 = 8).

Capturas: «Claude outputs/RF-83_79_capturas». Diff: «Claude outputs/RF-83_79_v41_diff.txt».

**Publicado:** 05/12, commit 43602b0; en vivo = v41. Tablero: RF-83 y RF-79 Hecho.

---

## RF-80 · Risk engine › Funded sin contradicción · v41 (05/12/2026) · PUBLICADO (commit 43602b0)

**Qué:**
- La columna Management muestra la gestión que MANDA (`funded[est].k`, la misma de la tarjeta de Hoy), con su Expectancy y Win rate.
- Si la ganadora por criterio (`win`) es otra, aparece debajo atenuada con sus números y un «?» con el motivo («+4 pts, y el cambio pide ≥ 5»; con menos de 50 trades reales: «solo informativo, manda la Tabla maestra»).
- Se quita la línea «Vigente: …».
- Ranking: etiqueta «vigente · estados» en las filas que mandan en lugar de la fila verde. El «?» del ranking se actualizó.

**Código:** `renderRisk` (rama Funded) y CSS `.cand`, `.vig` y `table.re.reFu`. El motor no cambia.

**Prueba:** local, con la vigente de Defensa en 1,5R fijo. 1R fijo gana en Win rate (62 % frente a 58 %, +4 pts) pero no cambia: sale atenuada con su «?».

Capturas: «Claude outputs/RF-80_capturas». Diff: «Claude outputs/RF-80_v41_diff.txt».

**Publicado:** 05/12, commit 43602b0; en vivo = v41. Tablero: Hecho.
