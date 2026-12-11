"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { EmptyState, PresetCard, SkeletonGrid } from "@/components/ui";
import { presets } from "@/lib/data";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 8;

export function PresetsExplorer() {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("downloads");
  const [tag, setTag] = useState("all");
  const [page, setPage] = useState(1);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 220);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    setPage(1);
  }, [query, sort, tag]);

  const tags = useMemo(
    () => Array.from(new Set(presets.flatMap((preset) => preset.tags))).slice(0, 10),
    [],
  );

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    const rows = presets.filter((preset) => {
      if (tag !== "all" && !preset.tags.includes(tag)) return false;
      if (!text) return true;
      return `${preset.title} ${preset.game} ${preset.device} ${preset.soc}`
        .toLowerCase()
        .includes(text);
    });
    return rows.sort((a, b) => {
      if (sort === "rating") return b.rating - a.rating;
      if (sort === "new") return b.createdAt.localeCompare(a.createdAt);
      return b.downloads - a.downloads;
    });
  }, [query, sort, tag]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <div className="explorer-toolbar glass-card">
        <div className="search-box">
          <Search size={17} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Игра, пресет или устройство…"
            aria-label="Поиск пресетов"
          />
        </div>
        <div className="chip-row">
          <button
            type="button"
            className={cn("chip", tag === "all" && "active")}
            onClick={() => setTag("all")}
          >
            Все
          </button>
          {tags.slice(0, 5).map((item) => (
            <button
              type="button"
              key={item}
              className={cn("chip", tag === item && "active")}
              onClick={() => setTag(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <select
          className="select"
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          aria-label="Сортировка пресетов"
        >
          <option value="downloads">По скачиваниям</option>
          <option value="rating">По рейтингу</option>
          <option value="new">Сначала новые</option>
        </select>
      </div>

      <div className="results-meta">
        <span>
          <SlidersHorizontal size={13} /> Пресетов: {filtered.length}
        </span>
        {query || tag !== "all" ? (
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setQuery("");
              setTag("all");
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
        <div className="grid-4">
          {visible.map((preset) => (
            <PresetCard key={preset.id} preset={preset} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Пресеты не найдены"
          text="Попробуйте другой запрос или тег. Свои профили можно добавить после входа в профиль."
          action={
            <button
              type="button"
              className="btn btn-soft btn-small"
              onClick={() => {
                setQuery("");
                setTag("all");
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
