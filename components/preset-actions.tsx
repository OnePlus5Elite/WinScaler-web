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
    const payload = {
      name: preset.title,
      game: preset.game,
      device: preset.device,
      soc: preset.soc,
      gpu: preset.gpu,
      targetFps: preset.fps,
      version: preset.version,
      author: preset.author,
      settings: preset.settings,
      source: "GameBench demo preset",
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${preset.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
    pushToast("Пресет скачан в формате JSON");
  }

  return (
    <div className="hero-actions" style={{ margin: "16px 0 0" }}>
      <button type="button" className="btn btn-gold btn-small" onClick={download}>
        <Download size={14} /> Скачать пресет
      </button>
      <button
        type="button"
        className={cn("btn btn-ghost btn-small", favorite && "btn-soft")}
        onClick={() => {
          const active = toggleFavorite(key);
          pushToast(
            active ? "Пресет добавлен в избранное" : "Пресет убран из избранного",
            "info",
          );
        }}
      >
        <Heart size={14} fill={favorite ? "currentColor" : "none"} />
        {favorite ? "В избранном" : "В избранное"}
      </button>
      <button
        type="button"
        className="btn btn-ghost btn-small"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(window.location.href);
            pushToast("Ссылка на пресет скопирована");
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
