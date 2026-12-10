# Memoria del proyecto

- 2026-12-10 — WinScaler es una web estática tipo catálogo (HTML/CSS/JS) para publicar configuraciones de ajustes de juegos y tests de rendimiento.
- 2026-12-10 — Los datos viven en `datos/productos.json`. Campos base: juego, titulo, tipo, genero, imagen, descripcion, fps, fps_min, hardware, resolucion, preset, etiquetas, ajustes, notas, autor, fecha; ampliados con emulador, emuladorVersion, wine, dxvk, vkd3d, turnip, box64, fexcore, soc, gpu, android.
- 2026-12-10 — `js/app.js`: buscador + filtros por género y tipo, ficha en `<dialog>`, y publicación propia guardada en `localStorage` (`winscaler:configs`), con copiar ajustes y descargar JSON.
- 2026-12-10 — Tema oscuro “gaming” en `css/estilos.css`; miniaturas SVG por juego en `imagenes/` y `imagenes/portada.svg` como arte del hero.
- 2026-12-10 — Decisión del usuario: el sitio publica configuraciones y tests (no es una tienda). El nombre WinScaler sí encaja.
- 2026-12-10 — Para probar: `node --check js/app.js`; el `fetch` de `datos/productos.json` necesita servidor (Vista previa), no funciona abriendo el archivo con `file://`.
- 2026-12-10 — Integración en vivo con la biblioteca pública de YurNLator (rama `presets`): `index.json` + `p/<id>.json` (CORS abierto). Si falla, cae en `datos/productos.json` (8 presets demo).
- 2026-12-10 — Tarjetas y ficha muestran emulador+versión, Wine/Proton, DXVK, VKD3D, Turnip, Box64 y FEXCore; la ficha añade tabla «Entorno del emulador» y todos los `settings` del preset.
- 2026-12-10 — Nuevas clases CSS: `.emu-badge`, `.tarjeta-stack`, `.stack-item`, `.stack-load`, `.fuente`, `.form-grupo`, `.params`; `.ficha-arte` con `position: relative`.
- 2026-12-10 — Pruebas DOM con happy-dom en `/tmp/testdom2/test3.mjs` (jsdom aborta con «double free» en este entorno).
- 2026-12-10 — Si falla la descarga de un detalle se reintenta una vez; si persiste, la tarjeta y la ficha muestran «Стек недоступен» en vez de quedarse cargando.
- 2026-12-10 — Título exacto del sitio: «Пресеты для WinScaler и YurNLator» (title, hero y pie).
- 2026-12-10 — Portadas desde Steam (`cdn.cloudflare.steamstatic.com/steam/apps/<appid>/capsule_616x353.jpg`) resueltas por nombre de juego con el mapa `STEAM_APP` en `js/app.js`; fallback `header.jpg` → SVG local → placeholder con iniciales.
- 2026-12-10 — Las APIs de búsqueda de Steam no permiten CORS, así que el mapa es estático: para una portada nueva hay que añadir el appid en `STEAM_APP`. OpenIV no está en Steam y usa placeholder.
- 2026-12-10 — Tarjetas y ficha usan aspect-ratio `616/353` para mostrar completa la cápsula de Steam.
- 2026-12-10 — Publicado en GitHub Pages: repo `OnePlus5Elite/WinScaler-web` (remoto `origin`), rama `main`, raíz `/`. URL: https://oneplus5elite.github.io/WinScaler-web/
- 2026-12-10 — Decisión del usuario: el sitio se llama «Game Presets» (title, marca, hero, pie). Repo y carpeta siguen como `WinScaler-web`.
