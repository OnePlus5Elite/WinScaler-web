import type { Metadata } from "next";
import { Gamepad2 } from "lucide-react";
import { GamesExplorer } from "@/components/games-explorer";
import { Tag } from "@/components/ui";
import { games, tests } from "@/lib/data";

export const metadata: Metadata = {
  title: "Игры",
  description:
    "Каталог Windows-игр в Winlator: совместимость, FPS, устройства и конфигурации.",
};

export default function GamesPage() {
  const playable = games.filter((game) => game.status === "playable").length;
  return (
    <div className="container">
      <section className="page-hero">
        <span className="eyebrow">Каталог Windows-игр</span>
        <h1>Какие Windows-игры уже запускают в Winlator</h1>
        <p>
          {games.length} Windows-игр, {tests.length} отчётов и понятные статусы
          совместимости. Ищи по названию, фильтруй по жанру и состоянию запуска
          через Winlator.
        </p>
        <div className="hero-trust" style={{ marginTop: 16 }}>
          <Tag tone="gold">
            <Gamepad2 size={12} /> {games.length} игр
          </Tag>
          <Tag tone="green">{playable} полностью играбельны</Tag>
          <Tag>Демо и проверенные отчёты разделены</Tag>
        </div>
      </section>

      <GamesExplorer />
    </div>
  );
}
