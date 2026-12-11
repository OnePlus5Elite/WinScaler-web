import type { Metadata } from "next";
import { Cpu, Gauge, Smartphone } from "lucide-react";
import { CompatibilityExplorer } from "@/components/compatibility-explorer";
import { StatusPill, Tag } from "@/components/ui";
import { devices, games } from "@/lib/data";
import { STATUS_META } from "@/lib/utils";
import type { CompatibilityStatus } from "@/lib/types";

export const metadata: Metadata = {
  title: "Совместимость",
  description:
    "Матрица совместимости Windows-игр в Winlator: устройства, чипсеты, версии эмулятора, FPS и статусы запуска.",
};

const LEGEND: CompatibilityStatus[] = ["playable", "ingame", "problems", "menu", "broken", "unknown"];

export default function CompatibilityPage() {
  const total = games.length * devices.length;
  return (
    <div className="container">
      <section className="page-hero">
        <span className="eyebrow">Матрица запуска</span>
        <h1>Совместимость без догадок</h1>
        <p>
          {total}+ комбинаций «Windows-игра × устройство» в ориентировочной
          матрице Winlator. Фильтруйте по статусу, ищите свой чипсет и смотрите
          средний FPS с 1% low рядом с версией эмулятора и драйвером.
        </p>
        <div className="hero-trust" style={{ marginTop: 16 }}>
          <Tag tone="blue">
            <Gauge size={12} /> {total} конфигураций
          </Tag>
          <Tag>
            <Smartphone size={12} /> {devices.length} устройств
          </Tag>
          <Tag>
            <Cpu size={12} /> {games.length} игр
          </Tag>
        </div>
      </section>

      <div className="legend-row">
        {LEGEND.map((status) => (
          <div className="legend-item glass-card" key={status}>
            <StatusPill status={status} compact />
            <span>{STATUS_META[status].label}</span>
          </div>
        ))}
      </div>

      <CompatibilityExplorer />

      <section className="section">
        <div className="panel glass-card">
          <div className="panel-head">
            <div>
              <h2>Как читать статусы</h2>
              <p className="muted">
                Статус — это не приговор, а отправная точка для настройки.
              </p>
            </div>
          </div>
          <div className="grid-4">
            {LEGEND.map((status) => (
              <div className="detail-stat" key={status}>
                <StatusPill status={status} compact />
                <b style={{ fontSize: 15, marginTop: 8 }}>
                  {STATUS_META[status].label}
                </b>
                <span>
                  {status === "playable"
                    ? "Стабильный игровой процесс"
                    : status === "ingame"
                      ? "Запускается, нужны настройки"
                      : status === "problems"
                        ? "Работает, но с просадками и оговорками"
                        : status === "menu"
                          ? "Работает меню или тренировка"
                          : status === "broken"
                            ? "Требуется патч драйвера или другая сборка"
                            : "Пока нет подтверждённых отчётов"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
