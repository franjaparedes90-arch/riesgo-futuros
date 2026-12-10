# Historial · Riesgo Futuros

El más reciente primero. Una entrada por RF: qué, por qué, archivos, versión, cómo se probó y qué queda.

---

## v49.3 · 10/12/2026 · RF-87 · «Cuenta para estadística» se corrige sola
Javier 10/12: el campo se guarda solo, no es algo que se elija; el aviso «1 trade no cuadra…» le salía a Pedro (#53, guardado antes de v42) y no se podía arreglar (Guardar cambios desactivado sin cambios).
- **csAutoFix** (sustituye a `migrarRF87`, que solo corría para el admin y solo con #52/#54/#55): al cargar, cada usuario (no en vista de solo lectura) recalcula con `csRegla` y guarda `cuentaStats` + `detalle['Cuenta para Estadística']` de sus trades desde W49 que no cuadran; marca `csAutoFix` con la hora.
- **Fuera el aviso ámbar de Trades** (`trCs` queda vacío): ya no puede quedar un trade descuadrado.

**Archivos**: `index.html`.
**Cómo se probó**: JS sin errores de sintaxis (node --check). Se comprueba con el flujo real cuando Pedro abra la app: su #53 pasa a Sí y no sale aviso.
**Queda:** —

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
