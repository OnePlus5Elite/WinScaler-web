import type { Metadata } from "next";
import Link from "next/link";
import { Download, SlidersHorizontal, Star } from "lucide-react";
import { PresetsExplorer } from "@/components/presets-explorer";
import { Tag } from "@/components/ui";
import { presets } from "@/lib/data";

export const metadata: Metadata = {
  title: "Пресеты",
  description:
    "Готовые настройки WinScaler для Android: FPS, чипсеты, версии и скачивание профилей.",
};

export default function PresetsPage() {
  const downloads = presets.reduce((sum, preset) => sum + preset.downloads, 0);
  const rating =
    presets.reduce((sum, preset) => sum + preset.rating, 0) / presets.length;

  return (
    <div className="container">
      <section className="page-hero">
        <span className="eyebrow">Готовые профили</span>
        <h1>Пресеты, которые не нужно угадывать</h1>
        <p>
          Настройки под конкретную игру и чипсет: разрешение, тени, FSR,
          лимит кадров и версия обвязки. Скачивай готовый профиль или делись
          своим.
        </p>
        <div className="hero-trust" style={{ marginTop: 16 }}>
          <Tag tone="gold">
            <SlidersHorizontal size={12} /> {presets.length} пресетов
          </Tag>
          <Tag tone="green">
            <Download size={12} /> {downloads.toLocaleString("ru-RU")} скачиваний
          </Tag>
          <Tag>
            <Star size={12} /> Средняя оценка {rating.toFixed(1)}
          </Tag>
        </div>
        <div className="hero-actions">
          <Link className="btn btn-gold" href="/tests#publish">
            Поделиться пресетом
          </Link>
          <Link className="btn btn-ghost" href="/compare">
            Сравнить устройства
          </Link>
        </div>
      </section>

      <PresetsExplorer />

      <section className="section">
        <div className="panel glass-card">
          <div className="panel-head">
            <div>
              <h2>Что внутри пресета</h2>
              <p className="muted">
                Каждый профиль содержит настройки графики и окружения.
              </p>
            </div>
          </div>
          <div className="grid-4">
            <div className="detail-stat">
              <b>FPS</b>
              <span>целевая частота кадров</span>
            </div>
            <div className="detail-stat">
              <b>GPU</b>
              <span>чипсет и драйвер</span>
            </div>
            <div className="detail-stat">
              <b>720p</b>
              <span>типовое разрешение</span>
            </div>
            <div className="detail-stat">
              <b>v1.x</b>
              <span>версия пресета</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
