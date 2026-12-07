# Auditoría de Tradinverso (app.tradinverso.com, v3.0) → ideas para Riesgo Futuros

**Fecha:** 07/12/2026 · **Pendiente:** RF-24 (y RF-93, sesión LND) · **Hecha por:** Claude (chat de Javier), solo lectura en Chrome, sin guardar nada en Tradinverso.
**Para quien siga (Claude de Pedro o Claude Code):** este archivo es la fuente. Cada idea lleva ID (TI-xx), qué hace Tradinverso, qué haríamos nosotros, dónde encaja en nuestra app y prioridad. Nada se programa sin mockup y OK de Javier (ver CLAUDE.md y Mockups/). Normas: minimalista, reutilizar pantallas/filas existentes, métricas en inglés, lo capcioso en un «?». Cuando una idea pase al Tablero (pestaña Riesgo Futuros) apuntar aquí su RF-xx.
**Objetivo de Javier:** juntar en un solo paso todo lo que toque los formularios y la tarjeta Hoy (LND + ideas de Tradinverso) para no tocar el código dos veces.

---

## 0. Contexto: qué cambió en Tradinverso (Novedades, 20/11–05/12/2026)
- v3.0 (20/11): rutina diaria (columna Hoy, diario inverso, diario del trader, checklist editable, puntuación de Disciplina); **Nasdaq se divide en NQ Londres y NQ Nueva York** (estrategias separadas); resultado en $ por trade, calendario en %/$; 6 temas, módulos activables, trofeos, exportación Excel/CSV/PDF; menú arriba; ayuda «?» en cada página.
- 20/11: **Cortacircuitos = límite de SL por cuenta y día (1 a 5)**, en Ajustes → Módulos. Al llegar: aviso grande de parar, la cuenta sale «Parada hoy» en Hoy y en Mis cuentas, y Nuevo trade avisa si vuelves a apuntar en ella.
- 20/11: ruedas de winrate con BE en gris. Calendario: % Sistema / % Real / Dólares; filtro por cuenta, varias o grupo.
- 04–05/12: nueva imagen; firmas recomendadas (FTMO, Topstep, The Trading Pit, MFFU, Earn2Trade arriba; salen Tradeify y Alpha Futures); Liquidez como módulo opcional.

## 1. LND (sesión de Londres) — base para RF-93
Decisión de Javier (07/12): LND rige YA, mismos 4 modelos que NY (ORB · AMD + IFVG · Liquidez ext. · Continuación), de 09:00 a 11:00 hora de Madrid (por ahora); cada trade lleva su sesión; mientras no haya data de LND se usa la gestión de NY.

Cómo lo hace Tradinverso:
- Dos estrategias: «NQ Londres» y «NQ Nueva York», cada una con su pestaña en Nuevo trade, en Estrategias y en el Dashboard (WR, PF, P&L, rachas, DD y duración separados).
- **Formulario idéntico** salvo la lista de **Zona**: en NQ Londres sale **NEW YORK** donde en NQ Nueva York sale **LONDON** (la sesión anterior relevante). Resto igual: ORB, ASIA, BSL/SSL, PDH/PDL, PWH/PWL, IRL, FVG M15, FVG HTF, CONT. Tipo de entrada (varias): IFVG, ENVOL, FVG, BPR, BAG. Modelos 1–4 iguales. Atajos de resultado TP +1.5 / TP +2 / SL −1 / BE 0.
- Checklist pre-sesión «se rearma cada día y en las aperturas de Londres y Nueva York».

Propuesta para nosotros (TI-01, entra en RF-93):
- Campo `sesion` (LND / NY) en cada trade, **deducido de la hora de apertura** (09:00–11:00 → LND; 15:30–17:00 → NY; fuera → aviso «fuera de horario» = P5), editable. Sin pantalla nueva: un chip en el formulario y en el registro rápido.
- Zona: añadir **NEW YORK** (para LND) y mantener **LONDON** (para NY); mostrar solo la que toca según la sesión.
- Filtro Sesión (Todas / LND / NY) en Trades, Dashboard, Calendario y Risk engine (mismo selector que los filtros globales existentes).
- Risk engine: por ahora LND usa la gestión de NY (decisión de Javier); el motor guarda la sesión para poder separar cuando haya muestra (mínimo a definir, p. ej. 30–50 trades LND). No mezclar en las métricas por modelo sin poder filtrar.
- Checklist: rearmar por sesión (LND y NY) — hoy es por día. Ítems de horario: «sentado a las 15:15» / «niveles antes de las 15:25» → versión LND (p. ej. 08:45 / 08:55, a confirmar con Javier).
- Tarjeta Hoy / rotación: decidir si la rotación y el límite de SL son por sesión o por día (Tradinverso: 3 SL por sesión en el plan; cortacircuitos por cuenta y día). **Pregunta abierta para Javier.**
- Skills (asr-semanal, riesgo-futuros, bt-nasdaq) y doc «Riesgo Futuros · Nasdaq»: añadir sesión. BT Nasdaq es solo NY: LND no tiene BT.
- Trading Plan: punto 2 (horarios) y 3.3 (Nasdaq 15:30–17:00) → añadir LND 09:00–11:00 en el changelog (revisión trimestral).

## 2. Ideas de Tradinverso aplicables

| ID | Qué hace Tradinverso | Qué haríamos | Dónde encaja | Prioridad |
|---|---|---|---|---|
| TI-02 | **Cortacircuitos**: límite de SL por cuenta y día (1–5); «Parada hoy» en Hoy y cuentas; aviso al apuntar en ella | Ya tenemos rotación (SL pasa el turno) y reset; falta el tope de SL por sesión del plan (3 SL por sesión). Mostrar «SL hoy n/N» y «Parada» en la tarjeta | Tarjeta Hoy + Ajustes | Alta (con RF-93: por sesión) |
| TI-03 | **Disciplina 0–100** (últimos 90 días): Dentro del plan 40 · Sensación al entrar 20 · Riesgo constante 15 · Diario del día 15 · Resultado del sistema 10. «Mide cómo se ejecuta, no cuánto se gana» | Puntuación de Discipline con nuestros datos (plan Sí/No, P0–P5, riesgo vs plan de la captura RF-22). Sin diario no puntúa esa parte | Dashboard (tile) + «?» | Media |
| TI-04 | **Diario inverso** (antes de operar): Hoy no haré · Hoy mejoraré · Si pasa X, haré Y · Mi regla de hoy · ¿Cómo llego hoy? (Descansado / Normal / Cansado / Con prisa / Alterado) | Encaja con la checklist preoperativa (RF-02): 1–2 campos opcionales, no los 5. Lo de «¿Cómo llego hoy?» sirve para cruzar estado vs resultado | Checklist de Hoy | Baja–Media |
| TI-05 | **Diario del trader** (al cerrar): ¿He respetado mi plan? (Sí/En parte/No) · Qué hice bien · Dónde me saboteé · Qué mejoraré mañana (se recuerda en el inverso de mañana) · Lección de hoy | Puede alimentar el ASR (RF-89). Opcional | Cierre del día / ASR | Baja |
| TI-06 | **Sensación al ejecutar** obligatoria y diagnóstico «con duda: 0 % de acierto» | YA LA TENEMOS (CAT.sensaciones, mismas 7 opciones). Falta solo el diagnóstico automático «con duda → no se opera» (va con TI-09) | Diagnóstico | Baja |
| TI-07 | **Motivo de salida** (TP, SL, BE, Manual · miedo / noticia / tiempo) que se marca solo | Tenemos salida TP/SL/BE/Manual (CAT.salida). Desdoblar «Manual» en miedo / noticia / tiempo (1 toque) | Formulario | Baja (mismo cambio que LND) |
| TI-08 | **¿Entrada tras una pérdida?** (Sí/No) | Se puede deducir solo (trade anterior del día = SL) sin preguntar | Formulario (auto) | Baja |
| TI-09 | **Diagnóstico automático**: sobreoperar por sesión (≥3 trades/sesión, máx. 2 recomendado), trades fuera del plan últimos 7 días, estrategia en negativo, emoción negativa | Línea de alertas en Hoy / Dashboard con nuestras reglas (3 SL por sesión, P0–P5) | Dashboard | Media |
| TI-10 | **Mapa de calor WR por día y hora**, WR Long vs Short por estrategia, duración media por estrategia y resultado | Ya hay Dashboard; añadir heatmap día × franja (con LND y NY se vuelve útil) | Dashboard | Baja–Media |
| TI-11 | Columna **Hoy**: noticias de alto impacto (Forex Factory, Hoy/Semana), directos de la semana, cuentas con días sin operar y SL hoy 0/1 | Ya tenemos noticias e inactividad (RF-29). Añadir «SL hoy» por cuenta (va con TI-02) | Tarjeta Hoy | (con TI-02) |
| TI-12 | Calendario en **% Sistema / % Real / Dólares** y filtro por cuenta/grupo | Revisar si nuestro calendario tiene $ y filtro por grupo | Calendario | Baja |
| TI-13 | Exportar a Excel/CSV/PDF | Tenemos CSV (v26). PDF no hace falta | — | Descartar |
| TI-14 | **Regla del día al abrir**: una vez al día, al entrar, recuerda una regla; días alternos, una lección escrita por ti en el diario del trader | Encaja con RF-12 (frase en el dashboard): una línea fina arriba de Hoy que rota reglas del plan | Tarjeta Hoy | Baja |
| TI-15 | **Diagnóstico con dos columnas** (Técnico / Emocional) y bloque **«Lo que va bien»** (p. ej. «Mejor sesión: Nueva York 46 % vs 28 %», «Mejor sensación», «Tendencia 4 semanas») además de las alertas | Cuando haya LND: comparar sesiones (WR, Expectancy en R) LND vs NY automáticamente. Útil para decidir si LND sigue | Dashboard / ASR | Media (tras ~30 trades LND) |
| TI-16 | Psicotrading › Reflexiones: calendario diario/semanal/mensual con resultado del día y racha de «días seguidos con diario» | No prioritario (norma: eliminar horas de construcción) | — | Aparcar |

## 3. Cambios concretos en nuestro código para LND (RF-93) — índice para el mockup
Verificado en index.html v44/v45 (local):
- `CAT.zonas` (≈ línea 1755): hoy `['ORB','ASIA','LONDON','BSL/SSL','PDH/PDL','PWH/PWL','IRL','FVG M15','FVG HTF','CONT']` → con sesión LND mostrar **NEW YORK** en lugar de LONDON (como Tradinverso).
- `CAT.poi`: incluye 'Asia' y 'Londres' → añadir **'Nueva York'** para LND.
- `CAT.sensaciones`: ya iguales a Tradinverso (no tocar).
- `CHK_BASE` (≈ línea 398): ítems con hora fija NY («Sentado como tarde a las 15:15», «Niveles marcados antes de las 15:25») → que la hora dependa de la sesión (LND: horas a confirmar con Javier) y que la checklist se rearme por sesión.
- Campo nuevo `sesion` en el trade (registro rápido + formulario completo), deducido de la hora; exportación CSV y Tradinverso: en Tradinverso la estrategia pasa a ser «NQ Londres» o «NQ Nueva York» según la sesión (skill cierre-de-dia / carga semanal).
- Filtros Sesión en Trades / Dashboard / Calendario / Risk engine.
- P5 (filtros de NO OPERAR, horario): validar contra el horario de la sesión (LND 09:00–11:00, NY 15:30–17:00).

## 4. Decisiones de Javier (07/12/2026, 18:47)
- **TI-01 / LND:** aprobado tal cual (sección 1 y 3).
- **Límite de SL y rotación: por SESIÓN** (3 SL en LND y otros 3 en NY), no por día.
- **Checklist LND:** «Sentado como tarde a las 08:45» y «Niveles marcados antes de las 08:55» (NY sigue 15:15 / 15:25).
- **TI-02 (cortacircuitos): DESCARTADO** por ahora — ya tenemos una versión (rotación + límite de SL); no imprescindible.
- **TI-07 (motivo de salida manual):** NO se programa ahora. Mientras tanto se anota en las **notas** del trade (p. ej. «cierre manual por horario»). Si se ve que se usa, se añade como desplegable opcional «bajo requerimiento» (el uso más probable: cierre por horario, p. ej. «a las 11:00 se cierra sí o sí» en LND — eso sería una regla nueva, no decidida).
- El resto de ideas (TI-03…TI-16) quedan como referencia; ninguna entra en el cambio de LND.

## 5. Estado
- 07/12/2026: auditoría hecha (Dashboard, Novedades, Nuevo trade NQ Londres/NY, Plan, Estrategias, columna Hoy, Diario inverso y del trader, Checklist, Disciplina, Cuentas › Riesgo Futuros, Ajustes › Módulos, Psicotrading, Diagnóstico). Siguiente paso: mockup de RF-93 (LND) solo con TI-01 + decisiones de la sección 4.
- 07/12/2026 19:05: MOCKUP RF-93 APROBADO → Mockups/2026-12-07_RF-93_sesion_LND.html. Añadidos al alcance por Javier: Zona con una o dos opciones (multi, como Tipo de entrada); margen diario del día entero (LND + NY): bloquea con consistency (ya existe), con DLL restante < 0,4 % del tamaño y con tope diario de ganancia solo si la cuenta lo marca «Con sanción». Lucid funded (LucidFlex) verificado en el help center oficial: sin tope de ganancia diaria ni consistency; DLL según compra. Ítems de bots en las dos sesiones. Siguiente: Claude Code.
