"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Bell,
  CalendarDays,
  LogOut,
  Mail,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { useApp } from "@/components/providers";
import { Tag } from "@/components/ui";
import { tests } from "@/lib/data";
import { formatDate, initials, normalizeAccountId } from "@/lib/utils";

type Mode = "login" | "register";

export function ProfileClient() {
  const {
    mounted,
    user,
    login,
    register,
    demoLogin,
    googleLogin,
    linkEmulatorId,
    logout,
    myLikes,
    myDislikes,
    pushToast,
  } = useApp();
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [emulatorId, setEmulatorId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [googleError, setGoogleError] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const [linkedId, setLinkedId] = useState("");
  const [linkError, setLinkError] = useState("");
  const [notifications, setNotifications] = useState(true);

  useEffect(() => {
    setLinkedId(user?.emulatorId ?? "");
    setLinkError("");
  }, [user]);

  const myTests = useMemo(() => {
    const accountId = normalizeAccountId(user?.emulatorId);
    if (!accountId) return [];
    return tests.filter(
      (test) => normalizeAccountId(test.accountId) === accountId,
    );
  }, [user]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const result =
      mode === "login"
        ? await login(name, password)
        : await register(name, email, emulatorId, password);
    if (!result.ok) setError(result.error ?? "Не удалось выполнить действие.");
    else {
      setName("");
      setEmail("");
      setEmulatorId("");
      setPassword("");
    }
  }

  async function startGoogle() {
    setGoogleError("");
    setGoogleLoading(true);
    const result = await googleLogin();
    if (!result.ok) {
      setGoogleError(result.error ?? "Не удалось войти через Google.");
      setGoogleLoading(false);
    }
  }

  async function saveLinkedId(event: FormEvent) {
    event.preventDefault();
    setLinkError("");
    const result = await linkEmulatorId(linkedId);
    if (!result.ok) setLinkError(result.error ?? "Не удалось привязать ID.");
  }

  if (!mounted) {
    return (
      <div className="profile-layout">
        <div className="skeleton-card glass-card glass">
          <div className="skeleton skeleton-cover" />
          <div className="skeleton-lines">
            <span className="skeleton" />
            <span className="skeleton skeleton-short" />
          </div>
        </div>
        <div className="skeleton-card glass-card glass">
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
        <div className="auth-panel glass-card glass">
          <span className="eyebrow">Аккаунт</span>
          <h2>{mode === "login" ? "Войти в WinScaler" : "Создать профиль"}</h2>
          <p>
            Один ID связывает сайт и эмулятор: укажите его в профиле и в
            WinScaler. После входа ваши отчёты и оценки будут собраны вместе.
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
                  {mode === "login" ? "Имя, e-mail или ID WinScaler" : "Имя"}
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
                <>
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
                  <div className="field field-full">
                    <label htmlFor="auth-emulator">ID аккаунта WinScaler</label>
                    <input
                      id="auth-emulator"
                      className="input"
                      value={emulatorId}
                      onChange={(event) => setEmulatorId(event.target.value)}
                      placeholder="ws-8f3a21"
                      minLength={3}
                      maxLength={64}
                      pattern="[A-Za-z0-9._\-]{3,64}"
                      required
                    />
                    <span className="form-note">
                      Такой же ID должен быть в аккаунте WinScaler на телефоне.
                      Он попадёт в новые отчёты и свяжет их с профилем.
                    </span>
                  </div>
                </>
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
              <button className="btn glass btn-gold" type="submit">
                {mode === "login" ? "Войти" : "Зарегистрироваться"}
              </button>
            </div>
          </form>

          <button
            className="btn btn-google btn-full"
            type="button"
            onClick={startGoogle}
            disabled={googleLoading}
          >
            <svg className="google-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
              <path fill="#34A853" d="M12 24c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.99.66-2.26 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A12 12 0 0 0 12 24z" />
              <path fill="#FBBC05" d="M5.84 14.11a7.2 7.2 0 0 1 0-4.22V7.05H2.18a12 12 0 0 0 0 10.9l3.66-2.84z" />
              <path fill="#EA4335" d="M12 4.75c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.46 1.45 14.97.5 12 .5A12 12 0 0 0 2.18 7.05l3.66 2.84c.87-2.6 3.3-4.14 6.16-4.14z" />
            </svg>
            {googleLoading ? "Открываем Google…" : "Войти через Google"}
          </button>
          {googleError ? <p className="form-error">{googleError}</p> : null}
          <div className="divider">или</div>
          <button className="btn glass btn-ghost btn-full" type="button" onClick={demoLogin}>
            <Sparkles size={15} /> Включить демо-профиль Nova
          </button>
        </div>

        <div className="side-panel glass-card glass">
          <h3>Зачем профиль</h3>
          <div className="settings-list">
            <div className="setting-row">
              <span>Единый аккаунт</span>
              <b>Сайт + эмулятор</b>
            </div>
            <div className="setting-row">
              <span>Публикация отчётов</span>
              <b>Из эмулятора</b>
            </div>
            <div className="setting-row">
              <span>Ручная форма</span>
              <b>Отключена</b>
            </div>
            <div className="setting-row">
              <span>Мои отчёты</span>
              <b>По ID аккаунта</b>
            </div>
            <div className="setting-row">
              <span>Лайки и дизлайки</span>
              <b>По профилю</b>
            </div>
          </div>
          <div className="hero-note" style={{ marginTop: 14 }}>
            <ShieldCheck size={15} color="#52d68a" />
            <span>
              Демо-режим не отправляет личные данные на сервер. Для продакшена
              подготовлена схема Supabase.
            </span>
          </div>
          <Link className="btn glass btn-ghost btn-small btn-full" href="/tests" style={{ marginTop: 12 }}>
            Посмотреть отчёты
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-layout">
      <div>
        <div className="profile-panel glass-card glass">
          <div className="panel-head">
            <div>
              <span className="eyebrow">Ваш профиль</span>
              <h2>{user.name}</h2>
              <p>
                <Mail size={12} /> {user.email}
              </p>
            </div>
            <button className="btn glass btn-ghost btn-small" type="button" onClick={logout}>
              <LogOut size={14} /> Выйти
            </button>
          </div>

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
              <span>Вход</span>
              <b>
                {user.provider === "google"
                  ? "Google"
                  : user.provider === "demo"
                    ? "Демо"
                    : "WinScaler"}
              </b>
            </div>
            <div className="setting-row">
              <span>ID WinScaler</span>
              <b>{user.emulatorId}</b>
            </div>
            {user.provider === "google" ? (
              <form className="link-form" onSubmit={saveLinkedId}>
                <label htmlFor="link-emulator">Привязать ID из эмулятора</label>
                <div className="link-row">
                  <input
                    id="link-emulator"
                    className="input"
                    value={linkedId}
                    onChange={(event) => setLinkedId(event.target.value)}
                    placeholder="ws-8f3a21"
                    minLength={3}
                    maxLength={64}
                    pattern="[A-Za-z0-9._\-]{3,64}"
                    required
                  />
                  <button className="btn btn-ghost btn-small" type="submit">
                    Сохранить
                  </button>
                </div>
                {linkError ? <p className="form-error">{linkError}</p> : null}
              </form>
            ) : null}
            <div className="setting-row">
              <span>Мои отчёты</span>
              <b>{myTests.length}</b>
            </div>
            <div className="setting-row">
              <span>Дата регистрации</span>
              <b>{formatDate(user.joined)}</b>
            </div>
            <div className="setting-row">
              <span>Лайков поставлено</span>
              <b>{myLikes.length}</b>
            </div>
            <div className="setting-row">
              <span>Дизлайков поставлено</span>
              <b>{myDislikes.length}</b>
            </div>
            <div className="setting-row">
              <span>Публикация отчётов</span>
              <b>Из эмулятора</b>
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
            ID WinScaler нужен в настройках эмулятора. Отчёты с этим ID попадут
            сюда после следующей публикации.
          </p>
        </div>

        <div className="panel glass-card glass" style={{ marginTop: 14 }}>
          <div className="panel-head">
            <div>
              <h2>Мои отчёты</h2>
              <p className="muted">
                Привязаны к ID {user.emulatorId}
              </p>
            </div>
            <Zap size={18} color="#1BA1E4" />
          </div>
          {myTests.length ? (
            <div className="history-list">
              {myTests.map((test) => (
                <Link className="history-item" href={`/tests/${test.id}`} key={test.id}>
                  <div>
                    <h4>{test.game}</h4>
                    <p>
                      {test.device} · {formatDate(test.date)} · {test.fpsAvg} FPS
                    </p>
                  </div>
                  <Tag tone="green">{test.fpsAvg} FPS</Tag>
                </Link>
              ))}
            </div>
          ) : (
            <p className="form-note">
              Пока нет отчётов с этим ID. Запустите тест в WinScaler с тем же
              аккаунтом — после публикации отчёт появится здесь.
            </p>
          )}
        </div>

        <div className="panel glass-card glass" style={{ marginTop: 14 }}>
          <div className="panel-head">
            <div>
              <h2>Активность</h2>
              <p className="muted">Коротко о профиле</p>
            </div>
            <Sparkles size={18} color="#1BA1E4" />
          </div>
          <div className="grid-4">
            <div className="detail-stat">
              <b>{myLikes.length}</b>
              <span>лайков поставлено</span>
            </div>
            <div className="detail-stat">
              <b>{myDislikes.length}</b>
              <span>дизлайков поставлено</span>
            </div>
            <div className="detail-stat">
              <b>{user.reputation.toLocaleString("ru-RU")}</b>
              <span>репутации</span>
            </div>
            <div className="detail-stat">
              <b>{formatDate(user.joined)}</b>
              <span>с нами</span>
            </div>
          </div>
        </div>
      </div>

      <aside className="sidebar">
        <div className="profile-card glass-card glass">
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
              Лайки
              <b>{myLikes.length}</b>
            </span>
            <span>
              Дизлайки
              <b>{myDislikes.length}</b>
            </span>
            <span>
              Репутация
              <b>{user.reputation.toLocaleString("ru-RU")}</b>
            </span>
          </div>
          <div className="hero-trust" style={{ justifyContent: "center", marginTop: 12 }}>
            <span>
              <CalendarDays size={12} /> С нами с {formatDate(user.joined)}
            </span>
          </div>
        </div>

        <div className="side-panel glass-card glass">
          <h3>
            <Zap size={15} /> Быстрые ссылки
          </h3>
          <div className="history-list">
            <Link className="history-item" href="/tests">
              <div>
                <h4>Все отчёты</h4>
                <p>Реальные тесты WinScaler</p>
              </div>
              <Sparkles size={15} color="#1BA1E4" />
            </Link>
            <Link className="history-item" href="/tests#connect">
              <div>
                <h4>Автопубликация</h4>
                <p>Только из подключённого эмулятора</p>
              </div>
              <Zap size={15} color="#1BA1E4" />
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
