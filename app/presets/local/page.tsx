import type { Metadata } from "next";
import { Suspense } from "react";
import { LocalPresetDetail } from "@/components/local-preset-detail";

export const metadata: Metadata = {
  title: "Локальная конфигурация",
  description: "Конфигурация Winlator, сохранённая в этом браузере.",
};

export default function LocalPresetPage() {
  return (
    <Suspense
      fallback={
        <div className="container">
          <div className="empty-state glass-card">Загрузка конфигурации…</div>
        </div>
      }
    >
      <LocalPresetDetail />
    </Suspense>
  );
}
