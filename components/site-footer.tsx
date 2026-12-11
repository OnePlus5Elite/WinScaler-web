import Link from "next/link";
import { Code2, ShieldCheck, Sparkles } from "lucide-react";

const LINKS = [{ href: "/tests", label: "Отчёты" }];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link className="brand" href="/">
            <span className="brand-mark">
              <i />
            </span>
            <span className="brand-copy">
              <b>WinScaler</b>
              <small>REAL GAME TESTS</small>
            </span>
          </Link>
          <p>
            Архив реальных отчётов WinScaler: FPS, стабильность кадра,
            температура и условия запуска Windows-игр на Android.
          </p>
          <span className="footer-note">
            <Sparkles size={14} /> Реальные запуски WinScaler
          </span>
        </div>

        <div>
          <h4>Разделы</h4>
          <ul>
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4>Данные</h4>
          <ul>
            <li>
              <span>Отчёты WinScaler</span>
            </li>
            <li>
              <span>Проверенные запуски</span>
            </li>
            <li>
              <span>Публикация из эмулятора</span>
            </li>
          </ul>
        </div>

        <div className="footer-safety">
          <h4>Честность данных</h4>
          <p>
            Пользовательские результаты не являются официальными лабораторными
            тестами. В каталоге только реальные отчёты WinScaler.
          </p>
          <span>
            <ShieldCheck size={15} /> Без выдуманных «официальных» замеров
          </span>
          <a href="https://github.com/OnePlus5Elite/WinScaler-web" target="_blank" rel="noreferrer">
            <Code2 size={15} /> Исходный код
          </a>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 WinScaler. Архив отчётов.</span>
        <span>Windows-игры на Android · WinScaler</span>
      </div>
    </footer>
  );
}
