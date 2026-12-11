import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Cpu,
  Download,
  FlaskConical,
  MonitorSmartphone,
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
  if (!preset) return { title: "Конфигурация не найдена" };
  return {
    title: `${preset.title} — ${preset.game}`,
    description: preset.description,
  };
}

function SettingsBlock({ title, value }: { title: string; value: Record<string, string> }) {
  const entries = Object.entries(value);
  if (!entries.length) return null;
  return (
    <div className="settings-block">
      <h3>{title}</h3>
      <div className="settings-list">
        {entries.map(([key, item]) => (
          <div className="setting-row" key={key}>
            <span>{key}</span>
            <b>{item}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function PresetPage({ params }: Props) {
  const { id } = await params;
  const preset = findPreset(id);
  if (!preset) notFound();

  const game = findGame(preset.gameSlug);
  const related = presets
    .filter((item) => item.id !== preset.id && item.gameSlug === preset.gameSlug)
    .concat(
      presets.filter(
        (item) =>
          item.id !== preset.id &&
          item.gameSlug !== preset.gameSlug &&
          item.tags.some((tag) => preset.tags.includes(tag)),
      ),
    )
    .slice(0, 3);
  const gameTests = testsForGame(preset.gameSlug);

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link href="/presets">
          <ArrowLeft size={12} /> Конфигурации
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
                <MonitorSmartphone size={11} /> {preset.device}
              </Tag>
              <Tag>
                <Cpu size={11} /> {preset.soc}
              </Tag>
              <Tag>
                <UserRound size={11} /> {preset.author}
              </Tag>
              <Tag>
                <CalendarDays size={11} /> {formatDate(preset.createdAt)}
              </Tag>
              <Tag tone="green">Winlator {preset.winlatorVersion}</Tag>
              <Tag tone="green">v{preset.version}</Tag>
              {preset.demo ? <Tag tone="muted">Демо-конфигурация</Tag> : null}
            </div>
            <PresetActions preset={preset} />
          </div>
          <div className="game-hero-score">
            <b className="fps-score">
              {typeof preset.confirmedFps === "number" ? preset.confirmedFps : "—"}
              <small>подтверждённый FPS</small>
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
                <h2>Конфигурация Winlator</h2>
                <p className="muted">
                  {preset.device} · {preset.cpu} · {preset.gpu} · {preset.ram}
                </p>
              </div>
              <Tag tone="gold">{preset.containerResolution}</Tag>
            </div>

            <div className="preset-components">
              <div>
                <small>Winlator</small>
                <b>{preset.winlatorVersion}</b>
              </div>
              <div>
                <small>Wine</small>
                <b>{preset.wine}</b>
              </div>
              <div>
                <small>Box64 / FEXCore</small>
                <b>{preset.box64}</b>
              </div>
              <div>
                <small>Драйвер GPU</small>
                <b>{preset.driver}</b>
              </div>
              <div>
                <small>DXVK</small>
                <b>{preset.dxvk}</b>
              </div>
              <div>
                <small>VKD3D</small>
                <b>{preset.vkd3d}</b>
              </div>
            </div>

            <div className="settings-groups">
              <SettingsBlock title="Контейнер Winlator" value={preset.containerSettings} />
              <SettingsBlock title="Графика игры" value={preset.gameSettings} />
              <SettingsBlock title="Режим устройства" value={preset.deviceSettings} />
            </div>

            <div className="hero-note" style={{ marginTop: 16 }}>
              <ShieldCheck size={15} color="#52d68a" />
              <span>
                Конфигурация демонстрационная. Проверьте версии Winlator,
                драйвера и компонентов на своём устройстве перед запуском.
              </span>
            </div>
          </div>

          <aside className="sidebar">
            <div className="download-box glass-card">
              <h3>Скачать конфигурацию</h3>
              <p>
                JSON с версиями Winlator и отдельными настройками контейнера,
                игры и устройства. Используйте как чек-лист или импортируйте
                вручную.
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
                          {test.fpsAvg} FPS · 1% low {test.fpsLow1} · Winlator{" "}
                          {test.winlatorVersion}
                        </p>
                      </div>
                      <span className="tag">{test.demo ? "Демо" : "Проверенный"}</span>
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
                Проверьте, как эта Windows-игра работает на других устройствах,
                драйверах и сборках Winlator.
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
            eyebrow="Похожие конфигурации"
            title="Ещё профили для Winlator"
            action={<Link className="text-link" href="/presets">Все конфигурации</Link>}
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
