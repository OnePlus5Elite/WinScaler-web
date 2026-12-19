"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Cpu,
  Download,
  MonitorSmartphone,
  ShieldCheck,
  Star,
  UserRound,
} from "lucide-react";
import { PresetActions } from "@/components/preset-actions";
import { useApp } from "@/components/providers";
import { GameCover, Tag } from "@/components/ui";
import { presets } from "@/lib/data";
import { asset } from "@/lib/asset";
import { formatDate } from "@/lib/utils";

function SettingsBlock({ title, value }: { title: string; value: Record<string, string> }) {
  const entries = Object.entries(value);
  if (!entries.length) return null;
  return (
    <div className="settings-block">
      <h3>{title}</h3>
      <div className="settings-list">
        {entries.map(([key, item]) => (
          <div className="setting-row" key={key}>
            <span>{key}</span>
            <b>{item}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LocalPresetDetail() {
  const params = useSearchParams();
  const id = params.get("id");
  const { mounted, userPresets, presetRatings, ratePreset, pushToast } = useApp();
  const preset = [...userPresets, ...presets].find((item) => item.id === id);

  if (!mounted) {
    return (
      <div className="container">
        <div className="empty-state glass-card glass">Загрузка конфигурации…</div>
      </div>
    );
  }

  if (!preset) {
    return (
      <div className="container">
        <div className="empty-state glass-card glass">
          <h2>Конфигурация не найдена</h2>
          <p>Локальные конфигурации хранятся в этом браузере.</p>
          <Link className="btn glass btn-gold btn-small" href="/presets">
            Вернуться к библиотеке
          </Link>
        </div>
      </div>
    );
  }

  const rating = presetRatings[preset.id] ?? preset.rating;

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link href="/presets">
          <ArrowLeft size={12} /> Конфигурации
        </Link>
        <span>/</span>
        <span>{preset.title}</span>
      </nav>

      <section className="game-hero">
        <div className="game-hero-bg">
          <img src={asset(preset.cover)} alt="" aria-hidden="true" />
        </div>
        <div className="game-hero-content">
          <GameCover className="game-hero-cover" src={preset.cover} alt={preset.game} priority />
          <div className="game-hero-info">
            <span className="eyebrow">{preset.game}</span>
            <h1>{preset.title}</h1>
            <p>{preset.description}</p>
            <div className="game-hero-tags">
              <Tag tone="gold">
                <MonitorSmartphone size={11} /> {preset.device}
              </Tag>
              <Tag>
                <Cpu size={11} /> {preset.soc}
              </Tag>
              <Tag>
                <UserRound size={11} /> {preset.author}
              </Tag>
              <Tag>
                <CalendarDays size={11} /> {formatDate(preset.createdAt)}
              </Tag>
              <Tag tone="green">Winlator {preset.winlatorVersion}</Tag>
              <Tag tone="blue">Локальная</Tag>
            </div>
            <PresetActions preset={preset} />
          </div>
          <div className="game-hero-score">
            <b className="fps-score">
              {typeof preset.confirmedFps === "number" ? preset.confirmedFps : "—"}
              <small>подтверждённый FPS</small>
            </b>
            <Tag tone="green">
              <Star size={11} /> {rating.toFixed(1)}
            </Tag>
            <Tag tone="muted">{preset.downloads.toLocaleString("ru-RU")} скачиваний</Tag>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="detail-layout">
          <div className="panel glass-card glass">
            <div className="panel-head">
              <div>
                <h2>Конфигурация Winlator</h2>
                <p className="muted">
                  {preset.device} · {preset.cpu} · {preset.gpu} · {preset.ram}
                </p>
              </div>
              <Tag tone="gold">{preset.containerResolution}</Tag>
            </div>

            <div className="preset-components">
              <div><small>Winlator</small><b>{preset.winlatorVersion}</b></div>
              <div><small>Wine</small><b>{preset.wine}</b></div>
              <div><small>Box64 / FEXCore</small><b>{preset.box64}</b></div>
              <div><small>Драйвер GPU</small><b>{preset.driver}</b></div>
              <div><small>DXVK</small><b>{preset.dxvk}</b></div>
              <div><small>VKD3D</small><b>{preset.vkd3d}</b></div>
            </div>

            <div className="settings-groups">
              <SettingsBlock title="Контейнер Winlator" value={preset.containerSettings} />
              <SettingsBlock title="Графика игры" value={preset.gameSettings} />
              <SettingsBlock title="Режим устройства" value={preset.deviceSettings} />
            </div>

            <div className="rating-box">
              <div>
                <h3>Оцените конфигурацию</h3>
                <p>Оценка сохраняется только в этом браузере.</p>
              </div>
              <div className="rating-stars">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={value <= rating ? "active" : ""}
                    onClick={() => {
                      ratePreset(preset.id, value);
                      pushToast("Оценка сохранена");
                    }}
                    aria-label={`Оценка ${value} из 5`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div className="hero-note" style={{ marginTop: 16 }}>
              <ShieldCheck size={15} color="#52d68a" />
              <span>
                Локальная конфигурация. Проверьте версии Winlator, драйвера и
                компонентов на своём устройстве перед запуском.
              </span>
            </div>
          </div>

          <aside className="sidebar">
            <div className="download-box glass-card glass">
              <h3>Скачать конфигурацию</h3>
              <p>
                JSON с версиями Winlator и отдельными настройками контейнера,
                игры и устройства.
              </p>
              <PresetActions preset={preset} />
              <div className="rating-line">
                <span><Download size={13} /> {preset.downloads}</span>
                <b>★ {rating.toFixed(1)}</b>
              </div>
            </div>
            <div className="side-panel glass-card glass">
              <h3>Исходная игра</h3>
              <p className="muted" style={{ fontSize: 11 }}>
                Откройте карточку Windows-игры и посмотрите отчёты других
                устройств.
              </p>
              <Link className="btn glass btn-ghost btn-small btn-full" href={`/games/${preset.gameSlug}`}>
                Открыть игру
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
