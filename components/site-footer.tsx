import Link from "next/link";
import { Code2, ShieldCheck, Sparkles } from "lucide-react";

const LINKS = [
  { href: "/games", label: "Игры" },
  { href: "/compatibility", label: "Совместимость" },
  { href: "/presets", label: "Пресеты" },
  { href: "/tests", label: "Тесты" },
  { href: "/compare", label: "Сравнение" },
];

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
              <b>GameBench</b>
              <small>COMMUNITY LAB</small>
            </span>
          </Link>
          <p>
            Сообщество Android-гейминга: совместимость, реальные отчёты,
            пресеты и сравнение устройств.
          </p>
          <span className="footer-note">
            <Sparkles size={14} /> Демо-данные для витрины платформы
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
              <span>WinScaler отчёты</span>
            </li>
            <li>
              <span>Пресеты сообщества</span>
            </li>
            <li>
              <span>Supabase-ready схема</span>
            </li>
            <li>
              <span>Локальная демо-авторизация</span>
            </li>
          </ul>
        </div>

        <div className="footer-safety">
          <h4>Честность данных</h4>
          <p>
            Пользовательские результаты не являются официальными лабораторными
            тестами. Демо-отчёты помечены значком «Демо».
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
        <span>© 2026 GameBench. Демонстрационная платформа сообщества.</span>
        <span>Сделано для Android · WinScaler · YurNLator</span>
      </div>
    </footer>
  );
}
