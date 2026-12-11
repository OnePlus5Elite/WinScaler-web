import type { Metadata } from "next";
import Link from "next/link";
import {
  FlaskConical,
  MessageSquare,
  SlidersHorizontal,
  Sparkles,
  Users,
} from "lucide-react";
import {
  SectionHeading,
  StatCard,
  Tag,
  TestCard,
} from "@/components/ui";
import {
  communityStats,
  contributors,
  latestTests,
  tests,
} from "@/lib/data";
import { formatDate, initials } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Сообщество",
  description:
    "Участники Winlator Community, свежие отчёты, конфигурации и вклад сообщества в базу Windows-игр на Android.",
};

export default function CommunityPage() {
  const comments = tests.reduce((sum, test) => sum + test.comments, 0);
  const topTests = [...tests].sort((a, b) => b.likes - a.likes).slice(0, 3);

  return (
    <div className="container">
      <section className="page-hero">
        <span className="eyebrow">Люди и данные</span>
        <h1>Сообщество, которое запускает Windows-игры на Android</h1>
        <p>
          Здесь не продают телефоны. Здесь запускают Windows-игры через Winlator,
          записывают FPS, делятся конфигурациями и помогают другим получить
          стабильный кадр.
        </p>
        <div className="hero-trust" style={{ marginTop: 16 }}>
          <Tag tone="gold">
            <Users size={12} /> {communityStats[0].value} участников
          </Tag>
          <Tag tone="green">
            <FlaskConical size={12} /> {communityStats[1].value} отчётов
          </Tag>
          <Tag>
            <MessageSquare size={12} /> {comments} комментариев
          </Tag>
        </div>
      </section>

      <div className="home-stats" style={{ marginTop: 0 }}>
        {communityStats.map((stat) => (
          <StatCard
            key={stat.label}
            value={stat.value}
            label={stat.label}
            hint={stat.hint}
          />
        ))}
      </div>

      <section className="section">
        <SectionHeading
          eyebrow="Лента"
          title="Последние действия"
          description="Новые отчёты Winlator, конфигурации и обновления совместимости."
          action={
            <Link className="text-link" href="/tests#publish">
              <Sparkles size={14} /> Внести вклад
            </Link>
          }
        />
        <div className="grid-2">
          <div className="panel glass-card">
            <div className="feed-list">
              {latestTests.map((test) => (
                <div className="feed-item" key={test.id}>
                  <span className="feed-icon">
                    <FlaskConical size={17} />
                  </span>
                  <div>
                    <h3>
                      {test.author} опубликовал отчёт {test.game}
                    </h3>
                    <p>
                      {test.device} · WinScaler {test.winlatorVersion} · {test.fpsAvg} FPS · 1% low {test.fpsLow1}
                    </p>
                  </div>
                  <span className="feed-meta">{formatDate(test.date)}</span>
                </div>
              ))}
              <div className="feed-item">
                <span className="feed-icon">
                  <SlidersHorizontal size={17} />
                </span>
                <div>
                  <h3>Nova обновила конфигурацию для GTA V</h3>
                  <p>«Город без просадок» · Winlator 10.2 · 60 FPS</p>
                </div>
                <span className="feed-meta">8 дек</span>
              </div>
              <div className="feed-item">
                <span className="feed-icon">
                  <MessageSquare size={17} />
                </span>
                <div>
                  <h3>Обсуждение Cyberpunk 2077</h3>
                  <p>FSR Balanced и лимит 40 FPS — рабочий вариант?</p>
                </div>
                <span className="feed-meta">7 дек</span>
              </div>
            </div>
          </div>

          <div className="panel glass-card">
            <div className="panel-head">
              <div>
                <h2>Топ участников</h2>
                <p className="muted">Репутация и количество отчётов</p>
              </div>
              <Users size={20} color="#5aa7ff" />
            </div>
            <div className="contributors">
              {contributors.map((person) => (
                <div className="contributor" key={person.name}>
                  <span
                    className="avatar"
                    style={{ background: `${person.color}22`, color: person.color }}
                  >
                    {initials(person.name)}
                  </span>
                  <div>
                    <h4>{person.name}</h4>
                    <p>
                      {person.role} · {person.tests} отчётов
                    </p>
                  </div>
                  <b>{person.reputation.toLocaleString("ru-RU")}</b>
                </div>
              ))}
            </div>
            <div className="hero-note" style={{ marginTop: 12 }}>
              <Sparkles size={14} color="#5aa7ff" />
              <span>
                Репутация растёт за полезные отчёты, конфигурации и ответы в
                комментариях.
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <SectionHeading
          eyebrow="Лучшее за неделю"
          title="Отчёты с наибольшим откликом"
          description="Лайки, комментарии и сохранения от других участников Winlator."
          action={<Link className="text-link" href="/tests">Все отчёты</Link>}
        />
        <div className="grid-3">
          {topTests.map((test) => (
            <TestCard key={test.id} test={test} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="home-cta glass-card">
          <div>
            <span className="eyebrow">Присоединиться</span>
            <h2>Ваш Android-телефон тоже может быть лабораторией Winlator</h2>
            <p>
              Зарегистрируйтесь, опубликуйте первый отчёт или конфигурацию и
              соберите коллекцию любимых Windows-игр.
            </p>
          </div>
          <div className="home-cta-actions">
            <Link className="btn btn-gold" href="/profile">
              Создать профиль
            </Link>
            <Link className="btn btn-ghost" href="/tests#publish">
              Опубликовать отчёт
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
