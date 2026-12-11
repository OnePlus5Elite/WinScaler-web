import type { Metadata } from "next";
import { Suspense } from "react";
import { LocalTestDetail } from "@/components/local-test-detail";

export const metadata: Metadata = {
  title: "Локальный отчёт",
  description: "Отчёт WinScaler, сохранённый в этом браузере.",
};

export default function LocalTestPage() {
  return (
    <Suspense
      fallback={
        <div className="container">
          <div className="empty-state glass-card">Загрузка отчёта…</div>
        </div>
      }
    >
      <LocalTestDetail />
    </Suspense>
  );
}
