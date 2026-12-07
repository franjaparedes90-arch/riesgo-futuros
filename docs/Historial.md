# Historial · Riesgo Futuros

## v46 · 07/12/2026 · RF-93 · Sesión de Londres (LND)
Mockup aprobado por Javier el 07/12/2026 (especificación en el pedido; no está en Mockups/).
- **Sesión del trade** (`sesion` = LND | NY): auto por la hora de apertura Madrid (< 13:00 = LND), registro rápido con la hora actual, formulario con chips «Sesión *» editables («auto por la hora · editable»). Aviso fino «Fuera de horario (P5)» fuera de 09:00–11:00 y 15:30–17:00. Trades viejos sin el campo = NY. La ventana de Nasdaq (09:30–12:00 NY) solo bloquea trades NY.
- **Zona: una o dos** en chips (máx. 2, el resto se apaga), guardada como `zonas: [...]` (+ `zona` en texto por compatibilidad); en LND 'NEW YORK' en lugar de 'LONDON'. Filtro Zona por cualquiera, «Por zona» cuenta en cada una (incluye NEW YORK), tabla con « + ». POI 'Nueva York'.
- **Checklist por día + sesión**: LND con 08:45 / 08:55, se rearma a las 13:00 con la de NY; noticias del día compartidas; P0 de la checklist de su sesión. Cabecera «○ Checklist LND pendiente» / «✓ Sesión LND preparada».
- **3 SL por sesión**: «SL LND n/3» en la línea de Consistency margin; con 3, aviso rojo con «?»; otro trade en esa sesión queda con P5 = No. No bloquea botones. El turno no se reinicia entre sesiones.
- **Margen diario = día entero**: DLL que queda < 0,4 % del tamaño, o tope diario de ganancia con la casilla nueva «Con sanción (bloquea)» (`topeSancion`, panel Pasar a funded) → «Bloqueada hoy» con el motivo y opera la siguiente como «Reemplazo de hoy»; en grupos de copia bloquea el grupo.
- **Filtro global Sesión** (después de Desde/Hasta). **Risk engine**: select Sesión (por defecto NY); la decisión (Hoy, Monte Carlo, Funded) solo con trades NY (también la comisión media); LND / Todas informativos («LND usa la gestión de NY · real n/50» + «?»). Heatmap con franjas LND 09:00–11:00+.
- Hora «LND 09:42» / «NY 15:47» en Trades y en el detalle 👁; columna «Sesión» en el CSV y en el detalle del trade.

**Cómo se probó**: local con Firebase simulado y reloj fijado (07/12/2026): trade rápido 09:30 → LND; formulario 15:45 → NY y a mano LND; 12:00 → aviso; zonas NEW YORK + IRL guardadas, filtro IRL y «Por zona»; checklist LND 08:45/08:55 y NY rearmada a las 13:00 sin repreguntar noticias; 3 SL en LND → aviso y P5 en el 4.º, NY a 0; DLL 1.000 $ en 25K con −920 $ → «Daily loss limit: quedan 80 $ (< 0,4 %)» y opera la siguiente (también en grupo); tope con y sin sanción; Risk engine NY idéntico tras añadir 20 trades LND; viejos como NY. Capturas: «Claude outputs/RF-93_capturas».
