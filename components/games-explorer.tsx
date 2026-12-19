"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { EmptyState, GameCard, SkeletonGrid } from "@/components/ui";
import { games } from "@/lib/data";
import { STATUS_META, cn } from "@/lib/utils";
import type { CompatibilityStatus } from "@/lib/types";

const PAGE_SIZE = 9;
const STATUSES: CompatibilityStatus[] = ["playable", "ingame", "problems", "menu", "broken", "unknown"];

export function GamesExplorer() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | CompatibilityStatus>("all");
  const [genre, setGenre] = useState("all");
  const [sort, setSort] = useState("popular");
  const [page, setPage] = useState(1);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 220);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    setPage(1);
  }, [query, status, genre, sort]);

  const genres = useMemo(
    () => Array.from(new Set(games.map((game) => game.genre))).sort(),
    [],
  );

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    const rows = games.filter((game) => {
      if (status !== "all" && game.status !== status) return false;
      if (genre !== "all" && game.genre !== genre) return false;
      if (!text) return true;
      return `${game.title} ${game.genre} ${game.id}`.toLowerCase().includes(text);
    });
    return rows.sort((a, b) => {
      if (sort === "score") return b.score - a.score;
      if (sort === "title") return a.title.localeCompare(b.title, "ru");
      return b.reports - a.reports;
    });
  }, [query, status, genre, sort]);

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
            placeholder="Название Windows-игры или жанр…"
            aria-label="Поиск игр"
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
          value={genre}
          onChange={(event) => setGenre(event.target.value)}
          aria-label="Фильтр по жанру"
        >
          <option value="all">Все жанры</option>
          {genres.map((item) => (
            <option value={item} key={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          className="select"
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          aria-label="Сортировка игр"
        >
          <option value="popular">По популярности</option>
          <option value="score">По рейтингу</option>
          <option value="title">По названию</option>
        </select>
      </div>

      <div className="results-meta">
        <span>
          <SlidersHorizontal size={13} /> Найдено: {filtered.length}
        </span>
        {query || status !== "all" || genre !== "all" ? (
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setQuery("");
              setStatus("all");
              setGenre("all");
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
        <div className="grid-3">
          {visible.map((game) => (
            <GameCard key={game.slug} game={game} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Игры не найдены"
          text="Попробуйте изменить запрос или сбросить фильтры. Новые Windows-игры появляются после отчётов сообщества."
          action={
            <button
              type="button"
              className="btn glass btn-soft btn-small"
              onClick={() => {
                setQuery("");
                setStatus("all");
                setGenre("all");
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
