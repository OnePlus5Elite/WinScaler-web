import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export const metadata: Metadata = {
  title: "404 — страница не найдена",
};

export default function NotFound() {
  return (
    <div className="container">
      <div className="notfound">
        <div>
          <div className="notfound-code">404</div>
          <h1>Кадр потерялся</h1>
          <p>
            Такой страницы нет или отчёт ещё не опубликован. Вернитесь к списку
            реальных тестов WinScaler.
          </p>
          <div className="hero-actions" style={{ justifyContent: "center" }}>
            <Link className="btn glass btn-gold" href="/">
              <ArrowLeft size={15} /> На главную
            </Link>
            <Link className="btn glass btn-ghost" href="/tests">
              <Search size={15} /> Все отчёты
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
