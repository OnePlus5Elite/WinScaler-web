"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useApp } from "@/components/providers";
import { EmptyState, SkeletonGrid, TestCard } from "@/components/ui";
import { tests } from "@/lib/data";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 6;

export function TestsExplorer() {
  const { getTestReactionCounts } = useApp();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("new");
  const [page, setPage] = useState(1);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 220);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    setPage(1);
  }, [query, sort]);

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    const rows = tests.filter((test) => {
      if (!text) return true;
      return `${test.game} ${test.device} ${test.manufacturer} ${test.model} ${test.cpu} ${test.soc} ${test.gpu} ${test.winlatorVersion} ${test.driver} ${test.author}`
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
  }, [getTestReactionCounts, query, sort]);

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
            placeholder="Windows-игра, устройство, WinScaler или автор…"
            aria-label="Поиск тестов"
          />
        </div>
        <select
          className="select"
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          aria-label="Сортировка тестов"
        >
          <option value="new">Сначала новые</option>
          <option value="fps">По FPS</option>
          <option value="likes">По лайкам</option>
        </select>
      </div>

      <div className="results-meta">
        <span>
          <SlidersHorizontal size={13} /> Отчётов: {filtered.length}
        </span>
        {query ? (
          <button type="button" className="text-link" onClick={() => setQuery("")}>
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
          {visible.map((test) => (
            <TestCard key={test.id} test={test} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Отчётов не найдено"
          text="Измените поисковый запрос. Новые отчёты публикует только подключённый эмулятор."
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
