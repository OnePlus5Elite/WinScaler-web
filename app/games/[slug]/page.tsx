import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Cpu,
  Download,
  FlaskConical,
  Gamepad2,
  MonitorSmartphone,
  Sparkles,
  Star,
} from "lucide-react";
import { GameActions } from "@/components/game-actions";
import { GameCompatTable } from "@/components/game-compat-table";
import {
  GameCover,
  Ring,
  StatusPill,
  Tag,
} from "@/components/ui";
import { asset } from "@/lib/asset";
import {
  findGame,
  games,
  presetsForGame,
  resultsForGame,
  testsForGame,
} from "@/lib/data";
import { STATUS_META, formatDate, formatDuration, optionalNumber } from "@/lib/utils";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return games.map((game) => ({ slug: game.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const game = findGame(slug);
  if (!game) return { title: "Игра не найдена" };
  return {
    title: game.title,
    description: `${game.title} в Winlator на Android: совместимость, FPS, устройства и конфигурации. ${game.description}`,
  };
}

export default async function GamePage({ params }: Props) {
  const { slug } = await params;
  const game = findGame(slug);
  if (!game) notFound();

  const rows = resultsForGame(game.slug);
  const gameTests = testsForGame(game.slug);
  const gamePresets = presetsForGame(game.slug);
  const meta = STATUS_META[game.status];
  const best = [...rows].sort((a, b) => b.avgFps - a.avgFps)[0];

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link href="/games">
          <ArrowLeft size={12} /> Игры
        </Link>
        <span>/</span>
        <span>{game.title}</span>
      </nav>

      <section className="game-hero">
        <div className="game-hero-bg">
          <img src={asset(game.cover)} alt="" aria-hidden="true" />
        </div>
        <div className="game-hero-content">
          <GameCover className="game-hero-cover" src={game.cover} alt={game.title} priority />
          <div className="game-hero-info">
            <StatusPill status={game.status} />
            <h1>{game.title}</h1>
            <p>{game.description}</p>
            <div className="game-hero-tags">
              <Tag tone="gold">
                <Gamepad2 size={11} /> Windows · {game.genre}
              </Tag>
              <Tag>
                <CalendarDays size={11} /> {game.year}
              </Tag>
              <Tag tone="blue">{game.id}</Tag>
              <Tag tone="green">{game.reports} отчётов</Tag>
              <Tag>{game.devices} устройств</Tag>
            </div>
            <GameActions slug={game.slug} title={game.title} />
          </div>
          <div className="game-hero-score">
            <Ring
              value={game.score}
              size={104}
              stroke={8}
              color={meta.color}
              suffix="%"
            />
            <small>рейтинг совместимости</small>
            <Tag tone="green">
              <Star size={11} /> {best ? `до ${best.avgFps} FPS` : "нет данных"}
            </Tag>
          </div>
        </div>
      </section>

      <div className="detail-stats">
        <div className="detail-stat">
          <b>{game.reports}</b>
          <span>отчётов сообщества</span>
        </div>
        <div className="detail-stat">
          <b>{game.chipsets}</b>
          <span>чипсетов проверено</span>
        </div>
        <div className="detail-stat">
          <b>{game.devices}</b>
          <span>Android-устройств в базе</span>
        </div>
        <div className="detail-stat">
          <b>{best ? `${best.avgFps}` : "—"}</b>
          <span>лучший средний FPS</span>
        </div>
      </div>

      <section className="section">
        <div className="detail-layout">
          <GameCompatTable results={rows} />

          <aside className="sidebar">
            <div className="side-panel glass-card">
              <h3>Что важно знать</h3>
              <div className="settings-list">
                {game.highlights.map((item) => (
                  <div className="setting-row" key={item}>
                    <span>{item}</span>
                    <b>
                      <Sparkles size={12} color="#e7b96a" />
                    </b>
                  </div>
                ))}
              </div>
            </div>

            <div className="side-panel glass-card">
              <div className="panel-head" style={{ marginBottom: 8 }}>
                <h3 style={{ margin: 0 }}>Отчёты</h3>
                <FlaskConical size={17} color="#e7b96a" />
              </div>
              {gameTests.length ? (
                <div className="report-list">
                  {gameTests.map((test) => (
                    <div className="report-card glass-card" key={test.id}>
                      <div className="report-card-head">
                        <div>
                          <h3>{test.device}</h3>
                          <p>
                            Winlator {test.winlatorVersion} · {test.driver} ·{" "}
                            {test.containerResolution}
                          </p>
                        </div>
                        <Tag tone={test.demo ? "muted" : "green"}>
                          {test.demo ? "Демо" : "Реальный"}
                        </Tag>
                      </div>
                      <div className="report-metrics">
                        <span>
                          Средний
                          <b>{test.fpsAvg}</b>
                        </span>
                        <span>
                          1% low
                          <b>{test.fpsLow1}</b>
                        </span>
                        <span>
                          Темп.
                          <b>{optionalNumber(test.temp, "°")}</b>
                        </span>
                        <span>
                          Длит.
                          <b>{formatDuration(test.duration)}</b>
                        </span>
                      </div>
                      <Link
                        className="btn btn-ghost btn-small btn-full"
                        href={`/tests/${test.id}`}
                        style={{ marginTop: 10 }}
                      >
                        Открыть отчёт
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div>
                  <p className="muted" style={{ fontSize: 11 }}>
                    Пока нет подробных отчётов. Станьте первым автором.
                  </p>
                  <Link className="btn btn-soft btn-small btn-full" href="/tests#publish">
                    <FlaskConical size={14} /> Опубликовать тест
                  </Link>
                </div>
              )}
            </div>

            <div className="side-panel glass-card">
              <div className="panel-head" style={{ marginBottom: 8 }}>
                <h3 style={{ margin: 0 }}>Конфигурации</h3>
                <Download size={17} color="#e7b96a" />
              </div>
              {gamePresets.length ? (
                <div className="history-list">
                  {gamePresets.map((preset) => (
                    <Link className="history-item" href={`/presets/${preset.id}`} key={preset.id}>
                      <div>
                        <h4>{preset.title}</h4>
                        <p>
                          {preset.confirmedFps ? `${preset.confirmedFps} FPS` : "FPS не подтверждён"} · ★ {preset.rating.toFixed(1)}
                        </p>
                      </div>
                      <span className="tag tag-gold">v{preset.version}</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <Link className="btn btn-ghost btn-small btn-full" href="/presets">
                  Все конфигурации
                </Link>
              )}
            </div>

            <div className="download-box glass-card">
              <h3>Проверьте свою конфигурацию</h3>
              <p>
                Сравните две конфигурации Winlator и посмотрите, как отличаются
                FPS, драйверы и настройки контейнера.
              </p>
              <Link className="btn btn-gold btn-small btn-full" href="/compare">
                Открыть сравнение
              </Link>
              <div className="rating-line">
                <span>
                  <Cpu size={13} /> {game.chipsets} чипсетов
                </span>
                <span>
                  <MonitorSmartphone size={13} /> {game.devices} устройств
                </span>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="panel glass-card" style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
          <div>
            <h2 style={{ marginBottom: 4 }}>Есть свой отчёт по {game.title}?</h2>
            <p className="muted" style={{ margin: 0, fontSize: 12 }}>
              Загрузите метрики и скриншоты — отчёт появится в вашем профиле.
            </p>
          </div>
          <Link className="btn btn-gold" href="/tests#publish">
            <FlaskConical size={15} /> Добавить отчёт
          </Link>
        </div>
        <p className="dim" style={{ marginTop: 12, fontSize: 10 }}>
          Последнее обновление данных: {formatDate("2026-12-10")}. Демо-строки
          совместимости рассчитаны для витрины Winlator и не являются
          лабораторными измерениями. Проверенные отчёты отмечены отдельно.
        </p>
      </section>
    </div>
  );
}
