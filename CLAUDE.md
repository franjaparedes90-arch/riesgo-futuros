# Riesgo Futuros — CLAUDE.md

Guía de trabajo. No cambia las normas de la app ni las de trading: solo describe cómo trabajar aquí.

App de Javier Paredes para gestionar el riesgo diario de las cuentas de futuros Lucid.
Un solo archivo: index.html (Firebase: Auth + Firestore, proyecto `riesgo-futuros`), multiusuario
(Javier admin; Pedro y José, sus hermanos, usuarios). Repo: github.com/franjaparedes90-arch/riesgo-futuros.
Pantallas: Hoy · Cuentas · Trades · Calendario · Noticias · Risk engine (Challenge / Funded) ·
Contabilidad · Dashboard · ASR · Admin. La versión va en el comentario de cabecera de index.html (vXX.Y); última: v59.1 (29/12/2026).

## Quién
El usuario es Javier (no Pedro), aunque la cuenta de Claude sea de Pedro. Español rioplatense.

## Rutas y entorno — NO preguntarle nada de esto a Javier (10/12/2026)
- Carpeta del proyecto en el PC de Javier (Windows, usuario `franj`): `C:\Users\franj\Proyectos\riesgo-futuros`. Hermano: `C:\Users\franj\Proyectos\torre-de-control`.
- Las sesiones de Claude Code se abren SIEMPRE dentro de esta carpeta. Si una sesión no la ve, buscarla tú en esa ruta; nunca pedírsela a Javier.
- Rama de trabajo: `main` (igual que GitHub). Antes de empezar, `git pull`; si GitHub va por delante (subidas por la web), ponerse al día sin preguntar.
- Javier quiere hacer lo mínimo: todo lo que Claude pueda hacer (git, publicar, Tablero) lo hace Claude; a Javier solo se le pide un OK.

## No pisar nada
Lo que Javier ya hizo (código, mockups aprobados en Mockups/, diffs y capturas en «Claude outputs/»,
filas del Tablero) no se sobrescribe ni se borra. Ante la duda, preguntar.

## Pendientes
Única fuente: Tablero de Javier (Sheets 1193UjACfbL3q3CoLeUGGT99ysK_fbVax_lB-XK0SWiw), pestaña
«Riesgo Futuros» (IDs RF-xx). Nunca crear otra lista. Al terminar un pendiente, marcarlo Hecho en
su fila con fecha y versión.

## Forma de trabajar
- Una cosa por mensaje; respuestas cortas.
- Cambiar solo lo pedido; no tocar valores por defecto. Si ves una mejora, proponela sin aplicarla.
- No ser complaciente: si algo no es buena idea, decilo y proponé alternativa.
- Antes de código: mockup y OK de Javier. Revisar antes Mockups/ (aprobados) para no pisar nada.
  El mockup muestra dónde encaja y reutiliza filas/botones/pantallas existentes; no alargar pantallas.
- Minimalista: mínimo texto en pantalla; lo explicativo va en un botón «?».
- Métricas siempre en inglés (Expectancy, Win rate, Pass rate…), sin mezclar idiomas.
- Antes de publicar: diff en «Claude outputs/<ID>_vXX_diff.txt» y OK de Javier. Commit «vXX · RF-xx: …».
- **Publicar sin pisar (RF-82, 05/12):** antes de subir index.html a GitHub: (1) la versión del archivo (cabecera vXX) tiene que ser MAYOR que la publicada; (2) el último commit de GitHub tiene que ser el esperado; (3) nunca subir un archivo preparado en otra sesión o hace rato sin volver a comprobar 1 y 2. Después de subir, confirmar en la web que la versión en vivo es la nueva. (El 02/12 se re-subió la v40 a las 19:26/19:30 y deshizo la v40.1.)
- **Cómo se publica (corregido 05/12 tarde):** con «Claude in Chrome» (norma de Javier), comprobando antes que GitHub esté con la sesión de franjaparedes90-arch: abrir github.com/franjaparedes90-arch/riesgo-futuros/upload/main → Claude adjunta él mismo C:\Users\franj\Proyectos\riesgo-futuros\index.html con la herramienta file_upload de Chrome sobre el input «Choose your files» (09/12: Javier no busca ni elige el archivo; no pedírselo) → Claude pone el mensaje de commit y confirma «Commit directly to main» → comprobar que el blob subido = `git hash-object index.html` local y que Pages muestra la versión nueva. Si el Chrome conectado tiene la sesión de Pedro, parar y avisar (la nota anterior «es el Mac de Pedro, usar el navegador integrado» ya no vale: el 05/12 tarde el Chrome conectado era un Windows con la sesión de Javier). Una sesión de Claude en la nube no ve esta carpeta.
- Nada de arreglos a mano: se arregla el flujo y se prueba con el flujo real.
- Si algo contradice lo guardado (este archivo, docs, Tablero), avisar y preguntar antes de pisarlo.
- Avisar si una tarea es cara; si lo es, hacer solo lo fundamental y anotar el resto.
- Cambios de reglas de trading → cierre de trimestre, salvo que sesguen datos o haya riesgo.

## Mantenerlo liviano
- Este archivo solo lleva lo imprescindible. El detalle de cada cambio va ARRIBA de `docs/Historial.md` (crearlo la primera vez; el más reciente primero) y aquí, como mucho, una línea en «Estado abierto» que se quita al cerrarse.
- No leer `docs/Historial.md` entero: buscar el RF que haga falta (grep).
- index.html pesa ~313 KB: NUNCA leerlo entero. Buscar con grep (función, id, texto) y leer solo esas líneas.
- `.ignore` deja fuera de las búsquedas las capturas de «Claude outputs».

## Al terminar cada trabajo
Dejar registro detallado de lo hecho (qué, por qué, archivos tocados, versión, cómo se probó y qué
queda) en la nota de la fila del Tablero, para que cualquier sesión de Claude de Javier lo entienda
sin este chat.

## Trading
- Se habla en R; cifras sin unidad = R. BE = ±0,2R. Sin disclaimer de asesor financiero.
- Balance de referencia = el de esta app (en conciliaciones, el error se espera en Tradinverso).
