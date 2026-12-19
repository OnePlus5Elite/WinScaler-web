"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X, ArrowLeftRight, Gauge } from "lucide-react";
import { useApp } from "@/components/providers";
import { EmptyState, SkeletonGrid, TestCard } from "@/components/ui";
import { tests } from "@/lib/data";
import { cn, normalizeAccountId } from "@/lib/utils";
import type { Test } from "@/lib/types";

const PAGE_SIZE = 6;

function ComparePanel({ a, b, onClose }: { a: Test; b: Test; onClose: () => void }) {
  const rows = [
    { label: "Средний FPS", va: a.fpsAvg, vb: b.fpsAvg, better: "max" as const },
    { label: "1% low", va: a.fpsLow1, vb: b.fpsLow1, better: "max" as const },
    { label: "Мин. FPS", va: a.fpsMin, vb: b.fpsMin, better: "max" as const },
    { label: "Макс. FPS", va: a.fpsMax ?? 0, vb: b.fpsMax ?? 0, better: "max" as const },
    { label: "Температура", va: a.temp ?? 0, vb: b.temp ?? 0, better: "min" as const },
    { label: "Длительность (мин)", va: Math.round(a.duration / 60), vb: Math.round(b.duration / 60), better: "max" as const },
  ];
  return (
    <div className="compare-panel glass-card glass">
      <div className="compare-panel-head">
        <div>
          <span className="eyebrow">Сравнение</span>
          <h3>{a.game} <span className="muted">vs</span> {b.game}</h3>
          <p className="muted">{a.device} · {a.winlatorVersion} / {b.winlatorVersion}</p>
        </div>
        <button type="button" className="btn glass btn-ghost btn-small" onClick={onClose}><X size={14}/>Закрыть</button>
      </div>
      <div className="compare-bars">
        {rows.map((row) => {
          const max = Math.max(row.va, row.vb, 1);
          const aWin = row.better === "max" ? row.va >= row.vb : (row.va > 0 && row.va <= row.vb);
          const bWin = row.better === "max" ? row.vb >= row.va : (row.vb > 0 && row.vb <= row.va);
          return (
            <div className="compare-bar-row" key={row.label}>
              <div className="compare-bar-label">{row.label}</div>
              <div className="compare-bar-track">
                <div className={cn("compare-bar-fill a", aWin && "win")} style={{ width: `${(row.va / max) * 100}%` }} />
              </div>
              <div className={cn("compare-bar-num", aWin && "win")}>{row.va || "—"}</div>
              <div className={cn("compare-bar-num right", bWin && "win")}>{row.vb || "—"}</div>
              <div className="compare-bar-track right">
                <div className={cn("compare-bar-fill b", bWin && "win")} style={{ width: `${(row.vb / max) * 100}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="compare-legend">
        <span><i className="dot a"/> {a.game}</span>
        <span><i className="dot b"/> {b.game}</span>
      </div>
    </div>
  );
}

export function TestsExplorer() {
  const { getTestReactionCounts, user } = useApp();
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<"all" | "mine">("all");
  const [game, setGame] = useState("all");
  const [minFps, setMinFps] = useState(0);
  const [sort, setSort] = useState("new");
  const [page, setPage] = useState(1);
  const [ready, setReady] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 220);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => { setPage(1); }, [query, scope, sort, game, minFps]);
  useEffect(() => { if (!user) setScope("all"); }, [user]);

  const games = useMemo(() => Array.from(new Set(tests.map((t) => t.game))), []);

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    const accountId = normalizeAccountId(user?.emulatorId);
    const rows = tests.filter((test) => {
      if (scope === "mine") {
        if (!accountId || normalizeAccountId(test.accountId) !== accountId) return false;
      }
      if (game !== "all" && test.game !== game) return false;
      if (minFps > 0 && test.fpsAvg < minFps) return false;
      if (!text) return true;
      return `${test.game} ${test.device} ${test.manufacturer} ${test.model} ${test.cpu} ${test.soc} ${test.gpu} ${test.winlatorVersion} ${test.driver} ${test.author} ${test.accountId ?? ""}`
        .toLowerCase()
        .includes(text);
    });
    return rows.sort((a, b) => {
      if (sort === "fps") return b.fpsAvg - a.fpsAvg;
      if (sort === "likes") {
        const aLikes = (a.likes ?? 0) + getTestReactionCounts(a.id).likes;
        const bLikes = (b.likes ?? 0) + getTestReactionCounts(b.id).likes;
        return bLikes - aLikes;
      }
      return b.date.localeCompare(a.date);
    });
  }, [getTestReactionCounts, query, scope, sort, user, game, minFps]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const compareA = tests.find((t) => t.id === compareIds[0]);
  const compareB = tests.find((t) => t.id === compareIds[1]);

  function toggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  }

  return (
    <>
      <div className="explorer-toolbar glass-card glass">
        <div className="search-box">
          <Search size={17} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Игра, устройство, WinScaler или ID аккаунта…"
            aria-label="Поиск тестов"
          />
        </div>
        {user ? (
          <select className="select" value={scope} onChange={(event) => setScope(event.target.value as "all" | "mine")} aria-label="Отбор отчётов по аккаунту">
            <option value="all">Все отчёты</option>
            <option value="mine">Мои отчёты</option>
          </select>
        ) : null}
        <select className="select" value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Сортировка тестов">
          <option value="new">Сначала новые</option>
          <option value="fps">По FPS</option>
          <option value="likes">По лайкам</option>
        </select>
      </div>

      <div className="filter-row">
        <div className="chip-row">
          <button type="button" className={cn("chip glass", game === "all" && "active")} onClick={() => setGame("all")}>Все игры</button>
          {games.map((g) => (
            <button type="button" key={g} className={cn("chip glass", game === g && "active")} onClick={() => setGame(g)}>{g}</button>
          ))}
        </div>
        <label className="fps-filter">
          <Gauge size={14} />
          <span>Мин. FPS</span>
          <input type="range" min={0} max={120} step={5} value={minFps} onChange={(e) => setMinFps(Number(e.target.value))} />
          <b>{minFps > 0 ? `${minFps}+` : "любой"}</b>
        </label>
      </div>

      <div className="results-meta">
        <span><SlidersHorizontal size={13} /> Отчётов: {filtered.length}</span>
        <div className="results-meta-right">
          {compareIds.length > 0 ? (
            <button type="button" className="text-link" onClick={() => setCompareIds([])}>
              <ArrowLeftRight size={13} /> Сравнение: {compareIds.length}/2 (сбросить)
            </button>
          ) : <span className="dim"><ArrowLeftRight size={13} /> Нажми «Сравнить» на 2 карточках</span>}
          {query || scope === "mine" || game !== "all" || minFps > 0 ? (
            <button type="button" className="text-link" onClick={() => { setQuery(""); setScope("all"); setGame("all"); setMinFps(0); }}>
              <X size={13} /> Сбросить
            </button>
          ) : (
            <span>Страница {page} из {pages}</span>
          )}
        </div>
      </div>

      {compareA && compareB ? <ComparePanel a={compareA} b={compareB} onClose={() => setCompareIds([])} /> : null}

      {!ready ? (
        <SkeletonGrid count={6} />
      ) : visible.length ? (
        <div className="grid-3">
          {visible.map((test) => (
            <div key={test.id} className="test-card-wrap">
              <TestCard test={test} />
              <button
                type="button"
                className={cn("compare-toggle glass", compareIds.includes(test.id) && "active")}
                onClick={() => toggleCompare(test.id)}
                aria-pressed={compareIds.includes(test.id)}
              >
                <ArrowLeftRight size={13} /> {compareIds.includes(test.id) ? "В сравнении" : "Сравнить"}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title={scope === "mine" ? "Ваших отчётов пока нет" : "Отчётов не найдено"}
          text={scope === "mine" ? `Выйдите из отбора «Мои отчёты» или опубликуйте тест в WinScaler с ID ${user?.emulatorId ?? ""}.` : "Измените фильтры. Новые отчёты публикует только подключённый эмулятор."}
        />
      )}

      {pages > 1 ? (
        <div className="pagination">
          <button type="button" className="glass" disabled={page === 1} onClick={() => setPage((value) => Math.max(1, value - 1))} aria-label="Предыдущая страница">←</button>
          {Array.from({ length: pages }, (_, index) => index + 1).map((item) => (
            <button type="button" key={item} className={cn("glass", item === page && "active")} onClick={() => setPage(item)}>{item}</button>
          ))}
          <button type="button" className="glass" disabled={page === pages} onClick={() => setPage((value) => Math.min(pages, value + 1))} aria-label="Следующая страница">→</button>
        </div>
      ) : null}
    </>
  );
}
