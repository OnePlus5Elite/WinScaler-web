import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const indexPath = path.join(root, "datos/tests/index.json");
const imageSource = path.join(root, "imagenes/tests");
const publicImages = path.join(root, "public/imagenes/tests");
const outputPath = path.join(root, "lib/generated-tests.json");

const GAME_META = {
  "171": { slug: "171", cover: "/imagenes/steam/1269370.jpg" },
  "road to vostok": { slug: "roadtovostok", cover: "/imagenes/steam/1963610.jpg" },
};

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

function number(value) {
  const result = Number(value);
  return Number.isFinite(result) ? result : 0;
}

function round(value, digits = 0) {
  const factor = 10 ** digits;
  return Math.round(number(value) * factor) / factor;
}

function slugify(value) {
  return text(value)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

function accountId(report) {
  const value = [
    report.account_id,
    report.accountId,
    report.emulator_account_id,
    report.emulatorAccountId,
    report.user_id,
    report.userId,
    report.profile_id,
    report.profileId,
  ]
    .map(text)
    .find((item) => /^[A-Za-z0-9._-]{3,64}$/.test(item));
  return value ? value.toLowerCase() : "";
}

function formatGb(mb) {
  const value = number(mb);
  if (value <= 0) return "";
  return `${String(round(value / 1024, 1)).replace(/\.0$/, "")} ГБ`;
}

function localScreenshots(id) {
  const dir = path.join(imageSource, id);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => /\.jpe?g$/i.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((name) => `/imagenes/tests/${id}/${encodeURIComponent(name)}`);
}

function settings(entries) {
  return Object.fromEntries(
    Object.entries(entries).filter(([, value]) => text(value)),
  );
}

function notes(report, data) {
  const parts = [
    `Реальный запуск WinScaler: ${data.fpsAvg} FPS в среднем, 1% low ${data.fpsLow1}, минимум ${data.fpsMin} FPS за ${data.duration} секунд.`,
  ];
  const temperatures = [];
  if (data.cpuTemp > 0) temperatures.push(`CPU — ${Math.round(data.cpuTemp)} °C`);
  if (data.gpuTemp > 0) temperatures.push(`GPU — ${Math.round(data.gpuTemp)} °C`);
  if (temperatures.length) parts.push(`Температуры: ${temperatures.join(", ")}.`);
  if (data.ramUsed) parts.push(`Использовано около ${data.ramUsed} RAM.`);
  parts.push(
    `Контейнер ${data.resolution || "—"}, ${data.wine || "Wine не указан"} и ${data.renderer || data.driver || "рендерер не указан"}.`,
  );
  return parts.join(" ");
}

function mapReport(report) {
  const id = text(report.id);
  if (!id) return null;

  const game = text(report.game) || text(report.juego) || "Без названия";
  const meta = GAME_META[game.toLowerCase()] ?? {
    slug: slugify(game),
    cover: "",
  };
  const shots = localScreenshots(id);
  const cover = meta.cover || shots[0] || "/imagenes/portada.svg";
  const device = text(report.device);
  const [manufacturer, ...modelParts] = device.split(/\s+/);
  const model = modelParts.join(" ") || device;
  const soc = text(report.soc);
  const gpu = text(report.gpu);
  const android = text(report.android);
  const resolution = text(report.resolution) || text(report.resolucion);
  const wine = text(report.wine);
  const driver = text(report.driver);
  const renderer = text(report.renderer);
  const appVersion = text(report.app_version) || text(report.emuladorVersion);
  const ram = formatGb(report.ram_total_mb);
  const ramUsed = formatGb(report.ram_used_mb);
  const fpsAvg = round(report.fps_avg ?? report.fps, 0);
  const fpsLow1 = round(report.fps_low1 ?? report.fps_min, 1);
  const fpsMin = round(report.fps_min ?? report.fps_low1, 0);
  const duration = round(report.duration_sec, 0);
  const cpuTemp = number(report.cpu_temp_max_c);
  const gpuTemp = number(report.gpu_temp_max_c);
  const temp = Math.max(cpuTemp, gpuTemp) || undefined;
  const created = number(report.created);
  const date =
    text(report.fecha) ||
    (created ? new Date(created).toISOString().slice(0, 19) : "");

  const data = {
    fpsAvg,
    fpsLow1,
    fpsMin,
    duration,
    cpuTemp,
    gpuTemp,
    ramUsed,
    resolution,
    wine,
    renderer,
    driver,
  };

  return {
    id,
    gameSlug: meta.slug,
    game,
    cover,
    device,
    manufacturer,
    model,
    cpu: soc,
    soc,
    gpu,
    ram,
    android,
    winlatorVersion: appVersion,
    wine,
    box64: text(report.box64),
    driver,
    dxvk: text(report.dxvk),
    vkd3d: text(report.vkd3d),
    components: [renderer, driver, wine].filter(Boolean).join(" · "),
    containerResolution: resolution,
    fpsAvg,
    fpsMin,
    fpsLow1,
    duration,
    temp,
    gameSettings: settings({
      "Эмулятор": appVersion ? `WinScaler ${appVersion}` : "WinScaler",
      "Контейнер": text(report.container),
      Wine: wine,
      "Драйвер": driver,
      "Рендерер": renderer,
      "Разрешение": resolution,
    }),
    deviceSettings: settings({
      "Устройство": device,
      "SoC": soc,
      "GPU": gpu,
      "Android": android,
      "RAM": ram,
    }),
    screenshots: shots,
    notes: notes(report, data),
    date,
    author: "WinScaler",
    accountId: accountId(report) || undefined,
    likes: 0,
    dislikes: 0,
    views: 0,
    comments: 0,
    demo: false,
  };
}

function copyImages() {
  if (!fs.existsSync(imageSource)) return 0;
  fs.mkdirSync(publicImages, { recursive: true });
  fs.cpSync(imageSource, publicImages, { recursive: true, force: true });
  return fs.readdirSync(imageSource).length;
}

const index = readJson(indexPath);
const reports = Array.isArray(index?.tests) ? index.tests : [];
const seen = new Set();
const tests = reports
  .map(mapReport)
  .filter((test) => test && !seen.has(test.id) && seen.add(test.id))
  .sort((a, b) => String(b.date).localeCompare(String(a.date)));

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, `${JSON.stringify(tests, null, 2)}\n`);
const copied = copyImages();

console.log(
  `sync-tests: ${tests.length} tests, ${copied} image folders, ${path.relative(root, outputPath)}`,
);
