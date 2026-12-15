import type { CompatibilityStatus } from "./types";

export const STATUS_META: Record<
  CompatibilityStatus,
  { label: string; short: string; color: string; soft: string }
> = {
  playable: {
    label: "Играбельно",
    short: "Играбельно",
    color: "#52d68a",
    soft: "rgba(82, 214, 138, 0.14)",
  },
  ingame: {
    label: "В игре",
    short: "В игре",
    color: "#5aa7ff",
    soft: "rgba(90, 167, 255, 0.14)",
  },
  problems: {
    label: "Работает с проблемами",
    short: "С проблемами",
    color: "#ffb3b3",
    soft: "rgba(255, 107, 107, 0.12)",
  },
  menu: {
    label: "Только меню",
    short: "Меню",
    color: "#ff8a8a",
    soft: "rgba(255, 107, 107, 0.16)",
  },
  broken: {
    label: "Не запускается",
    short: "Не запускается",
    color: "#ff6b6b",
    soft: "rgba(255, 107, 107, 0.14)",
  },
  unknown: {
    label: "Нет подтверждённых тестов",
    short: "Нет тестов",
    color: "#a6b5c2",
    soft: "rgba(166, 181, 194, 0.12)",
  },
};

export function statusLabel(status: CompatibilityStatus): string {
  return STATUS_META[status].label;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("ru-RU").format(value);
}

export function formatCompact(value: number): string {
  return new Intl.NumberFormat("ru-RU", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)} сек`;
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  return rest ? `${minutes} мин ${rest} с` : `${minutes} мин`;
}

export function formatDate(value: string): string {
  const date = new Date(value.includes("T") ? value : `${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function normalizeAccountId(value?: string | null): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

export function temperatureTone(temp?: number): string {
  if (typeof temp !== "number") return "#778a98";
  if (temp >= 80) return "#ff6b6b";
  if (temp >= 70) return "#ffffff";
  return "#52d68a";
}

export function optionalNumber(value?: number, suffix = ""): string {
  return typeof value === "number" && Number.isFinite(value) ? `${value}${suffix}` : "—";
}

export function statusFromFps(avg: number): CompatibilityStatus {
  if (avg >= 55) return "playable";
  if (avg >= 34) return "ingame";
  if (avg >= 22) return "problems";
  if (avg >= 12) return "menu";
  return "broken";
}
