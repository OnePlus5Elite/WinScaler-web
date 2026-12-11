import type { Metadata } from "next";
import { Gauge, GitCompareArrows, Thermometer } from "lucide-react";
import { CompareClient } from "@/components/compare-client";
import { Tag } from "@/components/ui";

export const metadata: Metadata = {
  title: "Сравнение отчётов Winlator",
  description:
    "Сравните два отчёта Winlator для одной Windows-игры: FPS, 1% low, температуру, версии компонентов и условия запуска.",
};

export default function ComparePage() {
  return (
    <div className="container">
      <section className="page-hero">
        <span className="eyebrow">Сравнение отчётов</span>
        <h1>Сравните запуски в одинаковых условиях</h1>
        <p>
          Одна Windows-игра, два отчёта Winlator и явные различия в условиях.
          Смотрите средний FPS, 1% low, температуру, версии компонентов и
          драйвер — без сравнения несопоставимых запусков.
        </p>
        <div className="hero-trust" style={{ marginTop: 16 }}>
          <Tag tone="gold">
            <GitCompareArrows size={12} /> 2 отчёта
          </Tag>
          <Tag>
            <Gauge size={12} /> FPS и 1% low
          </Tag>
          <Tag>
            <Thermometer size={12} /> Условия запуска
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
                Одинаковая Windows-игра и прозрачные условия Winlator.
              </p>
            </div>
          </div>
          <div className="grid-3">
            <div className="detail-stat">
              <b>1</b>
              <span>Выберите Windows-игру и два отчёта Winlator.</span>
            </div>
            <div className="detail-stat">
              <b>2</b>
              <span>Сравните FPS, 1% low, температуру и версии компонентов.</span>
            </div>
            <div className="detail-stat">
              <b>3</b>
              <span>Проверьте предупреждения о различиях в условиях запуска.</span>
            </div>
          </div>
          <p className="dim" style={{ margin: "14px 0 0", fontSize: 10 }}>
            В сравнении участвуют отчёты Winlator. Демонстрационные записи
            отмечены в карточках, локальные отчёты видны только в этом браузере.
          </p>
        </div>
      </section>
    </div>
  );
}
