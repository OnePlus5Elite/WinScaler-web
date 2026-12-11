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
            Такой страницы нет или она ещё не попала в базу. Вернитесь к играм
            или проверьте совместимость своего устройства.
          </p>
          <div className="hero-actions" style={{ justifyContent: "center" }}>
            <Link className="btn btn-gold" href="/">
              <ArrowLeft size={15} /> На главную
            </Link>
            <Link className="btn btn-ghost" href="/games">
              <Search size={15} /> Каталог игр
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
