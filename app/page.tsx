import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Gauge,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { Reveal } from "@/components/reveal";
import {
  GameCard,
  PresetCard,
  ProgressBar,
  Ring,
  SectionHeading,
  StatCard,
  StatusPill,
  Tag,
  TestCard,
  TextLink,
} from "@/components/ui";
import { asset } from "@/lib/asset";
import {
  communityStats,
  contributors,
  featuredGames,
  findGame,
  games,
  latestTests,
  resultsForGame,
  tests,
  topPresets,
} from "@/lib/data";
import { STATUS_META, initials, optionalNumber } from "@/lib/utils";

export default function HomePage() {
  const heroGame = findGame("roadtovostok");
  const heroTest = tests[0];
  const topDevices = resultsForGame("gtav").slice(0, 4);
  const statuses = ["playable", "ingame", "problems", "menu", "broken", "unknown"] as const;

  return (
    <>
      <section className="home-hero">
        <div className="container">
          <div className="hero-grid">
            <Reveal className="hero-copy">
              <span className="eyebrow">Winlator · Windows · Android</span>
              <h1>
                Windows-игры
                <span>на Android</span>
                через Winlator
              </h1>
              <p className="hero-lead">
                Проверяй совместимость Windows-игр, изучай отчёты о запуске,
                подбирай конфигурации Winlator и сравнивай устройства — всё в
                одном месте.
              </p>
              <div className="hero-actions">
                <Link className="btn btn-gold" href="/games">
                  Каталог Windows-игр <ArrowRight size={16} />
                </Link>
                <Link className="btn btn-ghost" href="/compatibility">
                  <Gauge size={16} /> Проверить совместимость
                </Link>
              </div>
              <div className="hero-trust">
                <span>
                  <i /> Отчёты Winlator
                </span>
                <span>
                  <ShieldCheck size={13} /> Условия теста рядом с FPS
                </span>
                <span>
                  <Users size={13} /> Сообщество энтузиастов
                </span>
              </div>
            </Reveal>

            <Reveal delay={0.12} className="hero-showcase glass-card">
              <div className="hero-showcase-main">
                <img src={asset(heroTest.cover)} alt="Road to Vostok на Android через Winlator" />
                <div className="hero-showcase-scrim" />
                <div className="hero-showcase-top">
                  <StatusPill status={heroGame?.status ?? "playable"} compact />
                  <Tag tone="green">{heroTest.demo ? "Демо-отчёт" : "Проверенный отчёт"}</Tag>
                </div>
                <div className="hero-showcase-info">
                  <h3>Road to Vostok</h3>
                  <p>
                    {heroTest.device} · Winlator {heroTest.winlatorVersion} ·{" "}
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
                  value={heroGame?.score ?? 86}
                  size={78}
                  stroke={6}
                  color="#e7b96a"
                  suffix="%"
                  label="рейтинг"
                />
              </div>
              <div className="hero-note">
                <Sparkles size={15} color="#e7b96a" />
                <span>
                  <b>3 минуты</b> проверенного замера. Условия контейнера и
                  драйвера указаны рядом с результатом.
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
            eyebrow="Каталог"
            title="Windows-игры, которые уже запускали"
            description="От стабильных 60 FPS до запуска только в меню. Каждый статус относится к запуску конкретной Windows-игры через Winlator."
            action={<TextLink href="/games">Все игры</TextLink>}
          />
          <div className="grid-3">
            {featuredGames.map((game) => (
              <GameCard key={game.slug} game={game} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Совместимость"
            title="Сначала устройство, потом конфигурация"
            description="Смотри средний FPS, 1% low, температуру и версию Winlator на конкретном чипсете. Или проверь всю библиотеку Windows-игр."
            action={<TextLink href="/compatibility">Открыть матрицу</TextLink>}
          />
          <div className="grid-2">
            <div className="panel glass-card">
              <div className="panel-head">
                <div>
                  <h2>GTA V на топ-устройствах</h2>
                  <p className="muted">Демо-матрица запуска через Winlator</p>
                </div>
                <Tag tone="gold">720p · DXVK</Tag>
              </div>
              <div className="table-shell">
                <table className="device-table">
                  <thead>
                    <tr>
                      <th>Устройство</th>
                      <th>Winlator</th>
                      <th>Средний</th>
                      <th>1% low</th>
                      <th>Статус</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topDevices.map((row) => (
                      <tr key={row.id}>
                        <td>
                          <span className="device-name">{row.device}</span>
                          <br />
                          <span className="dim">{row.driver}</span>
                        </td>
                        <td>{row.winlatorVersion}</td>
                        <td className="fps-cell">{row.avgFps}</td>
                        <td>{row.low1}</td>
                        <td>
                          <StatusPill status={row.status} compact />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="panel glass-card">
              <div className="panel-head">
                <div>
                  <h2>Статусы библиотеки</h2>
                  <p className="muted">Что происходит с Windows-играми в Winlator</p>
                </div>
                <Cpu size={20} color="#e7b96a" />
              </div>
              <div className="status-breakdown">
                {statuses.map((status) => {
                  const count = games.filter((game) => game.status === status).length;
                  const percent = Math.round((count / games.length) * 100);
                  return (
                    <div className="status-breakdown-row" key={status}>
                      <div className="status-breakdown-head">
                        <StatusPill status={status} compact />
                        <span>
                          {count} игр · {percent}%
                        </span>
                      </div>
                      <ProgressBar
                        value={percent}
                        color={STATUS_META[status].color}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="hero-note" style={{ marginTop: 16 }}>
                <CheckCircle2 size={15} color="#52d68a" />
                <span>
                  Нет игры в списке? Отправь отчёт с версией Winlator и
                  конфигурацией контейнера.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Свежие замеры"
            title="Отчёты с понятными условиями"
            description="Проверенный отчёт Winlator и демонстрационные записи для витрины платформы. Версия эмулятора и драйвер всегда рядом."
            action={<TextLink href="/tests">Все тесты</TextLink>}
          />
          <div className="grid-4">
            {latestTests.map((test) => (
              <TestCard key={test.id} test={test} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Конфигурации Winlator"
            title="Контейнер, графика игры и режим устройства"
            description="Готовые профили под конкретную Windows-игру, чипсет и целевой FPS. Настройки разделены по категориям, чтобы ничего не перепутать."
            action={<TextLink href="/presets">Все конфигурации</TextLink>}
          />
          <div className="grid-4">
            {topPresets.map((preset) => (
              <PresetCard key={preset.id} preset={preset} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Сообщество"
            title="Люди, которые запускают Windows на Android"
            description="Публикуй тесты, собирай репутацию и помогай другим настроить Winlator на своём устройстве."
            action={<TextLink href="/community">В сообщество</TextLink>}
          />
          <div className="grid-2">
            <div className="panel glass-card">
              <div className="panel-head">
                <div>
                  <h2>Топ участников</h2>
                  <p className="muted">По репутации и вкладу в отчёты</p>
                </div>
                <Users size={20} color="#e7b96a" />
              </div>
              <div className="contributors">
                {contributors.slice(0, 4).map((person) => (
                  <div className="contributor" key={person.name}>
                    <span
                      className="avatar"
                      style={{ background: `${person.color}22`, color: person.color }}
                    >
                      {initials(person.name)}
                    </span>
                    <div>
                      <h4>{person.name}</h4>
                      <p>{person.role}</p>
                    </div>
                    <b>{person.reputation.toLocaleString("ru-RU")}</b>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel glass-card">
              <div className="panel-head">
                <div>
                  <h2>Как это работает</h2>
                  <p className="muted">Три шага до полезного отчёта</p>
                </div>
                <Zap size={20} color="#e7b96a" />
              </div>
              <div className="steps">
                <div className="step">
                  <span>01</span>
                  <div>
                    <h4>Запусти Windows-игру</h4>
                    <p>Через Winlator на своём Android-устройстве.</p>
                  </div>
                </div>
                <div className="step">
                  <span>02</span>
                  <div>
                    <h4>Сними метрики</h4>
                    <p>FPS, 1% low, температуру, версию Winlator и драйвер.</p>
                  </div>
                </div>
                <div className="step">
                  <span>03</span>
                  <div>
                    <h4>Опубликуй отчёт</h4>
                    <p>Помоги сообществу и получи репутацию.</p>
                  </div>
                </div>
              </div>
              <Link className="btn btn-soft btn-full" href="/tests#publish" style={{ marginTop: 14 }}>
                <FlaskConical size={15} /> Опубликовать тест
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="home-cta glass-card">
            <div>
              <span className="eyebrow">Открытые данные</span>
              <h2>Проверь свою сборку перед запуском</h2>
              <p>
                Выбери Windows-игру и устройство, чтобы увидеть ожидаемый FPS,
                узкие места и подходящую конфигурацию Winlator. Или сравни две
                системы напрямую.
              </p>
            </div>
            <div className="home-cta-actions">
              <Link className="btn btn-gold" href="/compare">
                Сравнить конфигурации <ArrowRight size={16} />
              </Link>
              <Link className="btn btn-ghost" href="/presets">
                Открыть конфигурации
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
