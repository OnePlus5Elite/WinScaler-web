"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FlaskConical,
  Gamepad2,
  House,
  Menu,
  Plus,
  SlidersHorizontal,
  UserRound,
  X,
} from "lucide-react";
import { basePath } from "@/lib/asset";
import { cn } from "@/lib/utils";
import { useApp } from "./providers";

const NAV = [
  { href: "/", label: "Главная" },
  { href: "/games", label: "Игры" },
  { href: "/compatibility", label: "Совместимость" },
  { href: "/presets", label: "Конфигурации" },
  { href: "/tests", label: "Отчёты" },
  { href: "/compare", label: "Сравнение" },
  { href: "/community", label: "Сообщество" },
];

const TABS = [
  { href: "/", label: "Главная", icon: House },
  { href: "/games", label: "Игры", icon: Gamepad2 },
  { href: "/tests", label: "Отчёты", icon: FlaskConical },
  { href: "/presets", label: "Конфигурации", icon: SlidersHorizontal },
  { href: "/profile", label: "Профиль", icon: UserRound },
];

function normalizePath(pathname: string | null): string {
  const raw = pathname || "/";
  if (basePath && raw.startsWith(basePath)) {
    return raw.slice(basePath.length) || "/";
  }
  return raw;
}

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = normalizePath(usePathname());
  const [open, setOpen] = useState(false);
  const { user } = useApp();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="site-header">
        <div className="header-inner container">
          <Link className="brand" href="/" aria-label="Winlator Community — на главную">
            <span className="brand-mark">
              <i />
            </span>
            <span className="brand-copy">
              <b>Winlator Community</b>
              <small>WINDOWS ON ANDROID</small>
            </span>
          </Link>

          <nav className="desktop-nav" aria-label="Основная навигация">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(isActive(pathname, item.href) && "active")}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <Link className="header-cta" href="/tests#publish">
              <Plus size={16} aria-hidden="true" />
              <span>Отчёт</span>
            </Link>
            <Link className="profile-button" href="/profile" aria-label="Профиль">
              {user ? (
                <span
                  className="avatar avatar-small"
                  style={{ background: `${user.color}22`, color: user.color }}
                >
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
              ) : (
                <UserRound size={18} aria-hidden="true" />
              )}
              <span className="profile-name">{user?.name ?? "Войти"}</span>
            </Link>
            <button
              type="button"
              className="menu-toggle"
              aria-label={open ? "Закрыть меню" : "Открыть меню"}
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>

        {open ? (
          <div className="mobile-drawer">
            <nav aria-label="Мобильная навигация">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(isActive(pathname, item.href) && "active")}
                >
                  {item.label}
                </Link>
              ))}
              <Link href="/profile">Профиль</Link>
            </nav>
            <div className="drawer-footer">
              <span>Только реальные отчёты WinScaler</span>
              <span>Windows · Winlator</span>
            </div>
          </div>
        ) : null}
      </header>

      <nav className="mobile-tabs" aria-label="Быстрая навигация">
        {TABS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(isActive(pathname, item.href) && "active")}
            >
              <Icon size={19} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
