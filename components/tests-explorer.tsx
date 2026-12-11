"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useApp } from "@/components/providers";
import { EmptyState, SkeletonGrid, TestCard } from "@/components/ui";
import { tests } from "@/lib/data";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 6;

type Kind = "all" | "real" | "demo" | "local";

export function TestsExplorer() {
  const { userTests } = useApp();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<Kind>("all");
  const [sort, setSort] = useState("new");
  const [page, setPage] = useState(1);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 220);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    setPage(1);
  }, [query, kind, sort, userTests.length]);

  const all = useMemo(() => {
    const local = userTests.map((test) => ({ test, local: true }));
    const base = tests.map((test) => ({ test, local: false }));
    return [...local, ...base];
  }, [userTests]);

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    const rows = all.filter(({ test, local }) => {
      if (kind === "local" && !local) return false;
      if (kind === "real" && (local || test.demo)) return false;
      if (kind === "demo" && (local || !test.demo)) return false;
      if (!text) return true;
      return `${test.game} ${test.device} ${test.manufacturer} ${test.model} ${test.cpu} ${test.soc} ${test.gpu} ${test.winlatorVersion} ${test.driver} ${test.author}`
        .toLowerCase()
        .includes(text);
    });
    return rows.sort((a, b) => {
      if (sort === "fps") return b.test.fpsAvg - a.test.fpsAvg;
      if (sort === "likes") return b.test.likes - a.test.likes;
      return b.test.date.localeCompare(a.test.date);
    });
  }, [all, query, kind, sort]);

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
            placeholder="Windows-игра, устройство, Winlator или автор…"
            aria-label="Поиск тестов"
          />
        </div>
        <div className="chip-row">
          {(
            [
              ["all", "Все"],
              ["real", "Проверенные"],
              ["demo", "Демо"],
              ["local", `Мои (${userTests.length})`],
            ] as Array<[Kind, string]>
          ).map(([value, label]) => (
            <button
              type="button"
              key={value}
              className={cn("chip", kind === value && "active")}
              onClick={() => setKind(value)}
            >
              {label}
            </button>
          ))}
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
        {query || kind !== "all" ? (
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setQuery("");
              setKind("all");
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
          {visible.map(({ test, local }) => (
            <TestCard
              key={`${local ? "local" : "seed"}-${test.id}`}
              test={test}
              local={local}
              href={local ? `/tests/local?id=${test.id}` : `/tests/${test.id}`}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Отчётов не найдено"
          text="Измените фильтр или опубликуйте свой тест. Локальные отчёты видны только в этом браузере."
          action={
            <a className="btn btn-soft btn-small" href="#publish">
              К форме публикации
            </a>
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
