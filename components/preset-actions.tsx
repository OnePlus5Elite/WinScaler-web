"use client";

import { Download, Heart, Share2 } from "lucide-react";
import { useApp } from "@/components/providers";
import type { Preset } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PresetActions({ preset }: { preset: Preset }) {
  const { mounted, isFavorite, toggleFavorite, pushToast } = useApp();
  const key = `preset:${preset.id}`;
  const favorite = mounted && isFavorite(key);

  function download() {
    const payload = preset.fileData
      ? preset.fileData
      : JSON.stringify(
          {
            ...preset,
            source: "Winlator Community",
          },
          null,
          2,
        );
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = preset.fileName ?? `${preset.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
    pushToast("Конфигурация скачана в формате JSON");
  }

  return (
    <div className="hero-actions" style={{ margin: "16px 0 0" }}>
      <button type="button" className="btn glass btn-gold btn-small" onClick={download}>
        <Download size={14} /> Скачать конфигурацию
      </button>
      <button
        type="button"
        className={cn("btn glass btn-ghost btn-small", favorite && "btn-soft")}
        onClick={() => {
          const active = toggleFavorite(key);
          pushToast(
            active ? "Конфигурация добавлена в избранное" : "Конфигурация убрана из избранного",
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
            pushToast("Ссылка на конфигурацию скопирована");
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
