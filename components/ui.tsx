import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { asset } from "@/lib/asset";
import { STATUS_META, formatDate, optionalNumber, statusFromFps, cn } from "@/lib/utils";
import type { CompatibilityStatus, Game, Preset, Test } from "@/lib/types";

export function StatusPill({
  status,
  compact = false,
}: {
  status: CompatibilityStatus;
  compact?: boolean;
}) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn("status-pill", compact && "status-pill-compact")}
      style={{ color: meta.color, background: meta.soft, borderColor: `${meta.color}33` }}
    >
      <i style={{ background: meta.color }} />
      {compact ? meta.short : meta.label}
    </span>
  );
}

export function Ring({
  value,
  size = 76,
  stroke = 7,
  color = "#e7b96a",
  label,
  suffix = "",
  className,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  label?: string;
  suffix?: string;
  className?: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const safe = Math.max(0, Math.min(100, value));
  const dash = (safe / 100) * circumference;
  return (
    <div
      className={cn("ring", className)}
      style={{ width: size, height: size }}
      aria-label={`${label ?? "Совместимость"}: ${Math.round(safe)}%`}
    >
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ filter: `drop-shadow(0 0 8px ${color}55)` }}
        />
      </svg>
      <span className="ring-value" style={{ color }}>
        {Math.round(safe)}
        {suffix}
      </span>
      {label ? <span className="ring-label">{label}</span> : null}
    </div>
  );
}

export function GameCover({
  src,
  alt,
  className,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div className={cn("cover", className)}>
      <img
        src={asset(src)}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        draggable={false}
      />
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
      {action ? <div className="section-action">{action}</div> : null}
    </div>
  );
}

export function TextLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link className={cn("text-link", className)} href={href}>
      {children}
      <ArrowUpRight size={15} aria-hidden="true" />
    </Link>
  );
}

export function Tag({
  children,
  tone,
}: {
  children: ReactNode;
  tone?: "gold" | "green" | "blue" | "muted";
}) {
  return <span className={cn("tag", tone && `tag-${tone}`)}>{children}</span>;
}

export function StatCard({
  value,
  label,
  hint,
}: {
  value: string;
  label: string;
  hint?: string;
}) {
  return (
    <div className="stat-card">
      <strong>{value}</strong>
      <span>{label}</span>
      {hint ? <small>{hint}</small> : null}
    </div>
  );
}

export function DemoBadge() {
  return <span className="demo-badge">Демо</span>;
}

export function GameCard({ game, compact = false }: { game: Game; compact?: boolean }) {
  const meta = STATUS_META[game.status];
  return (
    <Link className={cn("game-card glass-card", compact && "game-card-compact")} href={`/games/${game.slug}`}>
      <div className="game-card-cover">
        <GameCover src={game.cover} alt={game.title} />
        <div className="game-card-shade" />
        <StatusPill status={game.status} compact />
        <div className="game-score">
          <Ring value={game.score} size={compact ? 54 : 64} stroke={5} color={meta.color} suffix="%" />
        </div>
      </div>
      <div className="game-card-body">
        <div>
          <h3>{game.title}</h3>
          <p>
            Windows · {game.genre} · {game.year}
          </p>
        </div>
        <span className="game-card-id">{game.id}</span>
      </div>
      {!compact ? (
        <div className="game-card-foot">
          <span>{game.reports} отчётов</span>
          <span>{game.devices} устройств</span>
        </div>
      ) : null}
    </Link>
  );
}

export function TestCard({
  test,
  href,
  local = false,
}: {
  test: Test;
  href?: string;
  local?: boolean;
}) {
  const shot = test.screenshots[0] ?? test.cover;
  return (
    <Link className="test-card glass-card" href={href ?? `/tests/${test.id}`}>
      <div className="test-card-cover">
        <img src={asset(shot)} alt={`Скриншот ${test.game}`} loading="lazy" />
        <div className="test-card-shade" />
        <StatusPill status={statusFromFps(test.fpsAvg)} compact />
        {local ? (
          <span className="demo-badge" style={{ color: "#5aa7ff" }}>
            Локальный
          </span>
        ) : test.demo ? (
          <DemoBadge />
        ) : (
          <span className="real-badge">Проверенный отчёт</span>
        )}
      </div>
      <div className="test-card-body">
        <div className="test-card-title">
          <div>
            <h3>{test.game}</h3>
            <p>{test.device}</p>
          </div>
          <span className="fps-big">
            {test.fpsAvg}
            <small>FPS</small>
          </span>
        </div>
        <div className="test-card-metrics">
          <span>
            <small>1% low</small>
            <b>{test.fpsLow1}</b>
          </span>
          <span>
            <small>Темп.</small>
            <b>{optionalNumber(test.temp, "°")}</b>
          </span>
          <span>
            <small>Winlator</small>
            <b>{test.winlatorVersion}</b>
          </span>
        </div>
        <div className="test-card-meta">
          <span>{test.author}</span>
          <span>{formatDate(test.date)}</span>
        </div>
      </div>
    </Link>
  );
}

export function PresetCard({
  preset,
  href,
  local = false,
}: {
  preset: Preset;
  href?: string;
  local?: boolean;
}) {
  return (
    <Link className="preset-card glass-card" href={href ?? `/presets/${preset.id}`}>
      <div className="preset-card-cover">
        <GameCover src={preset.cover} alt={preset.game} />
        <div className="preset-card-shade" />
        <span className="preset-fps">
          {typeof preset.confirmedFps === "number"
            ? `${preset.confirmedFps} FPS`
            : "FPS не подтверждён"}
        </span>
        <span className="preset-version">v{preset.version}</span>
        {local ? <span className="demo-badge">Моя конфигурация</span> : null}
      </div>
      <div className="preset-card-body">
        <span className="preset-game">{preset.game}</span>
        <h3>{preset.title}</h3>
        <p>{preset.device} · {preset.cpu}</p>
        <div className="preset-specs">
          <span>Winlator {preset.winlatorVersion}</span>
          <span>{preset.wine}</span>
          <span>{preset.driver}</span>
          <span>{preset.dxvk} · {preset.vkd3d}</span>
          <span>{preset.containerResolution}</span>
        </div>
        <div className="preset-card-foot">
          <span>★ {preset.rating.toFixed(1)}</span>
          <span>{preset.downloads.toLocaleString("ru-RU")} скачиваний</span>
        </div>
        <div className="preset-author">Автор: {preset.author}</div>
      </div>
    </Link>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="skeleton-grid">
      {Array.from({ length: count }, (_, index) => (
        <div className="skeleton-card glass-card" key={index}>
          <div className="skeleton skeleton-cover" />
          <div className="skeleton-lines">
            <span className="skeleton" />
            <span className="skeleton skeleton-short" />
            <span className="skeleton skeleton-tiny" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state glass-card">
      <span className="empty-mark">◇</span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

export function ProgressBar({
  value,
  color = "#e7b96a",
  style,
}: {
  value: number;
  color?: string;
  style?: CSSProperties;
}) {
  return (
    <span className="progress-track" style={style}>
      <span
        className="progress-fill"
        style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }}
      />
    </span>
  );
}
