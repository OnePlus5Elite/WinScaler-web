import type { Metadata } from "next";
import Link from "next/link";
import { Download, SlidersHorizontal, Star } from "lucide-react";
import { PresetsExplorer } from "@/components/presets-explorer";
import { PresetPublishForm } from "@/components/preset-publish-form";
import { Tag } from "@/components/ui";
import { presets } from "@/lib/data";

export const metadata: Metadata = {
  title: "Конфигурации Winlator",
  description:
    "Готовые конфигурации Winlator для Windows-игр на Android: контейнер, графика игры, режим устройства и скачивание профилей.",
};

export default function PresetsPage() {
  const downloads = presets.reduce((sum, preset) => sum + preset.downloads, 0);
  const rating =
    presets.reduce((sum, preset) => sum + preset.rating, 0) / presets.length;

  return (
    <div className="container">
      <section className="page-hero">
        <span className="eyebrow">Конфигурации Winlator</span>
        <h1>Конфигурации, которые уже проверены</h1>
        <p>
          Настройки под конкретную Windows-игру, Android-устройство и чипсет:
          версии Winlator и компонентов, разрешение контейнера, графика игры и
          режим производительности. Скачивай готовый профиль или делись своим.
        </p>
        <div className="hero-trust" style={{ marginTop: 16 }}>
          <Tag tone="gold">
            <SlidersHorizontal size={12} /> {presets.length} конфигураций
          </Tag>
          <Tag tone="green">
            <Download size={12} /> {downloads.toLocaleString("ru-RU")} скачиваний
          </Tag>
          <Tag>
            <Star size={12} /> Средняя оценка {rating.toFixed(1)}
          </Tag>
        </div>
        <div className="hero-actions">
          <Link className="btn btn-gold" href="#publish">
            Предложить конфигурацию
          </Link>
          <Link className="btn btn-ghost" href="/compare">
            Сравнить конфигурации
          </Link>
        </div>
      </section>

      <PresetsExplorer />

      <section className="section">
        <div className="panel glass-card">
          <div className="panel-head">
            <div>
              <h2>Что внутри конфигурации</h2>
              <p className="muted">
                Настройки разделены по категориям, чтобы не смешивать параметры
                контейнера, игры и устройства.
              </p>
            </div>
          </div>
          <div className="grid-4">
            <div className="detail-stat">
              <b>Контейнер</b>
              <span>Winlator, Wine, Box64, DXVK, VKD3D</span>
            </div>
            <div className="detail-stat">
              <b>Игра</b>
              <span>графика, FSR и лимит кадров</span>
            </div>
            <div className="detail-stat">
              <b>Устройство</b>
              <span>режим производительности и охлаждение</span>
            </div>
            <div className="detail-stat">
              <b>FPS</b>
              <span>только подтверждённые значения</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="publish-preset">
        <div className="section-head">
          <div>
            <span className="eyebrow">Поделиться опытом</span>
            <h2>Опубликовать конфигурацию Winlator</h2>
            <p>
              Укажите реальные версии компонентов и отдельные настройки для
              контейнера, игры и устройства.
            </p>
          </div>
        </div>
        <PresetPublishForm />
      </section>
    </div>
  );
}
