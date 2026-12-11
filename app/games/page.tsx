import type { Metadata } from "next";
import { Gamepad2 } from "lucide-react";
import { GamesExplorer } from "@/components/games-explorer";
import { Tag } from "@/components/ui";
import { games, tests } from "@/lib/data";

export const metadata: Metadata = {
  title: "Игры",
  description:
    "Каталог Windows-игр на Android: совместимость, FPS, устройства и пресеты.",
};

export default function GamesPage() {
  const playable = games.filter((game) => game.status === "playable").length;
  return (
    <div className="container">
      <section className="page-hero">
        <span className="eyebrow">Каталог библиотеки</span>
        <h1>Какие игры уже живут на Android</h1>
        <p>
          {games.length} игр, {tests.length} отчётов и понятные статусы
          совместимости. Ищи по названию, фильтруй по жанру и состоянию запуска.
        </p>
        <div className="hero-trust" style={{ marginTop: 16 }}>
          <Tag tone="gold">
            <Gamepad2 size={12} /> {games.length} игр
          </Tag>
          <Tag tone="green">{playable} полностью играбельны</Tag>
          <Tag>Демо и реальные отчёты разделены</Tag>
        </div>
      </section>

      <GamesExplorer />
    </div>
  );
}
