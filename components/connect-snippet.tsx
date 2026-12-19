"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Terminal, FileJson, Zap } from "lucide-react";
import { tests } from "@/lib/data";

const ENDPOINT = "https://game-test.oneplus15-8gen5.workers.dev";

type Tab = "curl" | "json" | "meta";

const sample = tests[0];

function buildPayload() {
  return {
    schema: "winscaler.perf.v1",
    account_id: "your-winscaler-id",
    game: {
      name: sample.game,
      package: "com.example.game",
    },
    device: {
      manufacturer: sample.manufacturer,
      model: sample.model,
      soc: sample.soc,
      gpu: sample.gpu,
      ram_gb: 16,
      android: sample.android,
    },
    environment: {
      winscaler_version: sample.winlatorVersion,
      wine: sample.wine,
      box64: sample.box64,
      driver: sample.driver,
      dxvk: sample.dxvk,
      vkd3d: sample.vkd3d,
      resolution: sample.containerResolution,
    },
    metrics: {
      fps_avg: sample.fpsAvg,
      fps_min: sample.fpsMin,
      fps_max: sample.fpsMax ?? sample.fpsAvg,
      fps_low1: sample.fpsLow1,
      duration_sec: sample.duration,
      temp_c: sample.temp ?? null,
    },
    notes: "Автоотчёт из WinScaler",
  };
}

export function ConnectSnippet() {
  const [tab, setTab] = useState<Tab>("curl");
  const [copied, setCopied] = useState(false);
  const [gameId, setGameId] = useState(sample.id);

  const selected = useMemo(() => tests.find((t) => t.id === gameId) ?? sample, [gameId]);

  const payload = useMemo(() => {
    const p = buildPayload();
    p.game.name = selected.game;
    p.metrics.fps_avg = selected.fpsAvg;
    p.metrics.fps_min = selected.fpsMin;
    p.metrics.fps_max = selected.fpsMax ?? selected.fpsAvg;
    p.metrics.fps_low1 = selected.fpsLow1;
    p.metrics.duration_sec = selected.duration;
    p.metrics.temp_c = selected.temp ?? null;
    p.environment.winscaler_version = selected.winlatorVersion;
    p.environment.driver = selected.driver;
    p.environment.dxvk = selected.dxvk;
    p.environment.vkd3d = selected.vkd3d;
    p.environment.resolution = selected.containerResolution;
    return p;
  }, [selected]);

  const json = JSON.stringify(payload, null, 2);
  const curl = `curl -X POST "${ENDPOINT}" \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify(payload)}'`;

  const code = tab === "curl" ? curl : tab === "json" ? json : `POST ${ENDPOINT}\nContent-Type: application/json\nSchema: winscaler.perf.v1\n\nОтвет: 200 OK -> отчёт появится на сайте после пересборки Pages.`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="connect-snippet glass-card glass">
      <div className="connect-snippet-head">
        <div>
          <span className="eyebrow">API / Автопубликация</span>
          <h2>Подключение эмулятора</h2>
          <p className="muted">WinScaler отправляет PerfReport на endpoint — отчёт сам попадает в каталог.</p>
        </div>
        <div className="connect-endpoint">
          <span className="connect-dot" />
          <span>endpoint активен</span>
        </div>
      </div>

      <div className="connect-controls">
        <label className="connect-field">
          <span>Пример отчёта</span>
          <select value={gameId} onChange={(e) => setGameId(e.target.value)} className="select">
            {tests.map((t) => (
              <option key={t.id} value={t.id}>{t.game} · {t.fpsAvg} FPS</option>
            ))}
          </select>
        </label>
        <div className="connect-tabs" role="tablist" aria-label="Формат">
          <button type="button" role="tab" aria-selected={tab === "curl"} className={tab === "curl" ? "active glass" : "glass"} onClick={() => setTab("curl")}><Terminal size={14}/>cURL</button>
          <button type="button" role="tab" aria-selected={tab === "json"} className={tab === "json" ? "active glass" : "glass"} onClick={() => setTab("json")}><FileJson size={14}/>JSON</button>
          <button type="button" role="tab" aria-selected={tab === "meta"} className={tab === "meta" ? "active glass" : "glass"} onClick={() => setTab("meta")}><Zap size={14}/>Как это работает</button>
        </div>
      </div>

      <div className="code-block">
        <div className="code-block-bar">
          <div className="code-dots"><i/><i/><i/></div>
          <span className="code-lang">{tab === "curl" ? "bash" : tab === "json" ? "json" : "http"}</span>
          <button type="button" className="code-copy glass" onClick={copy}>
            {copied ? <Check size={14}/> : <Copy size={14}/>}
            {copied ? "Скопировано" : "Копировать"}
          </button>
        </div>
        <pre><code>{code}</code></pre>
      </div>

      <div className="connect-foot">
        <span><b>POST</b> {ENDPOINT}</span>
        <span>Схема: <b>winscaler.perf.v1</b></span>
        <span>Публикация: автоматически</span>
      </div>
    </div>
  );
}
