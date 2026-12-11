import Link from "next/link";
import { Code2, ShieldCheck, Sparkles } from "lucide-react";

const LINKS = [
  { href: "/games", label: "Игры" },
  { href: "/compatibility", label: "Совместимость" },
  { href: "/presets", label: "Конфигурации" },
  { href: "/tests", label: "Отчёты" },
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
              <b>Winlator Community</b>
              <small>WINDOWS ON ANDROID</small>
            </span>
          </Link>
          <p>
            Сообщество Winlator: совместимость Windows-игр, отчёты о запуске,
            конфигурации и сравнение устройств на Android.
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
              <span>Отчёты Winlator</span>
            </li>
            <li>
              <span>Конфигурации Winlator</span>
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
        <span>© 2026 Winlator Community. Демонстрационная платформа сообщества.</span>
        <span>Windows-игры на Android · Winlator</span>
      </div>
    </footer>
  );
}
