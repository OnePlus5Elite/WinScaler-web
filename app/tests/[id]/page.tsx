import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { TestDetail } from "@/components/test-detail";
import { findTest, tests } from "@/lib/data";

interface Props {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return tests.map((test) => ({ id: test.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const test = findTest(id);
  if (!test) return { title: "Отчёт не найден" };
  return {
    title: `${test.game} — ${test.device}`,
    description: `${test.game} на ${test.device} в WinScaler ${test.winlatorVersion}: ${test.fpsAvg} FPS, 1% low ${test.fpsLow1}.`,
  };
}

export default async function TestPage({ params }: Props) {
  const { id } = await params;
  const test = findTest(id);
  if (!test) notFound();

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link href="/tests">
          <ArrowLeft size={12} /> Все отчёты
        </Link>
        <span>/</span>
        <span>{test.game}</span>
        <span>/</span>
        <span>{test.device}</span>
      </nav>
      <TestDetail test={test} />
    </div>
  );
}
