"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileJson, Plus, Upload } from "lucide-react";
import { useApp } from "@/components/providers";
import { devices, games } from "@/lib/data";
import type { Preset } from "@/lib/types";

const DEFAULT_CONTAINER = "resolution: 1280x720\nwine: Wine 9.0\nbox64: Box64 0.3.2\nDX wrapper: DXVK 2.4.1\nVKD3D: VKD3D 3.1\ncontainer: 1280x720";
const DEFAULT_GAME = "graphics preset: Low\nshadows: Low\nFSR: Balanced\nframe limit: 40";
const DEFAULT_DEVICE = "performance mode: On\ncooling: Active\nbattery: Unrestricted";

interface FormState {
  gameSlug: string;
  deviceId: string;
  title: string;
  description: string;
  winlatorVersion: string;
  wine: string;
  box64: string;
  driver: string;
  dxvk: string;
  vkd3d: string;
  containerResolution: string;
  confirmedFps: string;
  containerSettings: string;
  gameSettings: string;
  deviceSettings: string;
  tags: string;
}

function parseSettings(text: string): Record<string, string> {
  const entries = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const separator = line.includes("=") ? "=" : ":";
      const index = line.indexOf(separator);
      if (index === -1) return [line, "On"] as const;
      return [line.slice(0, index).trim(), line.slice(index + 1).trim()] as const;
    })
    .filter(([key]) => key.length > 0);
  return Object.fromEntries(entries);
}

function formatSettings(value: Record<string, string> | undefined): string {
  if (!value) return "";
  return Object.entries(value)
    .map(([key, item]) => `${key}: ${item}`)
    .join("\n");
}

export function PresetPublishForm() {
  const router = useRouter();
  const { user, addPreset, pushToast } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const firstDevice = devices[0];
  const [form, setForm] = useState<FormState>({
    gameSlug: games[0].slug,
    deviceId: firstDevice.id,
    title: "",
    description: "",
    winlatorVersion: "7.1",
    wine: "Wine 9.0",
    box64: "Box64 0.3.2",
    driver: "Turnip 25.0",
    dxvk: "DXVK 2.4.1",
    vkd3d: "VKD3D 3.1",
    containerResolution: "1280x720",
    confirmedFps: "",
    containerSettings: DEFAULT_CONTAINER,
    gameSettings: DEFAULT_GAME,
    deviceSettings: DEFAULT_DEVICE,
    tags: "",
  });
  const [file, setFile] = useState<{ name: string; size: number; data: string } | null>(null);

  const selectedGame = useMemo(
    () => games.find((game) => game.slug === form.gameSlug) ?? games[0],
    [form.gameSlug],
  );
  const selectedDevice = useMemo(
    () => devices.find((device) => device.id === form.deviceId) ?? firstDevice,
    [form.deviceId, firstDevice],
  );

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function applyImportedPreset(data: Partial<Preset>) {
    setForm((current) => ({
      ...current,
      gameSlug: data.gameSlug ?? current.gameSlug,
      title: data.title ?? current.title,
      description: data.description ?? current.description,
      winlatorVersion: data.winlatorVersion ?? current.winlatorVersion,
      wine: data.wine ?? current.wine,
      box64: data.box64 ?? current.box64,
      driver: data.driver ?? current.driver,
      dxvk: data.dxvk ?? current.dxvk,
      vkd3d: data.vkd3d ?? current.vkd3d,
      containerResolution: data.containerResolution ?? current.containerResolution,
      confirmedFps:
        typeof data.confirmedFps === "number" ? String(data.confirmedFps) : current.confirmedFps,
      containerSettings: formatSettings(data.containerSettings) || current.containerSettings,
      gameSettings: formatSettings(data.gameSettings) || current.gameSettings,
      deviceSettings: formatSettings(data.deviceSettings) || current.deviceSettings,
      tags: data.tags?.join(", ") ?? current.tags,
    }));
  }

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (selected.size > 2 * 1024 * 1024) {
      pushToast("Файл больше 2 МБ", "error");
      return;
    }
    try {
      const text = await selected.text();
      const parsed = JSON.parse(text) as Partial<Preset> & { preset?: Partial<Preset> };
      const data = parsed.preset ?? parsed;
      applyImportedPreset(data);
      setFile({ name: selected.name, size: selected.size, data: text });
      pushToast("Конфигурация загружена в форму");
    } catch {
      pushToast("Не удалось прочитать JSON конфигурации", "error");
    }
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!user) {
      pushToast("Войдите, чтобы опубликовать конфигурацию", "error");
      return;
    }
    if (!form.title.trim()) {
      pushToast("Укажите название конфигурации", "error");
      return;
    }
    setBusy(true);
    const now = new Date();
    const id = `local-preset-${now.getTime()}`;
    const preset: Preset = {
      id,
      gameSlug: selectedGame.slug,
      game: selectedGame.title,
      cover: selectedGame.cover,
      title: form.title.trim(),
      device: selectedDevice.name,
      soc: selectedDevice.soc,
      cpu: selectedDevice.cpu,
      gpu: selectedDevice.gpu,
      ram: selectedDevice.ram,
      winlatorVersion: form.winlatorVersion.trim() || "не указана",
      wine: form.wine.trim() || "не указан",
      box64: form.box64.trim() || "не указан",
      driver: form.driver.trim() || "не указан",
      dxvk: form.dxvk.trim() || "не указан",
      vkd3d: form.vkd3d.trim() || "не указан",
      containerResolution: form.containerResolution.trim() || "не указано",
      confirmedFps: form.confirmedFps ? Number(form.confirmedFps) : undefined,
      version: "1.0",
      author: user.name,
      downloads: 0,
      rating: 0,
      description:
        form.description.trim() ||
        `Конфигурация Winlator для ${selectedGame.title} на ${selectedDevice.name}.`,
      containerSettings: parseSettings(form.containerSettings),
      gameSettings: parseSettings(form.gameSettings),
      deviceSettings: parseSettings(form.deviceSettings),
      tags: form.tags
        .split(",")
        .map((tagItem) => tagItem.trim())
        .filter(Boolean),
      fileData: file?.data,
      fileName: file?.name,
      fileSize: file?.size,
      createdAt: now.toISOString().slice(0, 10),
      demo: false,
    };
    addPreset(preset);
    setBusy(false);
    pushToast("Конфигурация опубликована");
    router.push(`/presets/local?id=${id}`);
  }

  return (
    <form className="test-form" id="publish" onSubmit={submit}>
      <div className="form-section">
        <div className="form-section-head">
          <div>
            <span className="form-step">01</span>
            <h3>Игра и автор</h3>
            <p>Выберите Windows-игру и Android-устройство.</p>
          </div>
          <Plus size={20} color="#1BA1E4" />
        </div>
        <div className="field-grid">
          <div className="field">
            <label htmlFor="preset-game">Windows-игра</label>
            <select
              id="preset-game"
              value={form.gameSlug}
              onChange={(event) => update("gameSlug", event.target.value)}
            >
              {games.map((game) => (
                <option key={game.slug} value={game.slug}>
                  {game.title}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="preset-device">Устройство</label>
            <select
              id="preset-device"
              value={form.deviceId}
              onChange={(event) => update("deviceId", event.target.value)}
            >
              {devices.map((device) => (
                <option key={device.id} value={device.id}>
                  {device.name} · {device.soc}
                </option>
              ))}
            </select>
          </div>
          <div className="field field-full">
            <label htmlFor="preset-title">Название конфигурации</label>
            <input
              id="preset-title"
              value={form.title}
              onChange={(event) => update("title", event.target.value)}
              placeholder="Например: GTA V · 60 FPS · Snapdragon 8 Gen 3"
            />
          </div>
          <div className="field field-full">
            <label htmlFor="preset-description">Краткое описание</label>
            <textarea
              id="preset-description"
              rows={2}
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              placeholder="Что важно знать о конфигурации"
            />
          </div>
        </div>
      </div>

      <div className="form-section">
        <div className="form-section-head">
          <div>
            <span className="form-step">02</span>
            <h3>Версии Winlator и компонентов</h3>
            <p>Эти значения должны совпадать с реальным запуском.</p>
          </div>
        </div>
        <div className="field-grid field-grid-3">
          <div className="field">
            <label htmlFor="preset-winlator">Версия Winlator</label>
            <input
              id="preset-winlator"
              value={form.winlatorVersion}
              onChange={(event) => update("winlatorVersion", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="preset-wine">Wine</label>
            <input id="preset-wine" value={form.wine} onChange={(event) => update("wine", event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="preset-box64">Box64 / FEXCore</label>
            <input id="preset-box64" value={form.box64} onChange={(event) => update("box64", event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="preset-driver">Драйвер GPU</label>
            <input id="preset-driver" value={form.driver} onChange={(event) => update("driver", event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="preset-dxvk">DXVK</label>
            <input id="preset-dxvk" value={form.dxvk} onChange={(event) => update("dxvk", event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="preset-vkd3d">VKD3D</label>
            <input id="preset-vkd3d" value={form.vkd3d} onChange={(event) => update("vkd3d", event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="preset-resolution">Разрешение контейнера</label>
            <input
              id="preset-resolution"
              value={form.containerResolution}
              onChange={(event) => update("containerResolution", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="preset-fps">Подтверждённый FPS</label>
            <input
              id="preset-fps"
              type="number"
              min={1}
              max={240}
              value={form.confirmedFps}
              onChange={(event) => update("confirmedFps", event.target.value)}
              placeholder="Необязательно"
            />
          </div>
          <div className="field">
            <label htmlFor="preset-tags">Теги через запятую</label>
            <input
              id="preset-tags"
              value={form.tags}
              onChange={(event) => update("tags", event.target.value)}
              placeholder="720p, DXVK, 40 FPS"
            />
          </div>
        </div>
      </div>

      <div className="form-section">
        <div className="form-section-head">
          <div>
            <span className="form-step">03</span>
            <h3>Настройки по категориям</h3>
            <p>Каждая строка в формате «параметр: значение».</p>
          </div>
        </div>
        <div className="field-grid field-grid-3">
          <div className="field">
            <label htmlFor="preset-container">Контейнер Winlator</label>
            <textarea
              id="preset-container"
              rows={8}
              value={form.containerSettings}
              onChange={(event) => update("containerSettings", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="preset-game-settings">Графика игры</label>
            <textarea
              id="preset-game-settings"
              rows={8}
              value={form.gameSettings}
              onChange={(event) => update("gameSettings", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="preset-device-settings">Режим устройства</label>
            <textarea
              id="preset-device-settings"
              rows={8}
              value={form.deviceSettings}
              onChange={(event) => update("deviceSettings", event.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="form-section">
        <div className="form-section-head">
          <div>
            <span className="form-step">04</span>
            <h3>Файл конфигурации</h3>
            <p>Необязательно: приложите JSON, который смогут скачать другие.</p>
          </div>
          <FileJson size={20} color="#1BA1E4" />
        </div>
        <div className="upload-row">
          <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={handleFile} />
          <button type="button" className="btn glass btn-ghost btn-small" onClick={() => fileRef.current?.click()}>
            <Upload size={14} /> Загрузить JSON
          </button>
          <span className="dim">
            {file ? `${file.name} · ${(file.size / 1024).toFixed(1)} КБ` : "Файл не выбран"}
          </span>
        </div>
      </div>

      <div className="form-submit">
        <div>
          <h3>Готовы поделиться?</h3>
          <p>Конфигурация появится в локальной библиотеке этого браузера.</p>
        </div>
        <button className="btn glass btn-gold" type="submit" disabled={busy}>
          {busy ? "Публикация…" : "Опубликовать конфигурацию"}
        </button>
      </div>
    </form>
  );
}
