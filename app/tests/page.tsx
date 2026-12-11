import type { Metadata } from "next";
import { FlaskConical, ShieldCheck } from "lucide-react";
import { TestPublishForm } from "@/components/test-publish-form";
import { TestsExplorer } from "@/components/tests-explorer";
import { Tag } from "@/components/ui";
import { tests } from "@/lib/data";

export const metadata: Metadata = {
  title: "Отчёты WinScaler",
  description:
    "Реальные отчёты WinScaler: FPS, 1% low, температура, версии компонентов, настройки и скриншоты Windows-игр на Android.",
};

export default function TestsPage() {
  return (
    <div className="container">
      <section className="page-hero">
        <span className="eyebrow">Отчёты WinScaler</span>
        <h1>Замеры Windows-игр в WinScaler</h1>
        <p>
          Средний FPS, 1% low, температура, версии WinScaler и компонентов,
          настройки контейнера и устройства — в одном отчёте. В каталоге только
          реальные запуски, без демонстрационных записей.
        </p>
        <div className="hero-trust" style={{ marginTop: 16 }}>
          <Tag tone="gold">
            <FlaskConical size={12} /> {tests.length} отчёта
          </Tag>
          <Tag tone="green">
            <ShieldCheck size={12} /> WinScaler
          </Tag>
          <Tag tone="blue">OnePlus CPH2749</Tag>
        </div>
      </section>

      <TestsExplorer />

      <section className="section">
        <TestPublishForm />
      </section>

      <section className="section">
        <div className="panel glass-card">
          <div className="panel-head">
            <div>
              <h2>Правила публикации</h2>
              <p className="muted">
                Честные данные важнее красивых цифр.
              </p>
            </div>
          </div>
          <div className="grid-3">
            <div className="detail-stat">
              <b>01</b>
              <span>Указывайте устройство, чипсет, версию WinScaler и компонентов.</span>
            </div>
            <div className="detail-stat">
              <b>02</b>
              <span>Прикладывайте скриншоты или видео замера, если возможно.</span>
            </div>
            <div className="detail-stat">
              <b>03</b>
              <span>Не выдавайте локальный отчёт за проверенный лабораторный тест.</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
