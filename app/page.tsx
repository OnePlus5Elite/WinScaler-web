import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { Reveal } from "@/components/reveal";
import { Ring, SectionHeading, StatCard, StatusPill, Tag, TestCard } from "@/components/ui";
import { asset } from "@/lib/asset";
import { communityStats, findGame, tests } from "@/lib/data";
import { formatDuration, optionalNumber } from "@/lib/utils";

export default function HomePage() {
  const heroTest = tests[0];
  const heroGame = findGame(heroTest.gameSlug);

  return (
    <>
      <section className="home-hero">
        <div className="container">
          <div className="hero-grid">
            <Reveal className="hero-copy">
              <span className="eyebrow">WinScaler · Windows · Android</span>
              <h1>
                Реальные тесты
                <span>Windows-игр</span>
                в WinScaler
              </h1>
              <p className="hero-lead">
                Только настоящие замеры: средний FPS, 1% low, температура,
                версии компонентов и условия запуска. Без демо-записей и
                выдуманных результатов.
              </p>
              <div className="hero-actions">
                <Link className="btn glass btn-gold" href="/tests">
                  Все отчёты <ArrowRight size={16} />
                </Link>
                <Link className="btn glass btn-ghost" href="/tests#connect">
                  <Zap size={16} /> Как публикуется
                </Link>
              </div>
              <div className="hero-trust">
                <span>
                  <i /> Только WinScaler
                </span>
                <span>
                  <ShieldCheck size={13} /> Условия теста рядом с FPS
                </span>
                <span>
                  <CheckCircle2 size={13} /> Steam-обложки
                </span>
              </div>
            </Reveal>

            <Reveal delay={0.12} className="hero-showcase glass-card glass">
              <div className="hero-showcase-main">
                <img
                  src={asset(heroTest.cover)}
                  alt={`${heroTest.game} в WinScaler`}
                />
                <div className="hero-showcase-scrim" />
                <div className="hero-showcase-top">
                  <StatusPill status={heroGame?.status ?? "playable"} compact />
                  <Tag tone="green">Проверенный отчёт WinScaler</Tag>
                </div>
                <div className="hero-showcase-info">
                  <h3>{heroTest.game}</h3>
                  <p>
                    {heroTest.device} · WinScaler {heroTest.winlatorVersion} ·{" "}
                    {heroTest.driver}
                  </p>
                  <div className="hero-mini-stats">
                    <span>
                      <b>{heroTest.fpsAvg}</b> средний FPS
                    </span>
                    <span>
                      <b>{heroTest.fpsLow1}</b> 1% low
                    </span>
                    <span>
                      <b>{optionalNumber(heroTest.temp, "°")}</b> температура
                    </span>
                  </div>
                </div>
              </div>
              <div className="floating-score">
                <Ring
                  value={heroGame?.score ?? 63}
                  size={78}
                  stroke={6}
                  color="#1BA1E4"
                  suffix="%"
                  label="рейтинг"
                />
              </div>
              <div className="hero-note">
                <Sparkles size={15} color="#1BA1E4" />
                <span>
                  <b>{formatDuration(heroTest.duration)}</b> реального замера.
                  Условия контейнера и драйвера указаны рядом с результатом.
                </span>
              </div>
            </Reveal>
          </div>

          <div className="home-stats">
            {communityStats.map((stat) => (
              <StatCard
                key={stat.label}
                value={stat.value}
                label={stat.label}
                hint={stat.hint}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Отчёты"
            title="Все замеры WinScaler"
            description="Два реальных запуска с полными условиями: устройство, версия WinScaler, драйвер, разрешение контейнера и стабильность кадра."
          />
          <div className="grid-2">
            {tests.map((test) => (
              <TestCard key={test.id} test={test} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-2">
            <div className="panel glass-card glass">
              <div className="panel-head">
                <div>
                  <h2>Что внутри отчёта</h2>
                  <p className="muted">Данные, по которым можно повторить запуск</p>
                </div>
                <FlaskConical size={20} color="#1BA1E4" />
              </div>
              <div className="steps">
                <div className="step">
                  <span>01</span>
                  <div>
                    <h4>Производительность</h4>
                    <p>Средний FPS, 1% low, минимум и максимум кадров.</p>
                  </div>
                </div>
                <div className="step">
                  <span>02</span>
                  <div>
                    <h4>Условия запуска</h4>
                    <p>WinScaler, Proton/Wine, драйвер Turnip и разрешение.</p>
                  </div>
                </div>
                <div className="step">
                  <span>03</span>
                  <div>
                    <h4>Устройство</h4>
                    <p>SoC, GPU, RAM, Android и температура во время теста.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="panel glass-card glass">
              <div className="panel-head">
                <div>
                  <h2>Честность данных</h2>
                  <p className="muted">Только реальные запуски WinScaler</p>
                </div>
                <Zap size={20} color="#1BA1E4" />
              </div>
              <p className="muted">
                В каталоге нет демонстрационных отчётов. Каждый результат
                относится к конкретному запуску на OnePlus CPH2749 с указанной
                версией WinScaler и настройками контейнера.
              </p>
              <div className="hero-note" style={{ marginTop: 16 }}>
                <CheckCircle2 size={15} color="#52d68a" />
                <span>
                  Отчёты добавляет WinScaler или другой подключённый эмулятор —
                  автоматически после теста. Ручной формы на сайте нет.
                </span>
              </div>
              <Link
                className="btn glass btn-soft btn-full"
                href="/tests#connect"
                style={{ marginTop: 14 }}
              >
                <Zap size={15} /> Как публикуется
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
