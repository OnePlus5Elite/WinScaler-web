"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { CheckCircle2, FlaskConical, ImagePlus, Upload, UserRound } from "lucide-react";
import { useApp } from "@/components/providers";
import { games } from "@/lib/data";
import type { Test } from "@/lib/types";

export function TestPublishForm() {
  const { user, addTest, pushToast } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [screenshot, setScreenshot] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    gameSlug: "gtav",
    device: "",
    soc: "",
    gpu: "",
    android: "Android 16",
    emulatorVersion: "0.8.4",
    fpsAvg: "",
    fpsLow1: "",
    fpsMin: "",
    temp: "",
    duration: "180",
    resolution: "1280×720",
    notes: "",
  });

  function update(key: keyof typeof form, value: string) {
    setSaved(false);
    setError("");
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      pushToast("Нужен файл изображения", "error");
      return;
    }
    if (file.size > 1_500_000) {
      pushToast("Скриншот должен быть меньше 1,5 МБ", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setScreenshot(String(reader.result ?? ""));
    reader.readAsDataURL(file);
    pushToast("Скриншот прикреплён", "info");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!user) {
      setError("Войдите или включите демо-профиль, чтобы сохранить отчёт.");
      return;
    }
    const game = games.find((item) => item.slug === form.gameSlug);
    if (!game) {
      setError("Выберите игру из списка.");
      return;
    }
    if (form.device.trim().length < 3) {
      setError("Укажите модель устройства.");
      return;
    }
    const fpsAvg = Number(form.fpsAvg);
    const fpsLow1 = Number(form.fpsLow1 || form.fpsAvg);
    const fpsMin = Number(form.fpsMin || form.fpsLow1 || form.fpsAvg);
    const temp = Number(form.temp);
    const duration = Number(form.duration);
    if (!Number.isFinite(fpsAvg) || fpsAvg <= 0 || fpsAvg > 240) {
      setError("Средний FPS должен быть от 1 до 240.");
      return;
    }
    if (!Number.isFinite(fpsLow1) || fpsLow1 < 0 || fpsLow1 > fpsAvg) {
      setError("1% low не может быть больше среднего FPS.");
      return;
    }
    if (!Number.isFinite(temp) || temp < 20 || temp > 120) {
      setError("Температура должна быть от 20 до 120 °C.");
      return;
    }
    if (!Number.isFinite(duration) || duration < 30) {
      setError("Длительность теста — не меньше 30 секунд.");
      return;
    }

    setBusy(true);
    const test: Test = {
      id: `local-${Date.now()}`,
      gameSlug: game.slug,
      game: game.title,
      cover: game.cover,
      device: form.device.trim(),
      soc: form.soc.trim() || "Не указан",
      gpu: form.gpu.trim() || "Не указан",
      android: form.android.trim() || "Android",
      emulator: "WinScaler",
      emulatorVersion: form.emulatorVersion.trim() || "Не указана",
      fpsAvg: Math.round(fpsAvg),
      fpsLow1: Math.round(fpsLow1),
      fpsMin: Math.round(fpsMin),
      duration: Math.round(duration),
      temp: Math.round(temp),
      resolution: form.resolution.trim() || "1280×720",
      settings: {
        "Разрешение": form.resolution.trim() || "1280×720",
        "WinScaler": form.emulatorVersion.trim() || "Не указана",
        "Android": form.android.trim() || "Android",
      },
      screenshots: [screenshot || game.cover],
      notes:
        form.notes.trim() ||
        "Локальный отчёт пользователя. Не является официальным лабораторным измерением.",
      date: new Date().toISOString().slice(0, 10),
      author: user.name,
      likes: 0,
      comments: 0,
      demo: true,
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
      temp: "",
      notes: "",
    }));
    setScreenshot("");
  }

  return (
    <div className="publish-panel glass-card" id="publish">
      <div className="panel-head">
        <div>
          <span className="eyebrow">Новый отчёт</span>
          <h2>Опубликовать тест</h2>
          <p>
            Заполните метрики замера. Отчёт сохранится локально в этом браузере
            и появится в профиле.
          </p>
        </div>
        <FlaskConical size={22} color="#e7b96a" />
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

      <form onSubmit={submit}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="test-game">Игра</label>
            <select
              id="test-game"
              className="select-full"
              value={form.gameSlug}
              onChange={(event) => update("gameSlug", event.target.value)}
            >
              {games.map((game) => (
                <option value={game.slug} key={game.slug}>
                  {game.title}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="test-device">Устройство</label>
            <input
              id="test-device"
              className="input"
              value={form.device}
              onChange={(event) => update("device", event.target.value)}
              placeholder="OnePlus 13"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="test-soc">Чипсет</label>
            <input
              id="test-soc"
              className="input"
              value={form.soc}
              onChange={(event) => update("soc", event.target.value)}
              placeholder="Snapdragon 8 Elite"
            />
          </div>
          <div className="field">
            <label htmlFor="test-gpu">GPU</label>
            <input
              id="test-gpu"
              className="input"
              value={form.gpu}
              onChange={(event) => update("gpu", event.target.value)}
              placeholder="Adreno 830"
            />
          </div>
          <div className="field">
            <label htmlFor="test-android">Android</label>
            <input
              id="test-android"
              className="input"
              value={form.android}
              onChange={(event) => update("android", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="test-version">WinScaler</label>
            <input
              id="test-version"
              className="input"
              value={form.emulatorVersion}
              onChange={(event) => update("emulatorVersion", event.target.value)}
              placeholder="0.8.4"
            />
          </div>
          <div className="field">
            <label htmlFor="test-fps">Средний FPS</label>
            <input
              id="test-fps"
              className="input"
              type="number"
              min="1"
              max="240"
              value={form.fpsAvg}
              onChange={(event) => update("fpsAvg", event.target.value)}
              placeholder="60"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="test-low1">1% low</label>
            <input
              id="test-low1"
              className="input"
              type="number"
              min="0"
              max="240"
              value={form.fpsLow1}
              onChange={(event) => update("fpsLow1", event.target.value)}
              placeholder="48"
            />
          </div>
          <div className="field">
            <label htmlFor="test-min">Минимальный FPS</label>
            <input
              id="test-min"
              className="input"
              type="number"
              min="0"
              max="240"
              value={form.fpsMin}
              onChange={(event) => update("fpsMin", event.target.value)}
              placeholder="42"
            />
          </div>
          <div className="field">
            <label htmlFor="test-temp">Температура, °C</label>
            <input
              id="test-temp"
              className="input"
              type="number"
              min="20"
              max="120"
              value={form.temp}
              onChange={(event) => update("temp", event.target.value)}
              placeholder="71"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="test-duration">Длительность, сек</label>
            <input
              id="test-duration"
              className="input"
              type="number"
              min="30"
              max="7200"
              value={form.duration}
              onChange={(event) => update("duration", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="test-resolution">Разрешение</label>
            <input
              id="test-resolution"
              className="input"
              value={form.resolution}
              onChange={(event) => update("resolution", event.target.value)}
            />
          </div>
          <div className="field field-full">
            <label htmlFor="test-notes">Комментарий</label>
            <textarea
              id="test-notes"
              className="textarea"
              value={form.notes}
              onChange={(event) => update("notes", event.target.value)}
              placeholder="Где были просадки, какие настройки использовались…"
            />
          </div>
          <div className="field field-full">
            <label>Скриншот</label>
            <input
              ref={fileRef}
              className="file-input"
              type="file"
              accept="image/*"
              onChange={(event) => handleFile(event.target.files?.[0])}
            />
            <div className="upload-row">
              <button
                type="button"
                className="btn btn-ghost btn-small"
                onClick={() => fileRef.current?.click()}
              >
                <ImagePlus size={14} /> Выбрать изображение
              </button>
              <span className="form-note">PNG/JPG до 1,5 МБ. Необязательно.</span>
            </div>
            {screenshot ? (
              <div className="upload-preview">
                <img src={screenshot} alt="Предпросмотр скриншота" />
                <button
                  type="button"
                  className="btn btn-danger btn-small"
                  onClick={() => setScreenshot("")}
                >
                  Убрать
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {error ? <p className="form-error">{error}</p> : null}
        {saved ? (
          <p className="form-success">
            <CheckCircle2 size={14} /> Отчёт сохранён. Он появился в списке ниже
            и в профиле.
          </p>
        ) : null}

        <div className="form-actions">
          <span className="form-note">
            Данные хранятся локально. Отчёт помечается как локальный и не выдаёт
            себя за официальный замер.
          </span>
          <button className="btn btn-gold" type="submit" disabled={busy}>
            <Upload size={15} /> {busy ? "Сохраняем…" : "Сохранить отчёт"}
          </button>
        </div>
      </form>
    </div>
  );
}
