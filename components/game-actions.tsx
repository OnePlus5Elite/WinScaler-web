"use client";

import Link from "next/link";
import { FlaskConical, Heart, GitCompareArrows, Share2 } from "lucide-react";
import { useApp } from "@/components/providers";
import { cn } from "@/lib/utils";

export function GameActions({ slug, title }: { slug: string; title: string }) {
  const { mounted, isFavorite, toggleFavorite, pushToast } = useApp();
  const favorite = mounted && isFavorite(slug);

  return (
    <div className="hero-actions" style={{ margin: "16px 0 0" }}>
      <Link className="btn glass btn-gold btn-small" href="/tests#publish">
        <FlaskConical size={14} /> Добавить отчёт
      </Link>
      <Link className="btn glass btn-ghost btn-small" href="/compare">
        <GitCompareArrows size={14} /> Сравнить
      </Link>
      <button
        type="button"
        className={cn("btn glass btn-ghost btn-small", favorite && "btn-soft")}
        onClick={() => {
          const active = toggleFavorite(slug);
          pushToast(
            active ? `${title} добавлена в избранное` : `${title} убрана из избранного`,
            "info",
          );
        }}
      >
        <Heart size={14} fill={favorite ? "currentColor" : "none"} />
        {favorite ? "В избранном" : "В избранное"}
      </button>
      <button
        type="button"
        className="btn glass btn-ghost btn-small"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(window.location.href);
            pushToast("Ссылка на игру скопирована");
          } catch {
            pushToast("Не удалось скопировать ссылку", "error");
          }
        }}
      >
        <Share2 size={14} /> Поделиться
      </button>
    </div>
  );
}
