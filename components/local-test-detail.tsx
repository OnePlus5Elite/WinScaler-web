"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { TestDetail } from "@/components/test-detail";
import { useApp } from "@/components/providers";
import { findTest, tests } from "@/lib/data";

export function LocalTestDetail() {
  const params = useSearchParams();
  const id = params.get("id");
  const { mounted, userTests } = useApp();
  const test = [...userTests, ...tests].find((item) => item.id === id) ?? (id ? findTest(id) : undefined);

  if (!mounted) {
    return (
      <div className="container">
        <div className="empty-state glass-card">Загрузка отчёта…</div>
      </div>
    );
  }

  if (!test) {
    return (
      <div className="container">
        <div className="empty-state glass-card">
          <h2>Отчёт не найден</h2>
          <p>Локальные отчёты хранятся в этом браузере.</p>
          <Link className="btn btn-gold btn-small" href="/tests">
            Вернуться к отчётам
          </Link>
        </div>
      </div>
    );
  }

  return <TestDetail test={test} />;
}
