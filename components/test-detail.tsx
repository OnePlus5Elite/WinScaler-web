"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BarChart3,
  CalendarDays,
  Download,
  Heart,
  MessageSquare,
  Send,
  Share2,
  ShieldCheck,
  ThumbsUp,
  UserRound,
} from "lucide-react";
import { useApp } from "@/components/providers";
import { GameCover, Tag } from "@/components/ui";
import { asset } from "@/lib/asset";
import type { Test } from "@/lib/types";
import {
  cn,
  formatDate,
  formatDuration,
  temperatureTone,
} from "@/lib/utils";

export function TestDetail({ test }: { test: Test }) {
  const {
    user,
    mounted,
    isLiked,
    toggleLike,
    isFavorite,
    toggleFavorite,
    comments,
    addComment,
    pushToast,
  } = useApp();
  const [text, setText] = useState("");

  const likeKey = `test:${test.id}`;
  const favoriteKey = `test-fav:${test.id}`;
  const liked = mounted && isLiked(likeKey);
  const favorite = mounted && isFavorite(favoriteKey);
  const list = comments[likeKey] ?? [];
  const likeCount = test.likes + (liked ? 1 : 0);
  const maxFps = Math.max(test.fpsAvg, 1);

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
        <div className="test-detail-summary glass-card">
          <div className="game-hero-tags">
            <Tag tone={test.demo ? "muted" : "green"}>
              {test.demo ? "Демо-отчёт" : "Реальный тест WinScaler"}
            </Tag>
            <Tag tone="gold">{test.emulatorVersion}</Tag>
          </div>
          <h1>{test.game}</h1>
          <p>
            {test.device} · {test.soc} · {test.android}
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
                Темп.
                <b style={{ color: temperatureTone(test.temp) }}>{test.temp}°</b>
              </span>
            </div>
          </div>
          <div className="hero-actions" style={{ margin: "0" }}>
            <button
              type="button"
              className={cn("btn btn-ghost btn-small", liked && "btn-soft")}
              onClick={() => {
                const active = toggleLike(likeKey);
                pushToast(active ? "Лайк поставлен" : "Лайк убран", "info");
              }}
            >
              <ThumbsUp size={14} fill={liked ? "currentColor" : "none"} /> {likeCount}
            </button>
            <button
              type="button"
              className={cn("btn btn-ghost btn-small", favorite && "btn-soft")}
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
            <button type="button" className="btn btn-ghost btn-small" onClick={share}>
              <Share2 size={14} /> Поделиться
            </button>
            <button type="button" className="btn btn-ghost btn-small" onClick={download}>
              <Download size={14} /> JSON
            </button>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="detail-layout">
          <div>
            <div className="panel glass-card">
              <div className="panel-head">
                <div>
                  <h2>Профиль производительности</h2>
                  <p className="muted">
                    {test.resolution} · {formatDuration(test.duration)} ·{" "}
                    {formatDate(test.date)}
                  </p>
                </div>
                <BarChart3 size={20} color="#e7b96a" />
              </div>
              <div className="bar-row">
                <div className="bar-label">
                  <b>Средний FPS</b>
                  {test.resolution}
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
                      background: "linear-gradient(90deg, #2f5c86, #5aa7ff)",
                    }}
                  />
                </div>
                <span className="bar-value" style={{ color: "#5aa7ff" }}>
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
              <div className="hero-note" style={{ marginTop: 16 }}>
                <ShieldCheck size={15} color="#52d68a" />
                <span>
                  {test.demo
                    ? "Это демонстрационный отчёт для витрины. Не официальное лабораторное измерение."
                    : "Реальный отчёт WinScaler, приложены скриншоты замера."}
                </span>
              </div>
            </div>

            <div className="panel glass-card" style={{ marginTop: 14 }}>
              <div className="panel-head">
                <div>
                  <h2>Скриншоты</h2>
                  <p className="muted">{test.screenshots.length} изображений</p>
                </div>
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
          </div>

          <aside className="sidebar">
            <div className="side-panel glass-card">
              <div className="panel-head" style={{ marginBottom: 8 }}>
                <h3 style={{ margin: 0 }}>Настройки</h3>
              </div>
              <div className="settings-list">
                {Object.entries(test.settings).map(([key, value]) => (
                  <div className="setting-row" key={key}>
                    <span>{key}</span>
                    <b>{value}</b>
                  </div>
                ))}
              </div>
            </div>

            <div className="side-panel glass-card">
              <h3>Автор</h3>
              <div className="contributor">
                <span className="avatar" style={{ background: "#e7b96a22", color: "#e7b96a" }}>
                  <UserRound size={18} />
                </span>
                <div>
                  <h4>{test.author}</h4>
                  <p>
                    <CalendarDays size={10} /> {formatDate(test.date)}
                  </p>
                </div>
                <Tag tone="gold">WinScaler</Tag>
              </div>
              <Link
                className="btn btn-ghost btn-small btn-full"
                href={`/games/${test.gameSlug}`}
                style={{ marginTop: 10 }}
              >
                Все отчёты по игре
              </Link>
            </div>

            <div className="side-panel glass-card">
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
                  className="btn btn-gold btn-small"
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
