"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BarChart3,
  CalendarDays,
  Download,
  Eye,
  ExternalLink,
  Heart,
  MessageSquare,
  Send,
  Share2,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  UserRound,
} from "lucide-react";
import { useApp } from "@/components/providers";
import { GameCover, StatusPill, Tag } from "@/components/ui";
import { asset } from "@/lib/asset";
import type { Test } from "@/lib/types";
import {
  cn,
  formatDate,
  formatDuration,
  formatNumber,
  optionalNumber,
  normalizeAccountId,
  statusFromFps,
  temperatureTone,
} from "@/lib/utils";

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

export function TestDetail({ test }: { test: Test }) {
  const {
    user,
    mounted,
    recordView,
    getViewCount,
    getTestReaction,
    getTestReactionCounts,
    setTestReaction,
    isFavorite,
    toggleFavorite,
    comments,
    addComment,
    pushToast,
  } = useApp();
  const [text, setText] = useState("");

  useEffect(() => {
    if (mounted) recordView(test.id);
  }, [mounted, recordView, test.id]);

  const likeKey = `test:${test.id}`;
  const favoriteKey = `test-fav:${test.id}`;
  const reaction = mounted ? getTestReaction(test.id) : null;
  const favorite = mounted && isFavorite(favoriteKey);
  const list = comments[likeKey] ?? [];
  const localReactions = getTestReactionCounts(test.id);
  const likeCount = (test.likes ?? 0) + localReactions.likes;
  const dislikeCount = (test.dislikes ?? 0) + localReactions.dislikes;
  const viewCount = getViewCount(test.id, test.views ?? 0);
  const isLocal = test.id.startsWith("local-");
  const isMine =
    Boolean(test.accountId) &&
    normalizeAccountId(test.accountId) === normalizeAccountId(user?.emulatorId);
  const maxFps = Math.max(test.fpsMax ?? 0, test.fpsAvg, 1);

  function react(value: "like" | "dislike") {
    const result = setTestReaction(test.id, value);
    if (!result.ok) {
      pushToast(result.error ?? "Не удалось сохранить оценку", "error");
      return;
    }
    if (result.active === "like") pushToast("Лайк сохранён в профиле");
    else if (result.active === "dislike") pushToast("Дизлайк сохранён в профиле", "info");
    else pushToast("Оценка отменена", "info");
  }

  function share() {
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => pushToast("Ссылка на отчёт скопирована"))
      .catch(() => pushToast("Не удалось скопировать ссылку", "error"));
  }

  function download() {
    const blob = new Blob([JSON.stringify(test, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${test.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
    pushToast("Отчёт скачан в формате JSON");
  }

  function submitComment() {
    if (!user) {
      pushToast("Войдите, чтобы комментировать", "error");
      return;
    }
    if (addComment(likeKey, text)) setText("");
    else pushToast("Комментарий слишком короткий", "error");
  }

  return (
    <>
      <section className="test-detail-hero">
        <div className="test-detail-cover">
          <img src={asset(test.screenshots[0] ?? test.cover)} alt={test.game} />
        </div>
        <div className="test-detail-summary glass-card glass">
          <div className="game-hero-tags">
            <Tag tone={isLocal ? "blue" : "green"}>
              {isLocal ? "Локальный отчёт" : "Реальный отчёт WinScaler"}
            </Tag>
            <Tag tone="gold">WinScaler {test.winlatorVersion}</Tag>
            <StatusPill status={statusFromFps(test.fpsAvg)} compact />
          </div>
          <h1>{test.game}</h1>
          <p>
            {test.manufacturer} {test.model} · {test.soc} · {test.android}
          </p>
          <div className="fps-score-row">
            <b className="fps-score">
              {test.fpsAvg}
              <small>средний FPS</small>
            </b>
            <div className="mini-grid" style={{ flex: 1 }}>
              <span>
                1% low
                <b>{test.fpsLow1}</b>
              </span>
              <span>
                Мин.
                <b>{test.fpsMin}</b>
              </span>
              <span>
                Макс.
                <b>{optionalNumber(test.fpsMax)}</b>
              </span>
              <span>
                Темп.
                <b style={{ color: temperatureTone(test.temp) }}>
                  {optionalNumber(test.temp, "°")}
                </b>
              </span>
            </div>
          </div>
          <div className="hero-trust" style={{ margin: "0 0 12px" }}>
            <span>
              <ShieldCheck size={13} /> {test.driver} · {test.dxvk} · {test.containerResolution}
            </span>
            {test.power !== undefined ? (
              <span>{test.power} Вт</span>
            ) : null}
            <span>
              <Eye size={13} /> {formatNumber(viewCount)} просмотров
            </span>
          </div>
          <div className="hero-actions" style={{ margin: "0" }}>
            <button
              type="button"
              className={cn("btn glass btn-ghost btn-small", favorite && "btn-soft")}
              onClick={() => {
                const active = toggleFavorite(favoriteKey);
                pushToast(
                  active ? "Отчёт добавлен в избранное" : "Отчёт убран из избранного",
                  "info",
                );
              }}
            >
              <Heart size={14} fill={favorite ? "currentColor" : "none"} />
              {favorite ? "В избранном" : "В избранное"}
            </button>
            <button type="button" className="btn glass btn-ghost btn-small" onClick={share}>
              <Share2 size={14} /> Поделиться
            </button>
            <button type="button" className="btn glass btn-ghost btn-small" onClick={download}>
              <Download size={14} /> JSON
            </button>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="detail-layout">
          <div>
            <div className="panel glass-card glass">
              <div className="panel-head">
                <div>
                  <h2>Профиль производительности</h2>
                  <p className="muted">
                    {test.containerResolution} · {formatDuration(test.duration)} ·{" "}
                    {formatDate(test.date)}
                  </p>
                </div>
                <BarChart3 size={20} color="#1BA1E4" />
              </div>
              <div className="bar-row">
                <div className="bar-label">
                  <b>Средний FPS</b>
                  {test.containerResolution}
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${Math.min(100, (test.fpsAvg / maxFps) * 100)}%` }}
                  />
                </div>
                <span className="bar-value">{test.fpsAvg}</span>
              </div>
              <div className="bar-row">
                <div className="bar-label">
                  <b>1% low</b>
                  стабильность
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${Math.min(100, (test.fpsLow1 / maxFps) * 100)}%`,
                      background: "linear-gradient(90deg, #0E5F8F, #1BA1E4)",
                    }}
                  />
                </div>
                <span className="bar-value" style={{ color: "#1BA1E4" }}>
                  {test.fpsLow1}
                </span>
              </div>
              <div className="bar-row">
                <div className="bar-label">
                  <b>Минимальный</b>
                  худший кадр
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${Math.min(100, (test.fpsMin / maxFps) * 100)}%`,
                      background: "linear-gradient(90deg, #7b3333, #ff6b6b)",
                    }}
                  />
                </div>
                <span className="bar-value" style={{ color: "#ff6b6b" }}>
                  {test.fpsMin}
                </span>
              </div>
              {typeof test.fpsMax === "number" ? (
                <div className="bar-row">
                  <div className="bar-label">
                    <b>Максимальный</b>
                    лучший кадр
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{
                        width: "100%",
                        background: "linear-gradient(90deg, #1f7a4a, #52d68a)",
                      }}
                    />
                  </div>
                  <span className="bar-value" style={{ color: "#52d68a" }}>
                    {test.fpsMax}
                  </span>
                </div>
              ) : null}
              <div className="hero-note" style={{ marginTop: 16 }}>
                <ShieldCheck size={15} color="#52d68a" />
                <span>
                  {isLocal
                    ? "Локальный отчёт пользователя. Условия запуска указаны в карточке, но замер не проходил модерацию."
                    : "Реальный запуск WinScaler с указанными версиями компонентов и условиями запуска."}
                </span>
              </div>
            </div>

            <div className="panel glass-card glass" style={{ marginTop: 14 }}>
              <div className="panel-head">
                <div>
                  <h2>Скриншоты и видео</h2>
                  <p className="muted">{test.screenshots.length} изображений</p>
                </div>
                {test.video ? (
                  <a className="text-link" href={test.video} target="_blank" rel="noreferrer">
                    Видео <ExternalLink size={12} />
                  </a>
                ) : null}
              </div>
              <div className="report-shots">
                {test.screenshots.map((shot, index) => (
                  <a
                    href={asset(shot)}
                    target="_blank"
                    rel="noreferrer"
                    key={`${shot}-${index}`}
                  >
                    <img src={asset(shot)} alt={`Скриншот ${test.game} ${index + 1}`} />
                  </a>
                ))}
              </div>
              <p className="muted" style={{ margin: "12px 0 0", fontSize: 12 }}>
                {test.notes}
              </p>
            </div>

            <div className="panel glass-card glass reaction-panel" style={{ marginTop: 14 }}>
              <div className="reaction-head">
                <div>
                  <h2>Оцените отчёт</h2>
                  <p className="muted">
                    Лайк или дизлайк сохраняется за вашим профилем WinScaler.
                  </p>
                </div>
                <span className="reaction-views">
                  <Eye size={14} /> {formatNumber(viewCount)} просмотров
                </span>
              </div>
              <div className="reaction-buttons">
                <button
                  type="button"
                  className={cn("reaction-btn glass reaction-like", reaction === "like" && "active")}
                  onClick={() => react("like")}
                  aria-pressed={reaction === "like"}
                >
                  <ThumbsUp size={17} fill={reaction === "like" ? "currentColor" : "none"} />
                  <span>Нравится</span>
                  <b>{formatNumber(likeCount)}</b>
                </button>
                <button
                  type="button"
                  className={cn(
                    "reaction-btn reaction-dislike",
                    reaction === "dislike" && "active",
                  )}
                  onClick={() => react("dislike")}
                  aria-pressed={reaction === "dislike"}
                >
                  <ThumbsDown
                    size={17}
                    fill={reaction === "dislike" ? "currentColor" : "none"}
                  />
                  <span>Не нравится</span>
                  <b>{formatNumber(dislikeCount)}</b>
                </button>
              </div>
              {user ? (
                <p className="reaction-account">
                  Оценка привязана к <b>{user.name}</b> · ID {user.emulatorId}
                </p>
              ) : (
                <Link className="text-link" href="/profile">
                  Войти в профиль, чтобы оценивать
                </Link>
              )}
            </div>
          </div>

          <aside className="sidebar">
            <div className="side-panel glass-card glass">
              <div className="panel-head" style={{ marginBottom: 8 }}>
                <h3 style={{ margin: 0 }}>Условия запуска</h3>
              </div>
              <div className="preset-components">
                <div><small>WinScaler</small><b>{test.winlatorVersion}</b></div>
                <div><small>Wine</small><b>{test.wine}</b></div>
                <div><small>Box64 / FEXCore</small><b>{test.box64}</b></div>
                <div><small>Драйвер GPU</small><b>{test.driver}</b></div>
                <div><small>DXVK</small><b>{test.dxvk}</b></div>
                <div><small>VKD3D</small><b>{test.vkd3d}</b></div>
              </div>
              {test.components ? (
                <p className="dim" style={{ fontSize: 10, margin: "10px 0 0" }}>
                  {test.components}
                </p>
              ) : null}
              <div className="settings-groups">
                <SettingsBlock title="Графика игры" value={test.gameSettings} />
                <SettingsBlock title="Режим устройства" value={test.deviceSettings} />
              </div>
            </div>

            <div className="side-panel glass-card glass">
              <h3>Автор</h3>
              <div className="contributor">
                <span className="avatar" style={{ background: "#1BA1E422", color: "#1BA1E4" }}>
                  <UserRound size={18} />
                </span>
                <div>
                  <h4>{test.author}</h4>
                  <p>
                    <CalendarDays size={10} /> {formatDate(test.date)}
                  </p>
                  {test.accountId ? (
                    <p className="account-binding">
                      ID аккаунта: {test.accountId}
                    </p>
                  ) : null}
                </div>
                <Tag tone={isMine ? "green" : "gold"}>
                  {isMine ? "Ваш отчёт" : isLocal ? "Локальный" : "WinScaler"}
                </Tag>
              </div>
              <Link
                className="btn glass btn-ghost btn-small btn-full"
                href="/tests"
                style={{ marginTop: 10 }}
              >
                Все отчёты
              </Link>
            </div>

            <div className="side-panel glass-card glass">
              <h3>
                <MessageSquare size={15} /> Комментарии ({list.length})
              </h3>
              <div className="comment-box">
                <input
                  className="input"
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  placeholder={user ? "Ваш комментарий…" : "Войдите, чтобы писать"}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") submitComment();
                  }}
                />
                <button
                  type="button"
                  className="btn glass btn-gold btn-small"
                  onClick={submitComment}
                  aria-label="Отправить комментарий"
                >
                  <Send size={14} />
                </button>
              </div>
              <div className="comment-list">
                {list.length ? (
                  list.map((comment) => (
                    <div className="comment" key={comment.id}>
                      <div className="comment-head">
                        <span>{comment.name}</span>
                        <small>{formatDate(comment.date)}</small>
                      </div>
                      <p>{comment.text}</p>
                    </div>
                  ))
                ) : (
                  <p className="dim" style={{ margin: 0, fontSize: 10 }}>
                    Пока тихо. Будьте первым.
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
