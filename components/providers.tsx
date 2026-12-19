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
import type {
  CommunityComment,
  Preset,
  SessionUser,
  TestReaction,
} from "@/lib/types";
import { basePath } from "@/lib/asset";
import { getSupabase } from "@/lib/supabase";
import { normalizeAccountId } from "@/lib/utils";

type ToastTone = "success" | "error" | "info";
type TestReactionMap = Record<string, Record<string, TestReaction>>;

interface Toast {
  id: number;
  text: string;
  tone: ToastTone;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface ReactionResult {
  ok: boolean;
  active: TestReaction | null;
  error?: string;
}

interface StoredAccount extends SessionUser {
  passwordHash: string;
}

interface AppContextValue {
  mounted: boolean;
  user: SessionUser | null;
  login: (name: string, password: string) => Promise<AuthResult>;
  register: (
    name: string,
    email: string,
    emulatorId: string,
    password: string,
  ) => Promise<AuthResult>;
  demoLogin: () => void;
  googleLogin: () => Promise<AuthResult>;
  linkEmulatorId: (emulatorId: string) => Promise<AuthResult>;
  logout: () => void;
  userPresets: Preset[];
  addPreset: (preset: Preset) => void;
  presetRatings: Record<string, number>;
  ratePreset: (id: string, value: number) => void;
  favorites: string[];
  toggleFavorite: (id: string) => boolean;
  isFavorite: (id: string) => boolean;
  testViews: Record<string, number>;
  recordView: (testId: string) => void;
  getViewCount: (testId: string, base?: number) => number;
  myLikes: string[];
  myDislikes: string[];
  getTestReaction: (testId: string) => TestReaction | null;
  getTestReactionCounts: (testId: string) => {
    likes: number;
    dislikes: number;
  };
  setTestReaction: (testId: string, value: TestReaction) => ReactionResult;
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
  userPresets: "gamebench:user-presets",
  presetRatings: "gamebench:preset-ratings",
  favorites: "gamebench:favorites",
  testViews: "gamebench:test-views",
  testReactions: "gamebench:test-reactions",
  comments: "gamebench:comments",
};

const COLORS = ["#1BA1E4", "#52d68a", "#ffffff", "#ff6b6b", "#1BA1E4"];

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

function normalizeUser(value: unknown): SessionUser | null {
  if (!value || typeof value !== "object") return null;
  const user = value as Partial<SessionUser>;
  if (typeof user.id !== "string" || typeof user.name !== "string") return null;
  return {
    id: user.id,
    name: user.name,
    email: typeof user.email === "string" ? user.email : "",
    emulatorId:
      typeof user.emulatorId === "string" && user.emulatorId
        ? user.emulatorId
        : user.id,
    joined:
      typeof user.joined === "string"
        ? user.joined
        : new Date().toISOString().slice(0, 10),
    reputation:
      typeof user.reputation === "number" ? user.reputation : 0,
    color: typeof user.color === "string" ? user.color : COLORS[0],
    provider:
      user.provider === "google" || user.provider === "demo"
        ? user.provider
        : "local",
  };
}

function accountEmulatorId(account: StoredAccount): string {
  return account.emulatorId || account.id;
}

interface GoogleAuthUser {
  id: string;
  email?: string;
  created_at?: string;
  user_metadata?: Record<string, unknown>;
}

function googleEmulatorId(authUser: GoogleAuthUser): string {
  const raw = authUser.user_metadata?.emulator_id;
  if (typeof raw === "string" && /^[A-Za-z0-9._-]{3,64}$/.test(raw.trim())) {
    return raw.trim().toLowerCase();
  }
  const clean = authUser.id.replace(/[^A-Za-z0-9._-]/g, "").slice(0, 42);
  return `google-${clean || "account"}`.slice(0, 64);
}

function googleSession(authUser: GoogleAuthUser): SessionUser {
  const metadata = authUser.user_metadata ?? {};
  const name = [metadata.full_name, metadata.name, metadata.display_name]
    .find(
      (value): value is string =>
        typeof value === "string" && value.trim().length >= 3,
    )
    ?.trim();
  return {
    id: `google-${authUser.id.slice(0, 12)}`,
    name: name || authUser.email?.split("@")[0] || "Google пользователь",
    email: authUser.email ?? "",
    emulatorId: googleEmulatorId(authUser),
    joined: (authUser.created_at ?? new Date().toISOString()).slice(0, 10),
    reputation: 0,
    color: COLORS[1],
    provider: "google",
  };
}

export function Providers({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [userPresets, setUserPresets] = useState<Preset[]>([]);
  const [presetRatings, setPresetRatings] = useState<Record<string, number>>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [testViews, setTestViews] = useState<Record<string, number>>({});
  const [testReactions, setTestReactions] = useState<TestReactionMap>({});
  const [comments, setComments] = useState<Record<string, CommunityComment[]>>({});
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const stored = normalizeUser(readJson<unknown>(KEYS.session, null));
    setUser(stored);
    setUserPresets(readJson<Preset[]>(KEYS.userPresets, []));
    setPresetRatings(readJson<Record<string, number>>(KEYS.presetRatings, {}));
    setFavorites(readJson<string[]>(KEYS.favorites, []));
    setTestViews(readJson<Record<string, number>>(KEYS.testViews, {}));
    setTestReactions(readJson<TestReactionMap>(KEYS.testReactions, {}));
    setComments(readJson<Record<string, CommunityComment[]>>(KEYS.comments, {}));
    setMounted(true);

    const supabase = getSupabase();
    if (supabase) {
      void supabase.auth.getSession().then(({ data }) => {
        const authUser = data.session?.user;
        if (!authUser) return;
        if (stored && stored.provider !== "google") return;
        const session = googleSession(authUser);
        writeJson(KEYS.session, session);
        setUser(session);
      });
    }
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
        item.name.toLowerCase() === query ||
        item.email.toLowerCase() === query ||
        accountEmulatorId(item).toLowerCase() === query,
    );
    if (!account) return { ok: false, error: "Аккаунт не найден. Зарегистрируйтесь." };
    const passwordHash = await hashPassword(password);
    if (account.passwordHash !== passwordHash) {
      return { ok: false, error: "Неверный пароль." };
    }
    const session = normalizeUser(account);
    if (!session) return { ok: false, error: "Не удалось прочитать профиль." };
    writeJson(KEYS.session, session);
    setUser(session);
    pushToast(`С возвращением, ${session.name}`);
    return { ok: true };
  }, [pushToast]);

  const register = useCallback(
    async (
      name: string,
      email: string,
      emulatorId: string,
      password: string,
    ): Promise<AuthResult> => {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      const cleanEmulatorId = emulatorId.trim();
      if (cleanName.length < 3) return { ok: false, error: "Имя должно быть не короче 3 символов." };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, error: "Укажите корректный e-mail." };
      }
      if (!/^[A-Za-z0-9._-]{3,64}$/.test(cleanEmulatorId)) {
        return {
          ok: false,
          error: "ID WinScaler: 3–64 символа, латиница, цифры, точка, дефис или _.",
        };
      }
      if (password.length < 6) return { ok: false, error: "Пароль должен быть не короче 6 символов." };
      const accounts = readJson<StoredAccount[]>(KEYS.accounts, []);
      if (accounts.some((item) => item.email.toLowerCase() === cleanEmail)) {
        return { ok: false, error: "Аккаунт с таким e-mail уже существует." };
      }
      if (accounts.some((item) => item.name.toLowerCase() === cleanName.toLowerCase())) {
        return { ok: false, error: "Это имя уже занято." };
      }
      if (
        accounts.some(
          (item) => accountEmulatorId(item).toLowerCase() === cleanEmulatorId.toLowerCase(),
        )
      ) {
        return { ok: false, error: "Этот ID WinScaler уже привязан к профилю." };
      }
      const session: SessionUser = {
        id: `ws-${cleanEmulatorId.toLowerCase()}`,
        name: cleanName,
        email: cleanEmail,
        emulatorId: cleanEmulatorId,
        joined: new Date().toISOString().slice(0, 10),
        reputation: 0,
        color: COLORS[accounts.length % COLORS.length],
        provider: "local",
      };
      const account: StoredAccount = {
        ...session,
        passwordHash: await hashPassword(password),
      };
      writeJson(KEYS.accounts, [...accounts, account]);
      writeJson(KEYS.session, session);
      setUser(session);
      pushToast("Профиль привязан к ID WinScaler");
      return { ok: true };
    },
    [pushToast],
  );

  const demoLogin = useCallback(() => {
    const demo: SessionUser = {
      id: "demo-nova",
      name: "Nova",
      email: "nova@winlator.community",
      emulatorId: "demo-nova",
      joined: "2026-01-18",
      reputation: 4820,
<<<<<<< HEAD
      color: "#1BA1E4",
=======
      color: "#5aa7ff",
      provider: "demo",
>>>>>>> 5cd1131 (Добавляет вход через Google и привязку ID WinScaler)
    };
    writeJson(KEYS.session, demo);
    setUser(demo);
    pushToast("Включён демо-профиль Nova");
  }, [pushToast]);

  const googleLogin = useCallback(async (): Promise<AuthResult> => {
    const supabase = getSupabase();
    if (!supabase) {
      return {
        ok: false,
        error:
          "Google-вход недоступен: задайте NEXT_PUBLIC_SUPABASE_URL и NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      };
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}${basePath}/profile/`,
      },
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }, []);

  const linkEmulatorId = useCallback(
    async (value: string): Promise<AuthResult> => {
      if (!user) return { ok: false, error: "Сначала войдите в профиль." };
      const clean = normalizeAccountId(value);
      if (!/^[A-Za-z0-9._-]{3,64}$/.test(clean)) {
        return {
          ok: false,
          error: "ID WinScaler: 3–64 символа, латиница, цифры, точка, дефис или _.",
        };
      }
      if (user.provider === "google") {
        const supabase = getSupabase();
        if (supabase) {
          const { error } = await supabase.auth.updateUser({
            data: { emulator_id: clean },
          });
          if (error) return { ok: false, error: error.message };
        }
      }
      const next = { ...user, emulatorId: clean };
      writeJson(KEYS.session, next);
      setUser(next);
      pushToast("ID WinScaler привязан к профилю");
      return { ok: true };
    },
    [pushToast, user],
  );

  const logout = useCallback(() => {
    void getSupabase()?.auth.signOut();
    if (typeof window !== "undefined") window.localStorage.removeItem(KEYS.session);
    setUser(null);
    pushToast("Вы вышли из аккаунта", "info");
  }, [pushToast]);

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

  const recordView = useCallback((testId: string) => {
    if (typeof window === "undefined" || !testId) return;
    const sessionKey = `gamebench:view:${testId}`;
    try {
      if (window.sessionStorage.getItem(sessionKey)) return;
      window.sessionStorage.setItem(sessionKey, "1");
    } catch {
      // Private mode can block sessionStorage; count the visit this time.
    }
    setTestViews((current) => {
      const next = { ...current, [testId]: (current[testId] ?? 0) + 1 };
      writeJson(KEYS.testViews, next);
      return next;
    });
  }, []);

  const getViewCount = useCallback(
    (testId: string, base = 0) => base + (testViews[testId] ?? 0),
    [testViews],
  );

  const getTestReaction = useCallback(
    (testId: string): TestReaction | null => {
      if (!user) return null;
      return testReactions[testId]?.[user.id] ?? null;
    },
    [testReactions, user],
  );

  const getTestReactionCounts = useCallback(
    (testId: string) => {
      const values = Object.values(testReactions[testId] ?? {});
      return {
        likes: values.filter((value) => value === "like").length,
        dislikes: values.filter((value) => value === "dislike").length,
      };
    },
    [testReactions],
  );

  const setTestReaction = useCallback(
    (testId: string, value: TestReaction): ReactionResult => {
      if (!user) {
        return {
          ok: false,
          active: null,
          error: "Войдите в профиль, чтобы оценивать отчёты.",
        };
      }
      const existing = testReactions[testId]?.[user.id] ?? null;
      const active = existing === value ? null : value;
      setTestReactions((current) => {
        const reactions = { ...(current[testId] ?? {}) };
        if (active) reactions[user.id] = active;
        else delete reactions[user.id];
        const next = { ...current };
        if (Object.keys(reactions).length) next[testId] = reactions;
        else delete next[testId];
        writeJson(KEYS.testReactions, next);
        return next;
      });
      return { ok: true, active };
    },
    [testReactions, user],
  );

  const myLikes = useMemo(() => {
    if (!user) return [];
    return Object.entries(testReactions)
      .filter(([, reactions]) => reactions[user.id] === "like")
      .map(([testId]) => testId);
  }, [testReactions, user]);

  const myDislikes = useMemo(() => {
    if (!user) return [];
    return Object.entries(testReactions)
      .filter(([, reactions]) => reactions[user.id] === "dislike")
      .map(([testId]) => testId);
  }, [testReactions, user]);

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
      googleLogin,
      linkEmulatorId,
      logout,
      userPresets,
      addPreset,
      presetRatings,
      ratePreset,
      favorites,
      toggleFavorite,
      isFavorite,
      testViews,
      recordView,
      getViewCount,
      myLikes,
      myDislikes,
      getTestReaction,
      getTestReactionCounts,
      setTestReaction,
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
      googleLogin,
      linkEmulatorId,
      logout,
      userPresets,
      addPreset,
      presetRatings,
      ratePreset,
      favorites,
      toggleFavorite,
      isFavorite,
      testViews,
      recordView,
      getViewCount,
      myLikes,
      myDislikes,
      getTestReaction,
      getTestReactionCounts,
      setTestReaction,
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
