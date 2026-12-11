"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  Bell,
  CalendarDays,
  FlaskConical,
  Heart,
  LogOut,
  Mail,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useApp } from "@/components/providers";
import {
  EmptyState,
  GameCard,
  PresetCard,
  Tag,
  TestCard,
} from "@/components/ui";
import { findGame, findPreset, findTest } from "@/lib/data";
import { formatDate, initials } from "@/lib/utils";

type Mode = "login" | "register";
type Tab = "tests" | "presets" | "favorites" | "settings";

export function ProfileClient() {
  const {
    mounted,
    user,
    login,
    register,
    demoLogin,
    logout,
    userTests,
    userPresets,
    favorites,
    likes,
    pushToast,
  } = useApp();
  const [mode, setMode] = useState<Mode>("login");
  const [tab, setTab] = useState<Tab>("tests");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notifications, setNotifications] = useState(true);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const result =
      mode === "login"
        ? await login(name, password)
        : await register(name, email, password);
    if (!result.ok) setError(result.error ?? "Не удалось выполнить действие.");
    else {
      setName("");
      setEmail("");
      setPassword("");
    }
  }

  if (!mounted) {
    return (
      <div className="profile-layout">
        <div className="skeleton-card glass-card">
          <div className="skeleton skeleton-cover" />
          <div className="skeleton-lines">
            <span className="skeleton" />
            <span className="skeleton skeleton-short" />
          </div>
        </div>
        <div className="skeleton-card glass-card">
          <div className="skeleton skeleton-cover" />
          <div className="skeleton-lines">
            <span className="skeleton" />
            <span className="skeleton skeleton-short" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-layout">
        <div className="auth-panel glass-card">
          <span className="eyebrow">Аккаунт</span>
          <h2>{mode === "login" ? "Войти в Winlator Community" : "Создать профиль"}</h2>
          <p>
            Локальная демо-авторизация. Данные хранятся только в этом браузере,
            схема готова к подключению Supabase.
          </p>

          <div className="auth-tabs">
            <button
              type="button"
              className={mode === "login" ? "active" : ""}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              Вход
            </button>
            <button
              type="button"
              className={mode === "register" ? "active" : ""}
              onClick={() => {
                setMode("register");
                setError("");
              }}
            >
              Регистрация
            </button>
          </div>

          <form onSubmit={submit}>
            <div className="form-grid">
              <div className="field field-full">
                <label htmlFor="auth-name">
                  {mode === "login" ? "Имя или e-mail" : "Имя"}
                </label>
                <input
                  id="auth-name"
                  className="input"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Nova"
                  required
                />
              </div>
              {mode === "register" ? (
                <div className="field field-full">
                  <label htmlFor="auth-email">E-mail</label>
                  <input
                    id="auth-email"
                    className="input"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="nova@example.com"
                    required
                  />
                </div>
              ) : null}
              <div className="field field-full">
                <label htmlFor="auth-password">Пароль</label>
                <input
                  id="auth-password"
                  className="input"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Не короче 6 символов"
                  required
                />
              </div>
            </div>
            {error ? <p className="form-error">{error}</p> : null}
            <div className="form-actions">
              <span className="form-note">
                Пароль хешируется локально через SHA-256.
              </span>
              <button className="btn btn-gold" type="submit">
                {mode === "login" ? "Войти" : "Зарегистрироваться"}
              </button>
            </div>
          </form>

          <div className="divider">или</div>
          <button className="btn btn-ghost btn-full" type="button" onClick={demoLogin}>
            <Sparkles size={15} /> Включить демо-профиль Nova
          </button>
        </div>

        <div className="side-panel glass-card">
          <h3>Зачем профиль</h3>
          <div className="settings-list">
            <div className="setting-row">
              <span>Публикация отчётов</span>
              <b>Локально</b>
            </div>
            <div className="setting-row">
              <span>Избранные игры и конфигурации</span>
              <b>Да</b>
            </div>
            <div className="setting-row">
              <span>Лайки и комментарии</span>
              <b>Да</b>
            </div>
          </div>
          <div className="hero-note" style={{ marginTop: 14 }}>
            <ShieldCheck size={15} color="#52d68a" />
            <span>
              Демо-режим не отправляет личные данные на сервер. Для продакшена
              подготовлена схема Supabase.
            </span>
          </div>
          <Link className="btn btn-ghost btn-small btn-full" href="/community" style={{ marginTop: 12 }}>
            Посмотреть сообщество
          </Link>
        </div>
      </div>
    );
  }

  const gameFavorites = favorites
    .filter((item) => !item.startsWith("preset:") && !item.startsWith("test-fav:"))
    .map((slug) => findGame(slug))
    .filter(Boolean);
  const presetFavorites = favorites
    .filter((item) => item.startsWith("preset:"))
    .map(
      (item) =>
        userPresets.find((preset) => preset.id === item.replace("preset:", "")) ??
        findPreset(item.replace("preset:", "")),
    )
    .filter(Boolean);
  const testFavorites = favorites
    .filter((item) => item.startsWith("test-fav:"))
    .map(
      (item) =>
        userTests.find((test) => test.id === item.replace("test-fav:", "")) ??
        findTest(item.replace("test-fav:", "")),
    )
    .filter(Boolean);
  const favoriteCount =
    gameFavorites.length + presetFavorites.length + testFavorites.length;

  return (
    <div className="profile-layout">
      <div>
        <div className="profile-panel glass-card">
          <div className="panel-head">
            <div>
              <span className="eyebrow">Ваш профиль</span>
              <h2>{user.name}</h2>
              <p>
                <Mail size={12} /> {user.email}
              </p>
            </div>
            <button className="btn btn-ghost btn-small" type="button" onClick={logout}>
              <LogOut size={14} /> Выйти
            </button>
          </div>

          <div className="auth-tabs">
            <button
              type="button"
              className={tab === "tests" ? "active" : ""}
              onClick={() => setTab("tests")}
            >
              Мои отчёты ({userTests.length})
            </button>
            <button
              type="button"
              className={tab === "presets" ? "active" : ""}
              onClick={() => setTab("presets")}
            >
              Мои конфигурации ({userPresets.length})
            </button>
            <button
              type="button"
              className={tab === "favorites" ? "active" : ""}
              onClick={() => setTab("favorites")}
            >
              Избранное ({favoriteCount})
            </button>
            <button
              type="button"
              className={tab === "settings" ? "active" : ""}
              onClick={() => setTab("settings")}
            >
              Настройки
            </button>
          </div>

          {tab === "tests" ? (
            userTests.length ? (
              <div className="grid-2">
                {userTests.map((test) => (
                  <TestCard
                    key={test.id}
                    test={test}
                    href={`/tests/local?id=${test.id}`}
                    local
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                title="Пока нет отчётов"
                text="Опубликуйте первый отчёт — он сохранится в этом браузере и появится здесь."
                action={
                  <Link className="btn btn-gold btn-small" href="/tests#publish">
                    <FlaskConical size={14} /> Создать отчёт
                  </Link>
                }
              />
            )
          ) : null}

          {tab === "presets" ? (
            userPresets.length ? (
              <div className="grid-2">
                {userPresets.map((preset) => (
                  <PresetCard
                    key={preset.id}
                    preset={preset}
                    href={`/presets/local?id=${preset.id}`}
                    local
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                title="Пока нет конфигураций"
                text="Опубликуйте первый профиль Winlator — он сохранится в этом браузере."
                action={
                  <Link className="btn btn-gold btn-small" href="/presets#publish-preset">
                    <SlidersHorizontal size={14} /> Создать конфигурацию
                  </Link>
                }
              />
            )
          ) : null}

          {tab === "favorites" ? (
            favoriteCount ? (
              <div className="favorites-stack">
                {gameFavorites.length ? (
                  <div>
                    <h3 className="subsection-title">Игры</h3>
                    <div className="grid-2">
                      {gameFavorites.map((game) =>
                        game ? <GameCard key={game.slug} game={game} compact /> : null,
                      )}
                    </div>
                  </div>
                ) : null}
                {presetFavorites.length ? (
                  <div>
                    <h3 className="subsection-title">Конфигурации</h3>
                    <div className="grid-2">
                      {presetFavorites.map((preset) =>
                        preset ? (
                          <PresetCard
                            key={preset.id}
                            preset={preset}
                            href={
                              preset.id.startsWith("local-")
                                ? `/presets/local?id=${preset.id}`
                                : undefined
                            }
                            local={preset.id.startsWith("local-")}
                          />
                        ) : null,
                      )}
                    </div>
                  </div>
                ) : null}
                {testFavorites.length ? (
                  <div>
                    <h3 className="subsection-title">Отчёты</h3>
                    <div className="grid-2">
                      {testFavorites.map((test) =>
                        test ? (
                          <TestCard
                            key={test.id}
                            test={test}
                            href={
                              test.id.startsWith("local-")
                                ? `/tests/local?id=${test.id}`
                                : undefined
                            }
                            local={test.id.startsWith("local-")}
                          />
                        ) : null,
                      )}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <EmptyState
                title="Избранное пустое"
                text="Добавляйте игры, конфигурации и отчёты сердечком — они появятся здесь."
                action={
                  <Link className="btn btn-soft btn-small" href="/games">
                    Открыть игры
                  </Link>
                }
              />
            )
          ) : null}

          {tab === "settings" ? (
            <div>
              <div className="settings-list">
                <div className="setting-row">
                  <span>Имя</span>
                  <b>{user.name}</b>
                </div>
                <div className="setting-row">
                  <span>E-mail</span>
                  <b>{user.email}</b>
                </div>
                <div className="setting-row">
                  <span>Дата регистрации</span>
                  <b>{formatDate(user.joined)}</b>
                </div>
                <div className="setting-row">
                  <span>Лайков поставлено</span>
                  <b>{likes.length}</b>
                </div>
                <div className="setting-row">
                  <span>Локальные отчёты</span>
                  <b>{userTests.length}</b>
                </div>
                <div className="setting-row">
                  <span>Локальные конфигурации</span>
                  <b>{userPresets.length}</b>
                </div>
              </div>
              <label className="toggle-row">
                <span>
                  <Bell size={15} /> Уведомления о комментариях
                </span>
                <input
                  type="checkbox"
                  checked={notifications}
                  onChange={(event) => {
                    setNotifications(event.target.checked);
                    pushToast(
                      event.target.checked
                        ? "Уведомления включены"
                        : "Уведомления выключены",
                      "info",
                    );
                  }}
                />
              </label>
              <p className="form-note" style={{ marginTop: 10 }}>
                Настройка демонстрационная и действует в текущей сессии.
              </p>
            </div>
          ) : null}
        </div>

        <div className="panel glass-card" style={{ marginTop: 14 }}>
          <div className="panel-head">
            <div>
              <h2>Активность</h2>
              <p className="muted">Коротко о вкладе</p>
            </div>
            <Sparkles size={18} color="#e7b96a" />
          </div>
          <div className="grid-3">
            <div className="detail-stat">
              <b>{userTests.length}</b>
              <span>локальных отчётов</span>
            </div>
            <div className="detail-stat">
              <b>{userPresets.length}</b>
              <span>конфигураций Winlator</span>
            </div>
            <div className="detail-stat">
              <b>{favorites.length}</b>
              <span>в избранном</span>
            </div>
          </div>
        </div>
      </div>

      <aside className="sidebar">
        <div className="profile-card glass-card">
          <span
            className="avatar"
            style={{ background: `${user.color}22`, color: user.color }}
          >
            {initials(user.name)}
          </span>
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <div className="hero-trust" style={{ justifyContent: "center", marginTop: 8 }}>
            <Tag tone="gold">
              <Sparkles size={11} /> {user.reputation.toLocaleString("ru-RU")} репутации
            </Tag>
          </div>
          <div className="profile-stats">
            <span>
              Отчёты
              <b>{userTests.length}</b>
            </span>
            <span>
              Избранное
              <b>{favorites.length}</b>
            </span>
            <span>
              Конфигурации
              <b>{userPresets.length}</b>
            </span>
          </div>
          <div className="hero-trust" style={{ justifyContent: "center", marginTop: 12 }}>
            <span>
              <CalendarDays size={12} /> С нами с {formatDate(user.joined)}
            </span>
          </div>
        </div>

        <div className="side-panel glass-card">
          <h3>
            <Heart size={15} /> Быстрые ссылки
          </h3>
          <div className="history-list">
            <Link className="history-item" href="/tests#publish">
              <div>
                <h4>Опубликовать отчёт</h4>
                <p>Добавить локальный отчёт</p>
              </div>
              <FlaskConical size={15} color="#e7b96a" />
            </Link>
            <Link className="history-item" href="/presets">
              <div>
                <h4>Найти конфигурацию</h4>
                <p>Готовые настройки Winlator</p>
              </div>
              <UserRound size={15} color="#e7b96a" />
            </Link>
            <Link className="history-item" href="/community">
              <div>
                <h4>Сообщество</h4>
                <p>Люди и отчёты</p>
              </div>
              <Sparkles size={15} color="#e7b96a" />
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
