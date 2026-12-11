import type { Metadata } from "next";
import { FlaskConical, Gauge, ShieldCheck } from "lucide-react";
import { TestPublishForm } from "@/components/test-publish-form";
import { TestsExplorer } from "@/components/tests-explorer";
import { Tag } from "@/components/ui";
import { tests } from "@/lib/data";

export const metadata: Metadata = {
  title: "Тесты",
  description:
    "Отчёты WinScaler: FPS, 1% low, температура, настройки и скриншоты игр на Android.",
};

export default function TestsPage() {
  const real = tests.filter((test) => !test.demo).length;
  return (
    <div className="container">
      <section className="page-hero">
        <span className="eyebrow">Отчёты сообщества</span>
        <h1>Замеры, которые можно сравнить</h1>
        <p>
          Средний FPS, 1% low, температура и настройки — в одном отчёте.
          Реальные тесты WinScaler отделены от демонстрационных записей.
        </p>
        <div className="hero-trust" style={{ marginTop: 16 }}>
          <Tag tone="gold">
            <FlaskConical size={12} /> {tests.length} отчётов
          </Tag>
          <Tag tone="green">
            <ShieldCheck size={12} /> {real} реальный тест
          </Tag>
          <Tag>
            <Gauge size={12} /> Демо-данные помечены
          </Tag>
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
              <span>Указывайте устройство, чипсет и версию WinScaler.</span>
            </div>
            <div className="detail-stat">
              <b>02</b>
              <span>Прикладывайте скриншот или видео замера, если возможно.</span>
            </div>
            <div className="detail-stat">
              <b>03</b>
              <span>Не выдавайте локальный отчёт за официальный лабораторный тест.</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
