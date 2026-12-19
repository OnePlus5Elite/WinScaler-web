import type { Metadata } from "next";
import { FlaskConical, ShieldCheck, Zap } from "lucide-react";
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

      <section className="section" id="connect">
        <div className="panel glass-card">
          <div className="panel-head">
            <div>
              <span className="eyebrow">Автопубликация</span>
              <h2>Публикация только из эмулятора</h2>
              <p className="muted">
                Ручная форма отключена. WinScaler отправляет отчёт в Cloudflare
                Worker, тот коммитит его в репозиторий, а GitHub Pages
                пересобирает каталог автоматически.
              </p>
            </div>
            <Zap size={20} color="#1BA1E4" />
          </div>
          <div className="grid-3">
            <div className="detail-stat">
              <b>01</b>
              <span>Завершите тест в WinScaler — приложение само отправит FPS, температуры, версии, настройки и ID аккаунта.</span>
            </div>
            <div className="detail-stat">
              <b>02</b>
              <span>Cloudflare Worker проверит отчёт и скриншоты, затем добавит их в репозиторий сайта.</span>
            </div>
            <div className="detail-stat">
              <b>03</b>
              <span>GitHub Pages пересоберёт каталог — отчёт появится без ручного ввода.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="panel glass-card">
          <div className="panel-head">
            <div>
              <h2>Правила данных</h2>
              <p className="muted">
                Честные данные важнее красивых цифр.
              </p>
            </div>
          </div>
          <div className="grid-3">
            <div className="detail-stat">
              <b>01</b>
              <span>Отчёт должен быть создан подключённым эмулятором, а не введён вручную.</span>
            </div>
            <div className="detail-stat">
              <b>02</b>
              <span>Устройство, версия WinScaler и условия запуска фиксируются автоматически.</span>
            </div>
            <div className="detail-stat">
              <b>03</b>
              <span>Локальные черновики и ручные формы на сайте не публикуются.</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
