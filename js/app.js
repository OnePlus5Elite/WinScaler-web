// Game Presets — каталог пресетов для эмуляторов игр.
// Источник: публичная библиотека YurNayt/YurNLator (ветка presets) с локальным
// резервом в datos/productos.json. Свои пресеты хранятся в localStorage браузера.

const CLAVE_LS = 'winscaler:configs';
const CACHE_BUST = Date.now();
const YURN_INDEX = 'https://raw.githubusercontent.com/YurNayt/YurNLator/presets/index.json';
const YURN_DETAIL = id => `https://raw.githubusercontent.com/YurNayt/YurNLator/presets/p/${encodeURIComponent(id)}.json`;
const YURN_ISSUE = n => `https://github.com/YurNayt/YurNLator/issues/${n}`;
const TESTS_INDEX = 'datos/tests/index.json';

function sinCache(url) {
  return url + (url.indexOf('?') === -1 ? '?' : '&') + 'v=' + CACHE_BUST;
}

function tr(clave, vars) {
  return (window.GPi18n && window.GPi18n.t) ? window.GPi18n.t(clave, vars) : clave;
}

let catalogoListo = false;

window.onIdiomaCambia = () => {
  if (!catalogoListo) return;
  actualizarFuente();
  inicializarFiltros();
  pintar();
  actualizarContadores();
  const dialogo = document.getElementById('ficha');
  if (fichaActual && dialogo && dialogo.open) renderFicha(fichaActual);
};

const STEAM_APP = {
  'grand theft auto v': '271590',
  'grand theft auto 5': '271590',
  'gta v': '271590',
  'gtavlauncher': '271590',
  'gta v launcher': '271590',
  'red dead redemption 2': '1174180',
  'red dead redemption ii': '1174180',
  'reddeadredemption2': '1174180',
  'alan wake': '108710',
  'alanwake': '108710',
  'battlefield 1': '1238840',
  'battlefield1': '1238840',
  'bf1': '1238840',
  'wwe 2k24': '2315690',
  'wwe2k24': '2315690',
  'dead rising 3': '265550',
  'deadrising3': '265550',
  'god of war': '1593500',
  'gow': '1593500',
  'elden ring': '1245620',
  'eldenring': '1245620',
  'euro truck simulator 2': '227300',
  'euro truck simulator ii': '227300',
  'eurotrucks2': '227300',
  'ets2': '227300',
  'need for speed payback': '1262580',
  'needforspeedpayback': '1262580',
  'nfs payback': '1262580',
  'cyberpunk 2077': '1091500',
  'cyberpunk2077': '1091500'
};

function claveJuego(texto) {
  return String(texto || '').toLowerCase()
    .replace(/[™®©]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function appIdSteam(juego) {
  const clave = claveJuego(juego);
  return clave ? (STEAM_APP[clave] || '') : '';
}

function urlPortadaSteam(juego, archivo = 'capsule_616x353') {
  const id = appIdSteam(juego);
  return id ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/${archivo}.jpg` : '';
}

const PALETA = [
  ['#22d3ee', '#8a5cf6'], ['#6ee787', '#22d3ee'], ['#ff8a1f', '#ff2d95'],
  ['#ffd166', '#ff6b4a'], ['#43e97b', '#38bdf8'], ['#ff4d5e', '#f59e0b'],
  ['#a3e635', '#14b8a6'], ['#c084fc', '#f472b6']
];

let base = [];
let pruebas = [];
let locales = [];
let items = [];
let detalleCache = new Map();
let fichaActual = null;
let fuente = 'bundled';

document.addEventListener('DOMContentLoaded', () => {
  initDialogos();
  document.querySelectorAll('[data-anio]').forEach(e => { e.textContent = new Date().getFullYear(); });
  verificarVersion();
  initCatalogo();
});

/* Один раз при входе сверяем версию сайта и, если вышло обновление,
   перезагружаем страницу в обход кэша (не чаще одного раза за сессию). */
async function verificarVersion() {
  if (!/^https?:$/.test(location.protocol)) return;
  try {
    const r = await fetch('index.html?check=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return;
    const html = await r.text();
    const nuevo = (html.match(/js\/app\.js\?v=([\w.-]+)/) || [])[1];
    const actual = (document.querySelector('script[src*="app.js"]')?.getAttribute('src') || '').match(/[?&]v=([\w.-]+)/);
    if (!nuevo || !actual || actual[1] === nuevo) return;
    if (sessionStorage.getItem('gamepresets:recarga') === nuevo) return;
    sessionStorage.setItem('gamepresets:recarga', nuevo);
    const url = new URL(location.href);
    url.searchParams.set('v', nuevo);
    location.replace(url.toString());
  } catch (e) {
    /* без сети или при запрете хранилища просто показываем текущую версию */
  }
}

/* ---------- Инициализация ---------- */

async function initCatalogo() {
  const vacio = document.getElementById('vacio');
  locales = cargarLocales();

  const [vivos, pruebasWin] = await Promise.all([intentarLive(), cargarPruebasWinScaler()]);
  pruebas = pruebasWin;
  if (vivos && vivos.length) {
    base = vivos;
    fuente = 'yurnlator';
  } else {
    base = await cargarBundled();
    fuente = 'bundled';
  }

  items = [...base, ...pruebas, ...locales];
  actualizarFuente();
  initFormulario();

  if (!items.length) {
    vacio.hidden = false;
    vacio.textContent = tr('load_error');
    return;
  }

  inicializarFiltros();
  pintar();
  actualizarContadores();
  catalogoListo = true;

  if (fuente === 'yurnlator') enriquecerEnSegundoPlano();
}

async function intentarLive() {
  if (typeof fetch !== 'function') return null;
  try {
    const peticion = fetch(sinCache(YURN_INDEX), { cache: 'no-store' }).then(async r => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const data = await r.json();
      if (!data || !Array.isArray(data.presets) || !data.presets.length) throw new Error('пустой индекс');
      return data.presets.map(fromLive);
    });
    const tiempo = new Promise((_, rechazar) => setTimeout(() => rechazar(new Error('таймаут')), 9000));
    return await Promise.race([peticion, tiempo]);
  } catch (e) {
    console.warn('Публичная библиотека YurNLator недоступна, использую локальные данные.', e);
    return null;
  }
}

async function cargarPruebasWinScaler() {
  if (typeof fetch !== 'function') return [];
  try {
    const r = await fetch(sinCache(TESTS_INDEX), { cache: 'no-store' });
    if (!r.ok) return [];
    const datos = await r.json();
    return datos && Array.isArray(datos.tests) ? datos.tests.map(fromTest) : [];
  } catch (e) {
    console.warn('Тесты WinScaler недоступны.', e);
    return [];
  }
}

function fromTest(t) {
  const ajustes = t.ajustes && typeof t.ajustes === 'object' ? t.ajustes : {};
  const capturas = Array.isArray(t.screenshots) ? t.screenshots : [];
  const fps = t.fps != null ? t.fps : t.fps_avg;
  const fpsMin = t.fps_min != null ? t.fps_min : t.fps_low1;
  return {
    id: t.id,
    source: 'winscaler-test',
    local: false,
    stackReady: true,
    juego: t.juego || t.game || tr('no_name'),
    exe: t.exe || '',
    titulo: t.titulo || t.juego || t.game || tr('opt_test'),
    tipo: 'Тест',
    genero: t.genero || '',
    imagen: t.imagen || capturas[0] || '',
    descripcion: t.descripcion || '',
    notas: t.notas || '',
    fps: fps != null && isFinite(Number(fps)) ? Math.round(Number(fps)) : null,
    fps_min: fpsMin != null && isFinite(Number(fpsMin)) ? Math.round(Number(fpsMin)) : null,
    emulador: t.emulador || 'WinScaler',
    emuladorVersion: t.emuladorVersion || t.app_version || '',
    wine: t.wine || ajustes.wine || '',
    dxvk: t.dxvk || ajustes.dxvk || '',
    vkd3d: t.vkd3d || ajustes.vkd3d || '',
    turnip: t.renderer || ajustes.renderer || t.turnip || '',
    box64: t.box64 || '',
    fexcore: t.fexcore || '',
    android: t.android || '',
    soc: t.soc || '',
    gpu: t.gpu || '',
    hardware: t.hardware || t.device || '',
    resolucion: t.resolucion || t.resolution || '',
    preset: t.preset || '',
    etiquetas: Array.isArray(t.etiquetas) ? t.etiquetas.filter(x => normaliza(x) !== 'test') : [],
    ajustes,
    settingsRaw: t.metricas && typeof t.metricas === 'object' ? t.metricas : {},
    autor: t.autor || 'WinScaler',
    fecha: t.fecha || '',
    created: t.created || t.published || 0,
    urlTest: 'tests.html?v=11#' + encodeURIComponent(t.id)
  };
}

async function cargarBundled() {
  try {
    const datos = await (await fetch(sinCache('datos/productos.json'), { cache: 'no-store' })).json();
    return Array.isArray(datos) ? datos.map(normalizarLocal) : [];
  } catch (e) {
    console.error(e);
    return [];
  }
}

function normalizarLocal(p) {
  return {
    ...p,
    source: 'bundled',
    local: false,
    stackReady: true,
    likes: p.likes || 0,
    comments: p.comments || 0,
    ajustes: p.ajustes && typeof p.ajustes === 'object' ? p.ajustes : {},
    etiquetas: Array.isArray(p.etiquetas) ? p.etiquetas : []
  };
}

function fromLive(e) {
  const fecha = e.created ? new Date(e.created * 1000) : null;
  return {
    id: e.id,
    source: 'yurnlator',
    local: false,
    stackReady: false,
    juego: e.game || tr('no_name'),
    exe: e.exe || '',
    titulo: e.title || e.game || tr('preset_word'),
    tipo: 'Конфигурация',
    genero: '',
    imagen: '',
    descripcion: '',
    notas: '',
    fps: null,
    fps_min: null,
    emulador: 'YurNLator',
    emuladorVersion: e.app_version || '',
    wine: '', dxvk: '', vkd3d: '', turnip: '', box64: '', fexcore: '',
    android: 0,
    soc: e.soc || '',
    gpu: e.gpu || '',
    hardware: e.device || '',
    resolucion: '', preset: '',
    etiquetas: [e.device, e.soc, e.gpu].filter(Boolean).slice(0, 3),
    ajustes: {},
    settingsRaw: {},
    autor: e.author || e.login || '',
    fecha: fecha ? fecha.toISOString().slice(0, 10) : '',
    created: e.created || 0,
    likes: e.likes || 0,
    comments: e.comments || 0,
    issue: e.issue || null,
    controls: e.controls || ''
  };
}

/* ---------- Догрузка деталей (стек компонентов) ---------- */

async function enriquecerEnSegundoPlano() {
  const cola = base.filter(x => x.source === 'yurnlator' && !x.stackReady);
  let i = 0;
  const worker = async () => {
    while (i < cola.length) {
      const item = cola[i++];
      try { await cargarDetalle(item); }
      catch (e) { console.warn('Не удалось загрузить стек пресета', item.id, e); marcarSinDetalle(item); }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  inicializarFiltros();
  actualizarContadores();
}

async function cargarDetalle(item) {
  let p = detalleCache.get(item.id);
  if (!p) {
    const url = sinCache(YURN_DETAIL(item.id));
    let r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) {
      await new Promise(res => setTimeout(res, 400));
      r = await fetch(url, { cache: 'reload' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
    }
    p = await r.json();
    detalleCache.set(item.id, p);
  }
  aplicarDetalle(item, p);
  actualizarTarjeta(item);
  if (fichaActual && fichaActual.id === item.id) renderFicha(item);
  return p;
}

function marcarSinDetalle(item) {
  item.stackReady = true;
  item.stackError = true;
  actualizarTarjeta(item);
  if (fichaActual && fichaActual.id === item.id) renderFicha(item);
}

function aplicarDetalle(item, p) {
  const req = p.requires || {};
  const dev = p.device || {};
  const s = p.settings || {};

  item.emuladorVersion = (p.app && p.app.version) || item.emuladorVersion;
  item.wine = req.wine_label || req.wine || '';
  item.dxvk = req.dxvk || '';
  item.vkd3d = req.vkd3d || '';
  item.turnip = (req.driver && (req.driver.label || req.driver.id)) || '';
  item.box64 = req.box64 || '';
  item.fexcore = req.fexcore || '';
  item.android = dev.android || item.android;
  item.soc = dev.soc || item.soc;
  item.gpu = dev.gpu || item.gpu;
  if (dev.model) item.hardware = dev.model;
  if (!item.descripcion) item.descripcion = p.notes || '';
  if (p.notes) item.notas = p.notes;
  item.settingsRaw = s;
  item.resolucion = s.screenSize || item.resolucion;
  item.ajustes = construirAjustes(s);
  item.fps = parseFps(p.notes, p.title, s);
  item.stackReady = true;
}

const ETIQUETAS_AJUSTES = [
  ['emulator', 'Бэкенд CPU'],
  ['fexcorePreset', 'Пресет FEXCore'],
  ['box64Preset', 'Пресет Box64'],
  ['graphicsDriver', 'Графический драйвер'],
  ['screenSize', 'Экран'],
  ['audioDriver', 'Аудио'],
  ['frameGen', 'Frame Generation'],
  ['frameGenEngine', 'Движок Frame Gen'],
  ['wincomponents', 'Компоненты Windows']
];

function construirAjustes(s) {
  const out = {};
  for (const [k, label] of ETIQUETAS_AJUSTES) {
    const v = s[k];
    if (v === undefined || v === null || v === '' || v === 'off') continue;
    out[label] = String(v);
  }
  return out;
}

function parseFps(notes, title, s) {
  const texto = `${notes || ''} ${title || ''} ${(s && s.dxwrapperConfig) || ''}`;
  const m = texto.match(/(\d{2,4})\s*n?fps/i) || texto.match(/fps[^\d]{0,5}(\d{2,4})/i);
  if (m) {
    const n = parseInt(m[1], 10);
    if (n >= 15 && n <= 1000) return n;
  }
  return null;
}

function actualizarTarjeta(item) {
  const tarjetas = document.querySelectorAll('.tarjeta');
  for (const c of tarjetas) {
    if (c.dataset.id === String(item.id)) {
      c.replaceWith(crearTarjeta(item));
      break;
    }
  }
}

/* ---------- Пользовательские данные ---------- */

function cargarLocales() {
  try {
    const crudo = JSON.parse(localStorage.getItem(CLAVE_LS) || '[]');
    return Array.isArray(crudo) ? crudo.map(p => ({ ...p, local: true })) : [];
  } catch { return []; }
}

function guardarLocales() {
  try {
    localStorage.setItem(CLAVE_LS, JSON.stringify(locales));
  } catch (e) {
    console.error('Не удалось сохранить пресет', e);
  }
}

/* ---------- Фильтры ---------- */

function claveDispositivo(p) {
  if (p.soc || p.gpu) {
    const soc = p.soc ? p.soc.split('(')[0].trim() : '';
    return [soc, p.gpu].filter(Boolean).join(' · ') || 'Не указано';
  }
  return p.hardware || 'Не указано';
}

function claveEmulador(p) {
  const t = [p.emulador, p.emuladorVersion].filter(Boolean).join(' ');
  return t || 'Не указан';
}

function inicializarFiltros() {
  const disp = document.getElementById('dispositivo');
  const emu = document.getElementById('emulador');
  const tipo = document.getElementById('tipo');
  const datalist = document.getElementById('generos');

  const loc = window.GPi18n ? window.GPi18n.locale() : 'ru';
  const dispVals = [...new Set(items.map(claveDispositivo))].filter(Boolean).sort((a, b) => a.localeCompare(b, loc));
  const emuVals = [...new Set(items.map(claveEmulador))].filter(Boolean).sort((a, b) => a.localeCompare(b, loc));
  const tipos = [...new Set([...items.map(p => p.tipo).filter(Boolean), 'Конфигурация', 'Тест'])];
  const orden = ['Конфигурация', 'Тест'];
  tipos.sort((a, b) => orden.indexOf(a) - orden.indexOf(b));

  const actual = { d: disp.value, e: emu.value, t: tipo.value };
  const etiquetaDisp = v => v === 'Не указано' ? tr('not_specified') : v;
  const etiquetaEmu = v => v === 'Не указан' ? tr('not_listed') : v;
  const etiquetaTipo = v => v === 'Конфигурация' ? tr('opt_config') : v === 'Тест' ? tr('opt_test') : v;
  reemplazarOpciones(disp, dispVals, etiquetaDisp);
  reemplazarOpciones(emu, emuVals, etiquetaEmu);
  reemplazarOpciones(tipo, tipos, etiquetaTipo);
  if ([...disp.options].some(o => o.value === actual.d)) disp.value = actual.d;
  if ([...emu.options].some(o => o.value === actual.e)) emu.value = actual.e;
  if ([...tipo.options].some(o => o.value === actual.t)) tipo.value = actual.t;
  pintarTipoTags();

  if (datalist) {
    datalist.innerHTML = '';
    [...new Set(items.map(p => p.genero).filter(Boolean))].sort((a, b) => a.localeCompare(b, loc))
      .forEach(g => { const o = document.createElement('option'); o.value = g; datalist.appendChild(o); });
  }

  if (!disp.dataset.listo) {
    const busqueda = document.getElementById('busqueda');
    busqueda.addEventListener('input', pintar);
    disp.addEventListener('change', pintar);
    emu.addEventListener('change', pintar);
    tipo.addEventListener('change', pintar);
    disp.dataset.listo = '1';
  }
}

function reemplazarOpciones(select, valores, etiqueta) {
  select.querySelectorAll('option:not(:first-child)').forEach(o => o.remove());
  valores.forEach(v => {
    const o = document.createElement('option'); o.value = v;
    o.textContent = etiqueta ? etiqueta(v) : v; select.appendChild(o);
  });
}

function pintarTipoTags() {
  const select = document.getElementById('tipo');
  const cont = document.getElementById('tipo-tags');
  if (!select || !cont) return;
  cont.innerHTML = '';
  [...select.options].forEach(o => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tag-tipo' + (o.value === select.value ? ' activo' : '');
    b.dataset.valor = o.value;
    b.textContent = o.value === 'Тест' ? tr('tests_tag') : o.textContent;
    b.setAttribute('aria-pressed', String(o.value === select.value));
    b.addEventListener('click', () => {
      select.value = o.value;
      pintarTipoTags();
      pintar();
    });
    cont.appendChild(b);
  });
}

function normaliza(s) {
  return String(s || '').toLowerCase().replace(/ё/g, 'е');
}

function textoBuscable(p) {
  const ajustes = p.ajustes && typeof p.ajustes === 'object'
    ? Object.entries(p.ajustes).map(([k, v]) => `${k} ${v}`).join(' ')
    : '';
  return normaliza([
    p.juego, p.titulo, p.descripcion, p.notas, p.genero, p.hardware, p.resolucion,
    p.emulador, p.emuladorVersion, p.wine, p.dxvk, p.vkd3d, p.turnip,
    p.box64, p.fexcore, p.soc, p.gpu, (p.etiquetas || []).join(' '), ajustes
  ].join(' '));
}

/* ---------- Каталог ---------- */

function pintar() {
  const cont = document.getElementById('catalogo-rejilla');
  const vacio = document.getElementById('vacio');
  const contador = document.getElementById('contador');
  const q = normaliza(document.getElementById('busqueda').value.trim());
  const disp = document.getElementById('dispositivo').value;
  const emu = document.getElementById('emulador').value;
  const tipo = document.getElementById('tipo').value;

  const lista = items.filter(p =>
    (!disp || claveDispositivo(p) === disp) &&
    (!emu || claveEmulador(p) === emu) &&
    (!tipo || p.tipo === tipo) &&
    (!q || textoBuscable(p).includes(q))
  );

  cont.innerHTML = '';
  lista.forEach(p => cont.appendChild(crearTarjeta(p)));
  vacio.hidden = lista.length > 0;
  if (contador) contador.textContent = tr('count_shown', { shown: lista.length, total: items.length });
}

function crearTarjeta(p) {
  const card = document.createElement('article');
  card.className = 'tarjeta';
  card.dataset.id = String(p.id);
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `${p.juego}: ${p.titulo}`);

  const arte = document.createElement('div');
  arte.className = 'tarjeta-arte';
  arte.appendChild(crearImagen(p));

  const emu = document.createElement('span');
  emu.className = 'emu-badge';
  emu.textContent = [p.emulador, p.emuladorVersion].filter(Boolean).join(' ') || tr('emulator');
  emu.title = emu.textContent;
  arte.appendChild(emu);

  if (p.fps !== null && p.fps !== undefined && p.fps !== '') {
    const fps = document.createElement('span');
    fps.className = 'fps-badge';
    const num = document.createElement('b'); num.textContent = p.fps;
    fps.append(num, document.createTextNode(' FPS'));
    arte.appendChild(fps);
  }

  const cuerpo = document.createElement('div');
  cuerpo.className = 'tarjeta-cuerpo';

  const juego = document.createElement('p');
  juego.className = 'tarjeta-juego';
  juego.textContent = [p.juego, p.genero].filter(Boolean).join(' · ');

  const titulo = document.createElement('h3');
  titulo.textContent = p.titulo || '';

  const desc = document.createElement('p');
  desc.className = 'tarjeta-desc';
  desc.textContent = p.descripcion || p.notas || '';

  cuerpo.append(juego, titulo, desc);
  cuerpo.appendChild(crearStack(p));

  const etiquetas = [];
  if (p.hardware) etiquetas.push(p.hardware);
  if (p.gpu) etiquetas.push(p.gpu);
  if (p.tipo === 'Тест') etiquetas.push(tr('tests_tag'));
  (p.etiquetas || []).forEach(t => { if (etiquetas.length < 4 && !etiquetas.includes(t)) etiquetas.push(t); });
  if (etiquetas.length) {
    const cont = document.createElement('div');
    cont.className = 'tarjeta-etiquetas';
    etiquetas.forEach(t => {
      const s = document.createElement('span'); s.className = 'etiqueta'; s.textContent = t; cont.appendChild(s);
    });
    cuerpo.appendChild(cont);
  }

  card.append(arte, cuerpo);

  const abrir = () => {
    if (p.source === 'winscaler-test' && p.urlTest) {
      location.href = p.urlTest;
      return;
    }
    abrirFicha(p);
  };
  card.addEventListener('click', abrir);
  card.addEventListener('keydown', ev => {
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrir(); }
  });
  return card;
}

function crearStack(p) {
  const cont = document.createElement('div');
  cont.className = 'tarjeta-stack';

  if (!p.stackReady) {
    const s = document.createElement('span');
    s.className = 'stack-load';
    s.textContent = tr('loading_stack');
    cont.appendChild(s);
    return cont;
  }

  const filas = [
    ['Wine', p.wine],
    ['DXVK', p.dxvk],
    ['VKD3D', p.vkd3d],
    ['Turnip', p.turnip]
  ];
  filas.forEach(([k, v]) => {
    if (!v) return;
    const d = document.createElement('span');
    d.className = 'stack-item';
    d.title = `${k}: ${v}`;
    const kk = document.createElement('b'); kk.textContent = k;
    const vv = document.createElement('span'); vv.textContent = v;
    d.append(kk, vv);
    cont.appendChild(d);
  });

  if (!cont.childElementCount) {
    const s = document.createElement('span');
    s.className = 'stack-load';
    s.textContent = p.stackError ? tr('stack_unavailable') : tr('stack_unspecified');
    cont.appendChild(s);
  }
  return cont;
}

/* ---------- Изображения ---------- */

function crearImagen(p) {
  const pasos = [
    urlPortadaSteam(p.juego, 'capsule_616x353'),
    urlPortadaSteam(p.juego, 'header'),
    p.imagen || ''
  ].filter((v, i, a) => v && a.indexOf(v) === i);

  if (!pasos.length) return crearPlaceholder(p);

  const img = document.createElement('img');
  img.alt = tr('image_alt', { game: p.juego });
  img.loading = 'lazy';
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  img.src = pasos[0];

  let paso = 0;
  img.addEventListener('error', () => {
    paso++;
    if (paso < pasos.length) img.src = pasos[paso];
    else img.replaceWith(crearPlaceholder(p));
  });
  return img;
}

function crearPlaceholder(p) {
  const ph = document.createElement('div');
  ph.className = 'sin-imagen';
  ph.textContent = iniciales(p.juego);
  ph.setAttribute('role', 'img');
  ph.setAttribute('aria-label', tr('image_alt', { game: p.juego }));
  const [a, b] = colorDe(p.genero || p.gpu || p.juego || '');
  ph.style.background = `linear-gradient(135deg, ${a}, ${b})`;
  return ph;
}

function iniciales(texto) {
  return String(texto || 'WS').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'WS';
}

function colorDe(texto) {
  let h = 0;
  for (const ch of String(texto)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETA[h % PALETA.length];
}

/* ---------- Модальное окно пресета ---------- */

function abrirFicha(p) {
  fichaActual = p;
  renderFicha(p);
  const dialogo = document.getElementById('ficha');
  if (!dialogo.open) dialogo.showModal();
}

function renderFicha(p) {
  const cont = document.getElementById('ficha-contenido');
  cont.innerHTML = '';

  const arte = document.createElement('div');
  arte.className = 'ficha-arte';
  arte.appendChild(crearImagen(p));
  const emu = document.createElement('span');
  emu.className = 'emu-badge';
  emu.textContent = [p.emulador, p.emuladorVersion].filter(Boolean).join(' ') || tr('emulator');
  arte.appendChild(emu);

  const cuerpo = document.createElement('div');
  cuerpo.className = 'ficha-cuerpo';

  const juego = document.createElement('p');
  juego.className = 'ficha-juego';
  juego.textContent = [p.juego, p.genero].filter(Boolean).join(' · ');

  const titulo = document.createElement('h2');
  titulo.textContent = p.titulo || '';

  const desc = document.createElement('p');
  desc.className = 'ficha-desc';
  desc.textContent = p.descripcion || p.notas || '';

  cuerpo.append(juego, titulo, desc);

  const stats = [];
  if (p.fps !== null && p.fps !== undefined && p.fps !== '') stats.push([String(p.fps), tr('stat_fps_avg')]);
  if (p.fps_min !== null && p.fps_min !== undefined && p.fps_min !== '') stats.push([String(p.fps_min), '1% low']);
  if (p.resolucion) stats.push([p.resolucion, tr('stat_resolution')]);
  if (p.android) stats.push([String(p.android), 'Android']);
  if (p.source === 'yurnlator' && p.likes) stats.push([String(p.likes), '👍']);

  if (stats.length) {
    const rejilla = document.createElement('div');
    rejilla.className = 'ficha-stats';
    stats.forEach(([num, lbl]) => {
      const d = document.createElement('div');
      d.className = 'stat';
      const n = document.createElement('span'); n.className = 'stat-num'; n.textContent = num;
      const l = document.createElement('span'); l.className = 'stat-lbl'; l.textContent = lbl;
      d.append(n, l);
      rejilla.appendChild(d);
    });
    cuerpo.appendChild(rejilla);
  }

  // Окружение эмулятора
  const hEnv = document.createElement('h3');
  hEnv.textContent = tr('env_title');
  const ulEnv = document.createElement('ul');
  ulEnv.className = 'ajustes entorno';
  filaEnv(ulEnv, tr('lab_emulator'), [p.emulador, p.emuladorVersion].filter(Boolean).join(' '));
  filaEnv(ulEnv, 'Wine / Proton', p.wine);
  filaEnv(ulEnv, 'DXVK', p.dxvk);
  filaEnv(ulEnv, 'VKD3D', p.vkd3d);
  filaEnv(ulEnv, tr('lab_turnip'), p.turnip);
  filaEnv(ulEnv, 'Box64', p.box64);
  filaEnv(ulEnv, 'FEXCore', p.fexcore);
  filaEnv(ulEnv, 'SoC', p.soc);
  filaEnv(ulEnv, 'GPU', p.gpu);
  filaEnv(ulEnv, tr('lab_device'), p.hardware);
  filaEnv(ulEnv, 'Android', p.android ? String(p.android) : '');

  if (p.source === 'yurnlator' && !p.stackReady) {
    const li = document.createElement('li');
    li.className = 'stack-load';
    li.textContent = tr('loading_stack_components');
    ulEnv.appendChild(li);
    cargarDetalle(p).catch(() => marcarSinDetalle(p));
  } else if (p.source === 'yurnlator' && p.stackError) {
    const li = document.createElement('li');
    li.className = 'stack-load';
    li.textContent = tr('failed_stack');
    ulEnv.appendChild(li);
  }

  cuerpo.append(hEnv, ulEnv);

  const ajustes = p.ajustes && typeof p.ajustes === 'object' ? Object.entries(p.ajustes) : [];
  if (ajustes.length) {
    const h = document.createElement('h3'); h.textContent = tr('settings_title');
    const ul = document.createElement('ul'); ul.className = 'ajustes';
    ajustes.forEach(([k, v]) => {
      const li = document.createElement('li');
      const a = document.createElement('span'); a.textContent = k;
      const b = document.createElement('span'); b.textContent = v;
      li.append(a, b);
      ul.appendChild(li);
    });
    cuerpo.append(h, ul);
  }

  if (p.settingsRaw && Object.keys(p.settingsRaw).length) {
    const det = document.createElement('details');
    det.className = 'params';
    const sum = document.createElement('summary');
    sum.textContent = tr('all_params', { n: Object.keys(p.settingsRaw).length });
    det.appendChild(sum);
    const ul = document.createElement('ul'); ul.className = 'ajustes';
    Object.entries(p.settingsRaw).forEach(([k, v]) => {
      const li = document.createElement('li');
      const a = document.createElement('span'); a.textContent = k;
      const b = document.createElement('span'); b.textContent = String(v);
      li.append(a, b);
      ul.appendChild(li);
    });
    det.appendChild(ul);
    cuerpo.appendChild(det);
  }

  if (p.notas && p.notas !== p.descripcion) {
    const h = document.createElement('h3'); h.textContent = tr('notes_title');
    const nt = document.createElement('p'); nt.className = 'ficha-notas'; nt.textContent = p.notas;
    cuerpo.append(h, nt);
  }

  const acciones = document.createElement('div');
  acciones.className = 'ficha-acciones';

  const copiar = document.createElement('button');
  copiar.type = 'button'; copiar.className = 'boton boton-pequeno'; copiar.textContent = tr('copy_settings');
  copiar.addEventListener('click', () => copiarAjustes(p));
  acciones.appendChild(copiar);

  const descargar = document.createElement('button');
  descargar.type = 'button'; descargar.className = 'boton boton-tenue boton-pequeno'; descargar.textContent = tr('download_json');
  descargar.addEventListener('click', () => descargarJson(p));
  acciones.appendChild(descargar);

  if (p.source === 'yurnlator' && p.issue) {
    const enlace = document.createElement('a');
    enlace.className = 'boton boton-tenue boton-pequeno';
    enlace.href = YURN_ISSUE(p.issue);
    enlace.target = '_blank'; enlace.rel = 'noopener';
    enlace.textContent = tr('github_page');
    acciones.appendChild(enlace);
  }

  if (p.local) {
    const borrar = document.createElement('button');
    borrar.type = 'button'; borrar.className = 'boton boton-peligro boton-pequeno'; borrar.textContent = tr('delete');
    borrar.addEventListener('click', () => eliminarLocal(p, document.getElementById('ficha')));
    acciones.appendChild(borrar);
  }

  cuerpo.appendChild(acciones);

  const autor = document.createElement('p');
  autor.className = 'ficha-autor';
  const partes = [];
  if (p.local) partes.push(tr('added_by', { author: tr('autor_you') }));
  else if (p.autor) partes.push(tr('added_by', { author: p.autor }));
  if (p.fecha) {
    const d = new Date(p.fecha + (p.fecha.length === 10 ? 'T00:00:00' : ''));
    if (!isNaN(d)) {
      const loc = window.GPi18n ? window.GPi18n.locale() : 'ru-RU';
      partes.push(d.toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric' }));
    }
  }
  if (p.source === 'yurnlator' && p.issue) partes.push(`ID: ${p.id}`);
  autor.textContent = partes.join(' · ');
  cuerpo.appendChild(autor);

  cont.append(arte, cuerpo);
}

function filaEnv(cont, label, value) {
  if (!value) return;
  const li = document.createElement('li');
  const a = document.createElement('span'); a.textContent = label;
  const b = document.createElement('span'); b.textContent = value;
  li.append(a, b);
  cont.appendChild(li);
}

function textoAjustes(p) {
  const lineas = [`${p.juego} — ${p.titulo}`, ''];
  const env = [
    [tr('lab_emulator'), [p.emulador, p.emuladorVersion].filter(Boolean).join(' ')],
    ['Wine / Proton', p.wine], ['DXVK', p.dxvk], ['VKD3D', p.vkd3d],
    [tr('lab_turnip'), p.turnip], ['Box64', p.box64], ['FEXCore', p.fexcore],
    ['SoC', p.soc], ['GPU', p.gpu], [tr('lab_device'), p.hardware],
    ['Android', p.android ? String(p.android) : ''],
    [tr('stat_resolution'), p.resolucion],
    [tr('stat_fps_avg'), (p.fps !== null && p.fps !== undefined && p.fps !== '') ? String(p.fps) : '']
  ];
  env.forEach(([k, v]) => { if (v) lineas.push(`${k}: ${v}`); });
  const ajustes = p.ajustes && typeof p.ajustes === 'object' ? Object.entries(p.ajustes) : [];
  if (ajustes.length) {
    lineas.push('', tr('settings_title') + ':');
    ajustes.forEach(([k, v]) => lineas.push(`  ${k}: ${v}`));
  }
  return lineas.join('\n');
}

async function copiarAjustes(p) {
  const texto = textoAjustes(p);
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(texto);
    } else {
      const ta = document.createElement('textarea');
      ta.value = texto; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
    }
    mostrarToast(tr('toast_copied'));
  } catch {
    mostrarToast(tr('toast_copy_fail'));
  }
}

async function descargarJson(p) {
  try {
    let datos;
    let nombre;
    if (p.source === 'yurnlator') {
      datos = detalleCache.get(p.id);
      if (!datos) {
        const r = await fetch(sinCache(YURN_DETAIL(p.id)), { cache: 'no-store' });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        datos = await r.json();
        detalleCache.set(p.id, datos);
      }
      nombre = `${p.id}.json`;
    } else {
      datos = { format: 'winscaler-preset', version: 1, ...p };
      nombre = `${slug(p.juego)}-${slug(p.titulo)}.json`;
    }
    guardarArchivo(JSON.stringify(datos, null, 2), nombre);
    mostrarToast(tr('toast_saved'));
  } catch {
    mostrarToast(tr('toast_download_fail'));
  }
}

function guardarArchivo(texto, nombre) {
  const blob = new Blob([texto], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = nombre;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

function slug(texto) {
  return String(texto || 'preset').toLowerCase().replace(/ё/g, 'e')
    .replace(/[^a-z0-9а-я]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'preset';
}

function eliminarLocal(p, dialogo) {
  if (!window.confirm(tr('confirm_delete'))) return;
  locales = locales.filter(x => x.id !== p.id);
  items = items.filter(x => x.id !== p.id);
  guardarLocales();
  if (dialogo) dialogo.close();
  fichaActual = null;
  inicializarFiltros();
  pintar();
  actualizarContadores();
  mostrarToast(tr('toast_deleted'));
}

function mostrarToast(texto) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = texto;
  toast.classList.add('visible');
  clearTimeout(mostrarToast._t);
  mostrarToast._t = setTimeout(() => toast.classList.remove('visible'), 2400);
}

/* ---------- Публикация своего пресета ---------- */

function initFormulario() {
  const dialogo = document.getElementById('formulario');
  const form = document.getElementById('form-publicar');
  const error = document.getElementById('form-error');
  if (!dialogo || !form || !error) return;

  form.addEventListener('submit', ev => {
    ev.preventDefault();
    error.hidden = true;

    const datos = new FormData(form);
    const campo = n => (datos.get(n) || '').toString().trim();

    const juego = campo('juego');
    const titulo = campo('titulo');
    const descripcion = campo('descripcion');

    if (!juego || !titulo || !descripcion) {
      error.textContent = tr('form_error');
      error.hidden = false;
      (!juego ? form.elements['juego'] : !titulo ? form.elements['titulo'] : form.elements['descripcion']).focus();
      return;
    }

    const ajustes = {};
    campo('ajustes').split('\n').forEach(linea => {
      const t = linea.trim();
      if (!t) return;
      const i = t.indexOf(':');
      if (i > 0) {
        const k = t.slice(0, i).trim();
        const v = t.slice(i + 1).trim();
        if (k && v) ajustes[k] = v;
      } else {
        ajustes[t] = '—';
      }
    });

    const fpsCrudo = campo('fps');
    const androidCrudo = campo('android');
    const resolucion = campo('resolucion');
    const preset = campo('preset');
    const emulador = campo('emulador') || 'YurNLator';
    const soc = campo('soc');
    const gpu = campo('gpu');

    const item = {
      id: 'local-' + Date.now(),
      source: 'mine',
      local: true,
      stackReady: true,
      juego,
      titulo,
      tipo: campo('tipo') || 'Конфигурация',
      genero: campo('genero') || 'Без жанра',
      imagen: '',
      descripcion,
      notas: '',
      fps: fpsCrudo === '' ? null : Number(fpsCrudo),
      fps_min: null,
      emulador,
      emuladorVersion: campo('emuladorVersion'),
      wine: campo('wine'),
      dxvk: campo('dxvk'),
      vkd3d: campo('vkd3d'),
      turnip: campo('turnip'),
      box64: campo('box64'),
      fexcore: campo('fexcore'),
      android: androidCrudo === '' ? 0 : Number(androidCrudo),
      soc,
      gpu,
      hardware: campo('hardware'),
      resolucion,
      preset,
      etiquetas: [resolucion, preset, soc].filter(Boolean),
      ajustes,
      settingsRaw: {},
      autor: '',
      fecha: new Date().toISOString().slice(0, 10),
      likes: 0,
      comments: 0,
      issue: null
    };

    locales.push(item);
    items.push(item);
    guardarLocales();
    dialogo.close();
    inicializarFiltros();
    pintar();
    actualizarContadores();
    mostrarToast(tr('toast_test_saved'));
    abrirFicha(item);
  });
}

/* ---------- Служебное ---------- */

/* ---------- Служебное ---------- */

function initDialogos() {
  const ficha = document.getElementById('ficha');
  const form = document.getElementById('formulario');
  const cerrarFicha = ficha && ficha.querySelector('.cerrar');
  if (cerrarFicha) cerrarFicha.addEventListener('click', () => ficha.close());

  [ficha, form].forEach(d => {
    if (!d) return;
    d.addEventListener('click', ev => { if (ev.target === d) d.close(); });
  });

  document.querySelectorAll('[data-abrir-form]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!form) return;
      const error = document.getElementById('form-error');
      if (error) error.hidden = true;
      const f = form.querySelector('form');
      if (f) f.reset();
      const tipo = form.querySelector('[name="tipo"]');
      if (tipo) tipo.value = 'Тест';
      form.showModal();
      const primero = document.querySelector('#form-publicar [name="juego"]');
      if (primero) setTimeout(() => primero.focus(), 40);
    });
  });

  document.querySelectorAll('[data-cerrar-form]').forEach(btn => {
    btn.addEventListener('click', () => { if (form) form.close(); });
  });
}

function actualizarFuente() {
  const el = document.getElementById('fuente');
  if (!el) return;
  el.textContent = fuente === 'yurnlator' ? tr('source_live') : tr('source_bundled');
}

function actualizarContadores() {
  const total = items.length;
  const juegos = new Set(items.map(p => p.juego).filter(Boolean)).size;
  const disp = new Set(items.map(claveDispositivo).filter(v => v && v !== 'Не указано')).size;
  const set = (sel, v) => { const el = document.querySelector(sel); if (el) el.textContent = v; };
  set('[data-total]', total);
  set('[data-total-juegos]', juegos);
  set('[data-total-dispositivos]', disp);
}
