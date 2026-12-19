"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import {
  EmptyState,
  GameCover,
  SkeletonGrid,
  StatusPill,
} from "@/components/ui";
import { games, resultsForGame } from "@/lib/data";
import type { CompatibilityStatus, Game, DeviceResult } from "@/lib/types";
import { STATUS_META, cn } from "@/lib/utils";

const PAGE_SIZE = 12;
const STATUSES: CompatibilityStatus[] = ["playable", "ingame", "problems", "menu", "broken", "unknown"];

interface Row extends DeviceResult {
  game: Game;
}

export function CompatibilityExplorer() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | CompatibilityStatus>("all");
  const [sort, setSort] = useState("score");
  const [page, setPage] = useState(1);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 220);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    setPage(1);
  }, [query, status, sort]);

  const allRows = useMemo<Row[]>(
    () =>
      games.flatMap((game) =>
        resultsForGame(game.slug).map((row) => ({ ...row, game })),
      ),
    [],
  );

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    const rows = allRows.filter((row) => {
      if (status !== "all" && row.status !== status) return false;
      if (!text) return true;
      return `${row.game.title} ${row.device} ${row.cpu} ${row.soc} ${row.gpu} ${row.winlatorVersion} ${row.driver} ${row.wine}`
        .toLowerCase()
        .includes(text);
    });
    return rows.sort((a, b) => {
      if (sort === "fps") return b.avgFps - a.avgFps;
      if (sort === "temp") return a.temp - b.temp;
      if (sort === "low") return b.low1 - a.low1;
      return b.score - a.score;
    });
  }, [allRows, query, status, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <div className="explorer-toolbar glass-card glass">
        <div className="search-box">
          <Search size={17} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Windows-игра, устройство, драйвер или чипсет…"
            aria-label="Поиск совместимости"
          />
        </div>
        <div className="chip-row">
          <button
            type="button"
            className={cn("chip", status === "all" && "active")}
            onClick={() => setStatus("all")}
          >
            Все
          </button>
          {STATUSES.map((item) => (
            <button
              type="button"
              key={item}
              className={cn("chip", status === item && "active")}
              onClick={() => setStatus(item)}
            >
              {STATUS_META[item].short}
            </button>
          ))}
        </div>
        <select
          className="select"
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          aria-label="Сортировка совместимости"
        >
          <option value="score">По рейтингу</option>
          <option value="fps">По среднему FPS</option>
          <option value="low">По 1% low</option>
          <option value="temp">По температуре</option>
        </select>
      </div>

      <div className="results-meta">
        <span>
          <SlidersHorizontal size={13} /> Конфигураций: {filtered.length}
        </span>
        {query || status !== "all" ? (
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setQuery("");
              setStatus("all");
            }}
          >
            <X size={13} /> Сбросить
          </button>
        ) : (
          <span>Страница {page} из {pages}</span>
        )}
      </div>

      {!ready ? (
        <SkeletonGrid count={6} />
      ) : visible.length ? (
        <div className="compat-grid">
          {visible.map((row) => (
            <article className="compat-card glass-card glass" key={`${row.game.slug}-${row.id}`}>
              <div className="compat-cover">
                <GameCover src={row.game.cover} alt={row.game.title} />
                <StatusPill status={row.status} compact />
              </div>
              <div className="compat-body">
                <div className="compat-head">
                  <div>
                    <Link href={`/games/${row.game.slug}`}>
                      <h3>{row.game.title}</h3>
                    </Link>
                    <p>{row.device}</p>
                  </div>
                  <span className="compat-score">{row.score}</span>
                </div>
                <div className="compat-specs">
                  <span>{row.manufacturer} {row.model}</span>
                  <span>{row.cpu}</span>
                  <span>{row.gpu}</span>
                  <span>{row.ram}</span>
                </div>
                <div className="compat-config">
                  <span>Winlator {row.winlatorVersion}</span>
                  <span>{row.wine}</span>
                  <span>{row.driver}</span>
                  <span>{row.dxvk} · {row.vkd3d}</span>
                  <span>{row.containerResolution}</span>
                  {row.presetTitle ? <span>{row.presetTitle}</span> : null}
                </div>
                <div className="test-card-metrics">
                  <span>
                    <small>Средний</small>
                    <b>{row.avgFps} FPS</b>
                  </span>
                  <span>
                    <small>1% low</small>
                    <b>{row.low1}</b>
                  </span>
                  <span>
                    <small>Темп.</small>
                    <b>{row.temp}°</b>
                  </span>
                </div>
                <div className="compat-foot">
                  <span>Winlator {row.winlatorVersion} · {row.driver}</span>
                  <Link className="text-link" href={`/games/${row.game.slug}`}>
                    Подробнее
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Совпадений нет"
          text="Смените фильтр статуса или поисковый запрос. Матрица Winlator обновляется по мере появления отчётов."
          action={
            <button
              type="button"
              className="btn glass btn-soft btn-small"
              onClick={() => {
                setQuery("");
                setStatus("all");
              }}
            >
              Сбросить фильтры
            </button>
          }
        />
      )}

      {pages > 1 ? (
        <div className="pagination">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage((value) => Math.max(1, value - 1))}
            aria-label="Предыдущая страница"
          >
            ←
          </button>
          {Array.from({ length: pages }, (_, index) => index + 1).map((item) => (
            <button
              type="button"
              key={item}
              className={cn(item === page && "active")}
              onClick={() => setPage(item)}
            >
              {item}
            </button>
          ))}
          <button
            type="button"
            disabled={page === pages}
            onClick={() => setPage((value) => Math.min(pages, value + 1))}
            aria-label="Следующая страница"
          >
            →
          </button>
        </div>
      ) : null}
    </>
  );
}
