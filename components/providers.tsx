"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CommunityComment, Preset, SessionUser, Test } from "@/lib/types";

type ToastTone = "success" | "error" | "info";

interface Toast {
  id: number;
  text: string;
  tone: ToastTone;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface StoredAccount extends SessionUser {
  passwordHash: string;
}

interface AppContextValue {
  mounted: boolean;
  user: SessionUser | null;
  login: (name: string, password: string) => Promise<AuthResult>;
  register: (name: string, email: string, password: string) => Promise<AuthResult>;
  demoLogin: () => void;
  logout: () => void;
  userTests: Test[];
  addTest: (test: Test) => void;
  userPresets: Preset[];
  addPreset: (preset: Preset) => void;
  presetRatings: Record<string, number>;
  ratePreset: (id: string, value: number) => void;
  favorites: string[];
  toggleFavorite: (id: string) => boolean;
  isFavorite: (id: string) => boolean;
  likes: string[];
  toggleLike: (key: string) => boolean;
  isLiked: (key: string) => boolean;
  comments: Record<string, CommunityComment[]>;
  addComment: (key: string, text: string) => boolean;
  toasts: Toast[];
  pushToast: (text: string, tone?: ToastTone) => void;
  dismissToast: (id: number) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const KEYS = {
  session: "gamebench:session",
  accounts: "gamebench:accounts",
  userTests: "gamebench:user-tests",
  userPresets: "gamebench:user-presets",
  presetRatings: "gamebench:preset-ratings",
  favorites: "gamebench:favorites",
  likes: "gamebench:likes",
  comments: "gamebench:comments",
};

const COLORS = ["#e7b96a", "#5aa7ff", "#b58cff", "#52d68a", "#ff9d6c"];

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Demo storage can be full after uploading large screenshots.
  }
}

async function hashPassword(value: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const data = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  }
  return btoa(encodeURIComponent(value));
}

function isSessionUser(value: unknown): value is SessionUser {
  if (!value || typeof value !== "object") return false;
  const user = value as SessionUser;
  return typeof user.id === "string" && typeof user.name === "string";
}

export function Providers({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [userTests, setUserTests] = useState<Test[]>([]);
  const [userPresets, setUserPresets] = useState<Preset[]>([]);
  const [presetRatings, setPresetRatings] = useState<Record<string, number>>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [likes, setLikes] = useState<string[]>([]);
  const [comments, setComments] = useState<Record<string, CommunityComment[]>>({});
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const storedSession = readJson<unknown>(KEYS.session, null);
    setUser(isSessionUser(storedSession) ? storedSession : null);
    setUserTests(readJson<Test[]>(KEYS.userTests, []));
    setUserPresets(readJson<Preset[]>(KEYS.userPresets, []));
    setPresetRatings(readJson<Record<string, number>>(KEYS.presetRatings, {}));
    setFavorites(readJson<string[]>(KEYS.favorites, []));
    setLikes(readJson<string[]>(KEYS.likes, []));
    setComments(readJson<Record<string, CommunityComment[]>>(KEYS.comments, {}));
    setMounted(true);
  }, []);

  const pushToast = useCallback((text: string, tone: ToastTone = "success") => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const login = useCallback(async (name: string, password: string): Promise<AuthResult> => {
    const accounts = readJson<StoredAccount[]>(KEYS.accounts, []);
    const query = name.trim().toLowerCase();
    const account = accounts.find(
      (item) =>
        item.name.toLowerCase() === query || item.email.toLowerCase() === query,
    );
    if (!account) return { ok: false, error: "Аккаунт не найден. Зарегистрируйтесь." };
    const passwordHash = await hashPassword(password);
    if (account.passwordHash !== passwordHash) {
      return { ok: false, error: "Неверный пароль." };
    }
    const session: SessionUser = {
      id: account.id,
      name: account.name,
      email: account.email,
      joined: account.joined,
      reputation: account.reputation,
      color: account.color,
    };
    writeJson(KEYS.session, session);
    setUser(session);
    pushToast(`С возвращением, ${session.name}`);
    return { ok: true };
  }, [pushToast]);

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<AuthResult> => {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (cleanName.length < 3) return { ok: false, error: "Имя должно быть не короче 3 символов." };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, error: "Укажите корректный e-mail." };
      }
      if (password.length < 6) return { ok: false, error: "Пароль должен быть не короче 6 символов." };
      const accounts = readJson<StoredAccount[]>(KEYS.accounts, []);
      if (accounts.some((item) => item.email.toLowerCase() === cleanEmail)) {
        return { ok: false, error: "Аккаунт с таким e-mail уже существует." };
      }
      if (accounts.some((item) => item.name.toLowerCase() === cleanName.toLowerCase())) {
        return { ok: false, error: "Это имя уже занято." };
      }
      const session: SessionUser = {
        id: `user-${Date.now()}`,
        name: cleanName,
        email: cleanEmail,
        joined: new Date().toISOString().slice(0, 10),
        reputation: 0,
        color: COLORS[accounts.length % COLORS.length],
      };
      const account: StoredAccount = {
        ...session,
        passwordHash: await hashPassword(password),
      };
      writeJson(KEYS.accounts, [...accounts, account]);
      writeJson(KEYS.session, session);
      setUser(session);
      pushToast("Аккаунт создан. Добро пожаловать в Winlator Community!");
      return { ok: true };
    },
    [pushToast],
  );

  const demoLogin = useCallback(() => {
    const demo: SessionUser = {
      id: "demo-nova",
      name: "Nova",
      email: "nova@winlator.community",
      joined: "2026-01-18",
      reputation: 4820,
      color: "#e7b96a",
    };
    writeJson(KEYS.session, demo);
    setUser(demo);
    pushToast("Включён демо-профиль Nova");
  }, [pushToast]);

  const logout = useCallback(() => {
    if (typeof window !== "undefined") window.localStorage.removeItem(KEYS.session);
    setUser(null);
    pushToast("Вы вышли из аккаунта", "info");
  }, [pushToast]);

  const addTest = useCallback((test: Test) => {
    setUserTests((current) => {
      const next = [test, ...current];
      writeJson(KEYS.userTests, next);
      return next;
    });
  }, []);

  const addPreset = useCallback((preset: Preset) => {
    setUserPresets((current) => {
      const next = [preset, ...current];
      writeJson(KEYS.userPresets, next);
      return next;
    });
  }, []);

  const ratePreset = useCallback((id: string, value: number) => {
    setPresetRatings((current) => {
      const next = { ...current, [id]: Math.max(1, Math.min(5, Math.round(value))) };
      writeJson(KEYS.presetRatings, next);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    let active = false;
    setFavorites((current) => {
      active = !current.includes(id);
      const next = active ? [...current, id] : current.filter((item) => item !== id);
      writeJson(KEYS.favorites, next);
      return next;
    });
    return active;
  }, []);

  const isFavorite = useCallback(
    (id: string) => favorites.includes(id),
    [favorites],
  );

  const toggleLike = useCallback((key: string) => {
    let active = false;
    setLikes((current) => {
      active = !current.includes(key);
      const next = active ? [...current, key] : current.filter((item) => item !== key);
      writeJson(KEYS.likes, next);
      return next;
    });
    return active;
  }, []);

  const isLiked = useCallback((key: string) => likes.includes(key), [likes]);

  const addComment = useCallback(
    (key: string, text: string) => {
      const clean = text.trim();
      if (clean.length < 2) return false;
      setComments((current) => {
        const comment: CommunityComment = {
          id: `comment-${Date.now()}`,
          name: user?.name ?? "Гость",
          text: clean,
          date: new Date().toISOString(),
        };
        const next = {
          ...current,
          [key]: [comment, ...(current[key] ?? [])],
        };
        writeJson(KEYS.comments, next);
        return next;
      });
      pushToast("Комментарий добавлен");
      return true;
    },
    [pushToast, user],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      mounted,
      user,
      login,
      register,
      demoLogin,
      logout,
      userTests,
      addTest,
      userPresets,
      addPreset,
      presetRatings,
      ratePreset,
      favorites,
      toggleFavorite,
      isFavorite,
      likes,
      toggleLike,
      isLiked,
      comments,
      addComment,
      toasts,
      pushToast,
      dismissToast,
    }),
    [
      mounted,
      user,
      login,
      register,
      demoLogin,
      logout,
      userTests,
      addTest,
      userPresets,
      addPreset,
      presetRatings,
      ratePreset,
      favorites,
      toggleFavorite,
      isFavorite,
      likes,
      toggleLike,
      isLiked,
      comments,
      addComment,
      toasts,
      pushToast,
      dismissToast,
    ],
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((toast) => (
          <button
            key={toast.id}
            type="button"
            className={`toast toast-${toast.tone}`}
            onClick={() => dismissToast(toast.id)}
          >
            <span className="toast-dot" />
            {toast.text}
          </button>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside Providers");
  return context;
}
