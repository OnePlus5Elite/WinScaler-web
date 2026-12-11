"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Clapperboard,
  FlaskConical,
  ImagePlus,
  Upload,
  UserRound,
} from "lucide-react";
import { useApp } from "@/components/providers";
import { devices, games } from "@/lib/data";
import type { Test } from "@/lib/types";

const DEFAULT_GAME_SETTINGS = "preset: Low\nshadows: Low\nFSR: Balanced\nframe limit: 40";
const DEFAULT_DEVICE_SETTINGS = "performance mode: On\ncooling: Active\nbattery: Unrestricted";

function parseSettings(text: string): Record<string, string> {
  return Object.fromEntries(
    text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const separator = line.includes("=") ? "=" : ":";
        const index = line.indexOf(separator);
        if (index === -1) return [line, "On"] as const;
        return [line.slice(0, index).trim(), line.slice(index + 1).trim()] as const;
      })
      .filter(([key]) => key.length > 0),
  );
}

interface FormState {
  gameSlug: string;
  deviceId: string;
  game: string;
  device: string;
  manufacturer: string;
  model: string;
  cpu: string;
  soc: string;
  gpu: string;
  ram: string;
  android: string;
  winlatorVersion: string;
  wine: string;
  box64: string;
  driver: string;
  dxvk: string;
  vkd3d: string;
  components: string;
  containerResolution: string;
  fpsAvg: string;
  fpsLow1: string;
  fpsMin: string;
  fpsMax: string;
  duration: string;
  temp: string;
  power: string;
  gameSettings: string;
  deviceSettings: string;
  notes: string;
  video: string;
}

export function TestPublishForm() {
  const { user, addTest, pushToast } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const firstDevice = devices[0];
  const [screenshots, setScreenshots] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<FormState>({
    gameSlug: games[0].slug,
    deviceId: firstDevice.id,
    game: games[0].title,
    device: firstDevice.name,
    manufacturer: firstDevice.manufacturer,
    model: firstDevice.model,
    cpu: firstDevice.cpu,
    soc: firstDevice.soc,
    gpu: firstDevice.gpu,
    ram: firstDevice.ram,
    android: firstDevice.android,
    winlatorVersion: "0.0.2-dev.78",
    wine: "Proton 11.0-3 arm64ec",
    box64: "—",
    driver: "Turnip Gen8 V39-patched",
    dxvk: "—",
    vkd3d: "—",
    components: "",
    containerResolution: "1280x720",
    fpsAvg: "",
    fpsLow1: "",
    fpsMin: "",
    fpsMax: "",
    duration: "180",
    temp: "",
    power: "",
    gameSettings: DEFAULT_GAME_SETTINGS,
    deviceSettings: DEFAULT_DEVICE_SETTINGS,
    notes: "",
    video: "",
  });

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setSaved(false);
    setError("");
    setForm((current) => ({ ...current, [key]: value }));
  }

  function selectDevice(id: string) {
    const device = devices.find((item) => item.id === id) ?? firstDevice;
    setSaved(false);
    setError("");
    setForm((current) => ({
      ...current,
      deviceId: device.id,
      device: device.name,
      manufacturer: device.manufacturer,
      model: device.model,
      cpu: device.cpu,
      soc: device.soc,
      gpu: device.gpu,
      ram: device.ram,
      android: device.android,
    }));
  }

  function selectGame(slug: string) {
    const game = games.find((item) => item.slug === slug) ?? games[0];
    setSaved(false);
    setError("");
    setForm((current) => ({
      ...current,
      gameSlug: game.slug,
      game: game.title,
    }));
  }

  function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    const room = 2 - screenshots.length;
    if (room <= 0) {
      pushToast("Можно приложить не больше двух скриншотов", "error");
      return;
    }
    Array.from(files)
      .slice(0, room)
      .forEach((file) => {
        if (!file.type.startsWith("image/")) {
          pushToast("Нужен файл изображения", "error");
          return;
        }
        if (file.size > 700_000) {
          pushToast("Каждый скриншот должен быть меньше 700 КБ", "error");
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          setScreenshots((current) => [...current, String(reader.result ?? "")].slice(0, 2));
          pushToast("Скриншот прикреплён", "info");
        };
        reader.readAsDataURL(file);
      });
    if (fileRef.current) fileRef.current.value = "";
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!user) {
      setError("Войдите или включите демо-профиль, чтобы сохранить отчёт.");
      return;
    }
    const game = games.find((item) => item.slug === form.gameSlug);
    if (!game) {
      setError("Выберите Windows-игру из списка.");
      return;
    }
    if (!form.device.trim()) {
      setError("Выберите Android-устройство.");
      return;
    }
    if (!form.winlatorVersion.trim() || !form.driver.trim()) {
      setError("Укажите версию WinScaler и драйвер GPU.");
      return;
    }
    const fpsAvg = Number(form.fpsAvg);
    const fpsLow1 = Number(form.fpsLow1 || form.fpsAvg);
    const fpsMin = Number(form.fpsMin || form.fpsLow1 || form.fpsAvg);
    const fpsMax = Number(form.fpsMax || form.fpsAvg);
    const temp = form.temp ? Number(form.temp) : undefined;
    const power = form.power ? Number(form.power) : undefined;
    const duration = Number(form.duration);
    if (!Number.isFinite(fpsAvg) || fpsAvg <= 0 || fpsAvg > 240) {
      setError("Средний FPS должен быть от 1 до 240.");
      return;
    }
    if (!Number.isFinite(fpsLow1) || fpsLow1 < 0 || fpsLow1 > fpsAvg) {
      setError("1% low не может быть больше среднего FPS.");
      return;
    }
    if (!Number.isFinite(fpsMin) || fpsMin < 0 || fpsMin > fpsAvg) {
      setError("Минимальный FPS не может быть больше среднего.");
      return;
    }
    if (!Number.isFinite(fpsMax) || fpsMax < fpsAvg || fpsMax > 240) {
      setError("Максимальный FPS должен быть не меньше среднего.");
      return;
    }
    if (temp !== undefined && (!Number.isFinite(temp) || temp < 20 || temp > 120)) {
      setError("Температура должна быть от 20 до 120 °C.");
      return;
    }
    if (power !== undefined && (!Number.isFinite(power) || power < 0 || power > 30)) {
      setError("Потребление должно быть от 0 до 30 Вт.");
      return;
    }
    if (!Number.isFinite(duration) || duration < 30) {
      setError("Длительность теста — не меньше 30 секунд.");
      return;
    }

    setBusy(true);
    const test: Test = {
      id: `local-test-${Date.now()}`,
      gameSlug: game.slug,
      game: game.title,
      cover: game.cover,
      device: form.device.trim(),
      manufacturer: form.manufacturer.trim() || "Не указан",
      model: form.model.trim() || form.device.trim(),
      cpu: form.cpu.trim() || "Не указан",
      soc: form.soc.trim() || "Не указан",
      gpu: form.gpu.trim() || "Не указан",
      ram: form.ram.trim() || "Не указан",
      android: form.android.trim() || "Android",
      winlatorVersion: form.winlatorVersion.trim(),
      wine: form.wine.trim() || "Не указан",
      box64: form.box64.trim() || "Не указан",
      driver: form.driver.trim(),
      dxvk: form.dxvk.trim() || "Не указан",
      vkd3d: form.vkd3d.trim() || "Не указан",
      components: form.components.trim(),
      containerResolution: form.containerResolution.trim() || "1280x720",
      fpsAvg: Math.round(fpsAvg),
      fpsLow1: Math.round(fpsLow1),
      fpsMin: Math.round(fpsMin),
      fpsMax: Math.round(fpsMax),
      duration: Math.round(duration),
      temp: temp !== undefined ? Math.round(temp) : undefined,
      power: power !== undefined ? Number(power.toFixed(1)) : undefined,
      gameSettings: parseSettings(form.gameSettings),
      deviceSettings: parseSettings(form.deviceSettings),
      screenshots: screenshots.length ? screenshots : [game.cover],
      video: form.video.trim() || undefined,
      notes:
        form.notes.trim() ||
        "Локальный отчёт пользователя. Условия запуска указаны в карточке.",
      date: new Date().toISOString().slice(0, 10),
      author: user.name,
      likes: 0,
      comments: 0,
      demo: false,
    };
    addTest(test);
    pushToast("Отчёт сохранён в локальном профиле");
    setSaved(true);
    setBusy(false);
    setForm((current) => ({
      ...current,
      fpsAvg: "",
      fpsLow1: "",
      fpsMin: "",
      fpsMax: "",
      temp: "",
      power: "",
      notes: "",
      video: "",
    }));
    setScreenshots([]);
  }

  return (
    <div className="publish-panel glass-card" id="publish">
      <div className="panel-head">
        <div>
          <span className="eyebrow">Новый отчёт WinScaler</span>
          <h2>Опубликовать тест</h2>
          <p>
            Укажите устройство, версии WinScaler и компонентов, результаты замера
            и настройки. Отчёт сохранится локально в этом браузере.
          </p>
        </div>
        <FlaskConical size={22} color="#5aa7ff" />
      </div>

      {!user ? (
        <div className="publish-toggle" style={{ marginBottom: 14 }}>
          <span className="muted" style={{ fontSize: 12 }}>
            <UserRound size={14} /> Нужен профиль, чтобы подписать отчёт.
          </span>
          <Link className="btn btn-soft btn-small" href="/profile">
            Войти
          </Link>
        </div>
      ) : null}

      <form className="test-form" onSubmit={submit}>
        <div className="form-section">
          <div className="form-section-head">
            <div>
              <span className="form-step">01</span>
              <h3>Игра и устройство</h3>
              <p>Запуск Windows-игры через WinScaler на конкретном Android-устройстве.</p>
            </div>
          </div>
          <div className="field-grid">
            <div className="field">
              <label htmlFor="test-game">Windows-игра</label>
              <select
                id="test-game"
                value={form.gameSlug}
                onChange={(event) => selectGame(event.target.value)}
              >
                {games.map((gameItem) => (
                  <option value={gameItem.slug} key={gameItem.slug}>
                    {gameItem.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="test-device-profile">Профиль устройства</label>
              <select
                id="test-device-profile"
                value={form.deviceId}
                onChange={(event) => selectDevice(event.target.value)}
              >
                {devices.map((device) => (
                  <option value={device.id} key={device.id}>
                    {device.name} · {device.soc}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="test-manufacturer">Производитель</label>
              <input
                id="test-manufacturer"
                value={form.manufacturer}
                onChange={(event) => update("manufacturer", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="test-model">Модель</label>
              <input
                id="test-model"
                value={form.model}
                onChange={(event) => update("model", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="test-device">Название устройства</label>
              <input
                id="test-device"
                value={form.device}
                onChange={(event) => update("device", event.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="test-soc">Чипсет</label>
              <input
                id="test-soc"
                value={form.soc}
                onChange={(event) => update("soc", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="test-cpu">CPU</label>
              <input
                id="test-cpu"
                value={form.cpu}
                onChange={(event) => update("cpu", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="test-gpu">GPU</label>
              <input
                id="test-gpu"
                value={form.gpu}
                onChange={(event) => update("gpu", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="test-ram">RAM</label>
              <input
                id="test-ram"
                value={form.ram}
                onChange={(event) => update("ram", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="test-android">Android</label>
              <input
                id="test-android"
                value={form.android}
                onChange={(event) => update("android", event.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <div className="form-section-head">
            <div>
              <span className="form-step">02</span>
              <h3>WinScaler и компоненты</h3>
              <p>Эти версии должны совпадать с реальным запуском.</p>
            </div>
          </div>
          <div className="field-grid field-grid-3">
            <div className="field">
              <label htmlFor="test-winlator">Версия WinScaler</label>
              <input
                id="test-winlator"
                value={form.winlatorVersion}
                onChange={(event) => update("winlatorVersion", event.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="test-wine">Wine</label>
              <input id="test-wine" value={form.wine} onChange={(event) => update("wine", event.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="test-box64">Box64 / FEXCore</label>
              <input id="test-box64" value={form.box64} onChange={(event) => update("box64", event.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="test-driver">Драйвер GPU</label>
              <input
                id="test-driver"
                value={form.driver}
                onChange={(event) => update("driver", event.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="test-dxvk">DXVK</label>
              <input id="test-dxvk" value={form.dxvk} onChange={(event) => update("dxvk", event.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="test-vkd3d">VKD3D</label>
              <input id="test-vkd3d" value={form.vkd3d} onChange={(event) => update("vkd3d", event.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="test-resolution">Разрешение контейнера</label>
              <input
                id="test-resolution"
                value={form.containerResolution}
                onChange={(event) => update("containerResolution", event.target.value)}
              />
            </div>
            <div className="field field-full">
              <label htmlFor="test-components">Дополнительные компоненты</label>
              <input
                id="test-components"
                value={form.components}
                onChange={(event) => update("components", event.target.value)}
                placeholder="Например: FEXCore 2508, Turnip 25.0, DXVK 2.4.1"
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <div className="form-section-head">
            <div>
              <span className="form-step">03</span>
              <h3>Результаты замера</h3>
              <p>Температура и потребление необязательны.</p>
            </div>
          </div>
          <div className="field-grid field-grid-3">
            <div className="field">
              <label htmlFor="test-fps">Средний FPS</label>
              <input
                id="test-fps"
                type="number"
                min="1"
                max="240"
                value={form.fpsAvg}
                onChange={(event) => update("fpsAvg", event.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="test-low1">1% low</label>
              <input
                id="test-low1"
                type="number"
                min="0"
                max="240"
                value={form.fpsLow1}
                onChange={(event) => update("fpsLow1", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="test-min">Минимальный FPS</label>
              <input
                id="test-min"
                type="number"
                min="0"
                max="240"
                value={form.fpsMin}
                onChange={(event) => update("fpsMin", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="test-max">Максимальный FPS</label>
              <input
                id="test-max"
                type="number"
                min="0"
                max="240"
                value={form.fpsMax}
                onChange={(event) => update("fpsMax", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="test-duration">Длительность, сек</label>
              <input
                id="test-duration"
                type="number"
                min="30"
                max="7200"
                value={form.duration}
                onChange={(event) => update("duration", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="test-temp">Температура, °C</label>
              <input
                id="test-temp"
                type="number"
                min="20"
                max="120"
                value={form.temp}
                onChange={(event) => update("temp", event.target.value)}
                placeholder="Необязательно"
              />
            </div>
            <div className="field">
              <label htmlFor="test-power">Потребление, Вт</label>
              <input
                id="test-power"
                type="number"
                min="0"
                max="30"
                step="0.1"
                value={form.power}
                onChange={(event) => update("power", event.target.value)}
                placeholder="Необязательно"
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <div className="form-section-head">
            <div>
              <span className="form-step">04</span>
              <h3>Настройки запуска</h3>
              <p>Каждая строка в формате «параметр: значение».</p>
            </div>
          </div>
          <div className="field-grid">
            <div className="field">
              <label htmlFor="test-game-settings">Графика игры</label>
              <textarea
                id="test-game-settings"
                rows={7}
                value={form.gameSettings}
                onChange={(event) => update("gameSettings", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="test-device-settings">Режим устройства</label>
              <textarea
                id="test-device-settings"
                rows={7}
                value={form.deviceSettings}
                onChange={(event) => update("deviceSettings", event.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <div className="form-section-head">
            <div>
              <span className="form-step">05</span>
              <h3>Доказательства и комментарий</h3>
              <p>Скриншоты и видео помогают проверить условия запуска.</p>
            </div>
            <Clapperboard size={20} color="#5aa7ff" />
          </div>
          <div className="field-grid">
            <div className="field field-full">
              <label>Скриншоты</label>
              <input
                ref={fileRef}
                className="file-input"
                type="file"
                accept="image/*"
                multiple
                onChange={(event) => handleFiles(event.target.files)}
              />
              <div className="upload-row">
                <button
                  type="button"
                  className="btn btn-ghost btn-small"
                  onClick={() => fileRef.current?.click()}
                >
                  <ImagePlus size={14} /> Выбрать изображения
                </button>
                <span className="form-note">
                  PNG/JPG до 700 КБ, не больше двух файлов. Необязательно.
                </span>
              </div>
              {screenshots.length ? (
                <div className="upload-preview">
                  {screenshots.map((shot, index) => (
                    <div className="upload-preview-item" key={`${shot.slice(-20)}-${index}`}>
                      <img src={shot} alt={`Предпросмотр ${index + 1}`} />
                      <button
                        type="button"
                        className="btn btn-danger btn-small"
                        onClick={() =>
                          setScreenshots((current) =>
                            current.filter((_, itemIndex) => itemIndex !== index),
                          )
                        }
                      >
                        Убрать
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="test-video">Ссылка на видео</label>
              <input
                id="test-video"
                value={form.video}
                onChange={(event) => update("video", event.target.value)}
                placeholder="https://…"
              />
            </div>
            <div className="field field-full">
              <label htmlFor="test-notes">Комментарий</label>
              <textarea
                id="test-notes"
                rows={3}
                value={form.notes}
                onChange={(event) => update("notes", event.target.value)}
                placeholder="Где были просадки, какие настройки использовались…"
              />
            </div>
          </div>
        </div>

        {error ? <p className="form-error">{error}</p> : null}
        {saved ? (
          <p className="form-success">
            <CheckCircle2 size={14} /> Отчёт сохранён. Он появился в списке ниже
            и в профиле.
          </p>
        ) : null}

        <div className="form-submit">
          <div>
            <h3>Данные хранятся локально</h3>
            <p>Отчёт помечается как локальный и не выдаёт себя за проверенный замер.</p>
          </div>
          <button className="btn btn-gold" type="submit" disabled={busy}>
            <Upload size={15} /> {busy ? "Сохраняем…" : "Сохранить отчёт"}
          </button>
        </div>
      </form>
    </div>
  );
}
