import type { Metadata } from "next";
import { Gauge, GitCompareArrows, Thermometer } from "lucide-react";
import { CompareClient } from "@/components/compare-client";
import { Tag } from "@/components/ui";

export const metadata: Metadata = {
  title: "Сравнение",
  description:
    "Сравните два Android-устройства в одной игре: FPS, 1% low, температуру и характеристики.",
};

export default function ComparePage() {
  return (
    <div className="container">
      <section className="page-hero">
        <span className="eyebrow">Бок о бок</span>
        <h1>Сравните устройства без маркетинга</h1>
        <p>
          Одна игра, два устройства и одинаковые метрики. Смотрите средний FPS,
          1% low и температуру — и решайте, стоит ли переплачивать за чипсет.
        </p>
        <div className="hero-trust" style={{ marginTop: 16 }}>
          <Tag tone="gold">
            <GitCompareArrows size={12} /> 2 устройства
          </Tag>
          <Tag>
            <Gauge size={12} /> FPS и 1% low
          </Tag>
          <Tag>
            <Thermometer size={12} /> Температура
          </Tag>
        </div>
      </section>

      <CompareClient />

      <section className="section">
        <div className="panel glass-card">
          <div className="panel-head">
            <div>
              <h2>Как мы сравниваем</h2>
              <p className="muted">
                Одинаковая игра, разрешение и целевой лимит кадров.
              </p>
            </div>
          </div>
          <div className="grid-3">
            <div className="detail-stat">
              <b>1</b>
              <span>Выберите игру и два устройства из базы.</span>
            </div>
            <div className="detail-stat">
              <b>2</b>
              <span>Сравните средний FPS, 1% low и температуру.</span>
            </div>
            <div className="detail-stat">
              <b>3</b>
              <span>Откройте игру, чтобы увидеть полную матрицу чипсетов.</span>
            </div>
          </div>
          <p className="dim" style={{ margin: "14px 0 0", fontSize: 10 }}>
            Значения на странице — демонстрационный прогноз для витрины. Реальные
            замеры доступны в отчётах WinScaler.
          </p>
        </div>
      </section>
    </div>
  );
}
