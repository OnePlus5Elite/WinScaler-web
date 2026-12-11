import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Cpu,
  Download,
  FlaskConical,
  ShieldCheck,
  Star,
  UserRound,
} from "lucide-react";
import { PresetActions } from "@/components/preset-actions";
import {
  GameCover,
  PresetCard,
  SectionHeading,
  Tag,
} from "@/components/ui";
import { asset } from "@/lib/asset";
import {
  findGame,
  findPreset,
  presets,
  testsForGame,
} from "@/lib/data";
import { formatDate } from "@/lib/utils";

interface Props {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return presets.map((preset) => ({ id: preset.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const preset = findPreset(id);
  if (!preset) return { title: "Пресет не найден" };
  return {
    title: `${preset.title} — ${preset.game}`,
    description: preset.description,
  };
}

export default async function PresetPage({ params }: Props) {
  const { id } = await params;
  const preset = findPreset(id);
  if (!preset) notFound();

  const game = findGame(preset.gameSlug);
  const related = presets
    .filter((item) => item.id !== preset.id && item.gameSlug === preset.gameSlug)
    .concat(presets.filter((item) => item.id !== preset.id && item.soc === preset.soc))
    .slice(0, 3);
  const gameTests = testsForGame(preset.gameSlug);

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link href="/presets">
          <ArrowLeft size={12} /> Пресеты
        </Link>
        <span>/</span>
        <span>{preset.title}</span>
      </nav>

      <section className="game-hero">
        <div className="game-hero-bg">
          <img src={asset(preset.cover)} alt="" aria-hidden="true" />
        </div>
        <div className="game-hero-content">
          <GameCover
            className="game-hero-cover"
            src={preset.cover}
            alt={preset.game}
            priority
          />
          <div className="game-hero-info">
            <span className="eyebrow">{preset.game}</span>
            <h1>{preset.title}</h1>
            <p>{preset.description}</p>
            <div className="game-hero-tags">
              <Tag tone="gold">
                <Cpu size={11} /> {preset.soc}
              </Tag>
              <Tag>
                <UserRound size={11} /> {preset.author}
              </Tag>
              <Tag>
                <CalendarDays size={11} /> {formatDate(preset.createdAt)}
              </Tag>
              <Tag tone="green">v{preset.version}</Tag>
              {preset.demo ? <Tag tone="muted">Демо-пресет</Tag> : null}
            </div>
            <PresetActions preset={preset} />
          </div>
          <div className="game-hero-score">
            <b className="fps-score">
              {preset.fps}
              <small>целевых FPS</small>
            </b>
            <Tag tone="green">
              <Star size={11} /> {preset.rating.toFixed(1)}
            </Tag>
            <Tag tone="muted">{preset.downloads.toLocaleString("ru-RU")} скачиваний</Tag>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="detail-layout">
          <div className="panel glass-card">
            <div className="panel-head">
              <div>
                <h2>Настройки пресета</h2>
                <p className="muted">
                  {preset.device} · {preset.gpu}
                </p>
              </div>
              <Tag tone="gold">v{preset.version}</Tag>
            </div>
            <div className="settings-list">
              {Object.entries(preset.settings).map(([key, value]) => (
                <div className="setting-row" key={key}>
                  <span>{key}</span>
                  <b>{value}</b>
                </div>
              ))}
            </div>
            <div className="hero-note" style={{ marginTop: 16 }}>
              <ShieldCheck size={15} color="#52d68a" />
              <span>
                Пресет демонстрационный. Проверьте настройки на своей версии
                WinScaler и драйвера.
              </span>
            </div>
          </div>

          <aside className="sidebar">
            <div className="download-box glass-card">
              <h3>Скачать профиль</h3>
              <p>
                JSON с настройками графики и окружения. Импортируйте вручную в
                WinScaler или используйте как чек-лист.
              </p>
              <PresetActions preset={preset} />
              <div className="rating-line">
                <span>
                  <Download size={13} /> {preset.downloads.toLocaleString("ru-RU")}
                </span>
                <b>★ {preset.rating.toFixed(1)}</b>
              </div>
            </div>

            <div className="side-panel glass-card">
              <div className="panel-head" style={{ marginBottom: 8 }}>
                <h3 style={{ margin: 0 }}>Игра и отчёты</h3>
                <FlaskConical size={17} color="#e7b96a" />
              </div>
              {game ? (
                <Link className="history-item" href={`/games/${game.slug}`}>
                  <div>
                    <h4>{game.title}</h4>
                    <p>{game.genre} · {game.reports} отчётов</p>
                  </div>
                  <span className="tag tag-gold">{game.score}%</span>
                </Link>
              ) : null}
              <div className="history-list" style={{ marginTop: 8 }}>
                {gameTests.length ? (
                  gameTests.slice(0, 3).map((test) => (
                    <Link className="history-item" href={`/tests/${test.id}`} key={test.id}>
                      <div>
                        <h4>{test.device}</h4>
                        <p>
                          {test.fpsAvg} FPS · 1% low {test.fpsLow1}
                        </p>
                      </div>
                      <span className="tag">{test.demo ? "Демо" : "Реальный"}</span>
                    </Link>
                  ))
                ) : (
                  <Link className="btn btn-ghost btn-small btn-full" href="/tests#publish">
                    Опубликовать отчёт
                  </Link>
                )}
              </div>
            </div>

            <div className="side-panel glass-card">
              <h3>Совместимость</h3>
              <p className="muted" style={{ fontSize: 11 }}>
                Проверьте, как игра работает на других устройствах и чипсетах.
              </p>
              <Link
                className="btn btn-ghost btn-small btn-full"
                href={`/games/${preset.gameSlug}`}
              >
                Открыть матрицу
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {related.length ? (
        <section className="section">
          <SectionHeading
            eyebrow="Похожие профили"
            title="Ещё пресеты для этой игры"
            action={<Link className="text-link" href="/presets">Все пресеты</Link>}
          />
          <div className="grid-3">
            {related.map((item) => (
              <PresetCard key={item.id} preset={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
