import { cn } from "./ui";

/**
 * Dependency-free SVG charts for the dashboards.
 * They are plain server components (no client JS) and print crisply.
 */

const PALETTE = {
  navy: "#4c1d95",
  violet: "#7c3aed",
  fuchsia: "#d946ef",
  amber: "#f59e0b",
  emerald: "#059669",
  rose: "#e11d48",
  sky: "#0284c7",
  muted: "#b9b2d6",
} as const;

export type ChartTone = keyof typeof PALETTE;

/* --------------------------------- Line ---------------------------------- */

export function TrendChart({
  points,
  min = 60,
  max = 100,
  height = 170,
  suffix = "%",
  tone = "navy",
}: {
  points: { label: string; value: number }[];
  min?: number;
  max?: number;
  height?: number;
  suffix?: string;
  tone?: ChartTone;
}) {
  if (points.length === 0) return null;

  const width = 420;
  const padX = 26;
  const padTop = 18;
  const padBottom = 26;
  const usableW = width - padX * 2;
  const usableH = height - padTop - padBottom;
  const span = Math.max(max - min, 1);

  const coords = points.map((point, index) => {
    const x = padX + (points.length === 1 ? usableW / 2 : (index / (points.length - 1)) * usableW);
    const ratio = (Math.min(Math.max(point.value, min), max) - min) / span;
    const y = padTop + usableH - ratio * usableH;
    return { ...point, x, y };
  });

  const line = coords.map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`).join(" ");
  const area = `${line} L${coords[coords.length - 1].x},${padTop + usableH} L${coords[0].x},${padTop + usableH} Z`;
  const stroke = PALETTE[tone];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Trend chart: ${points.map((p) => `${p.label} ${p.value}${suffix}`).join(", ")}`}
      className="w-full"
      style={{ maxHeight: height + 10 }}
    >
      <defs>
        <linearGradient id={`trend-${tone}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {[0, 0.5, 1].map((tick) => {
        const y = padTop + usableH - tick * usableH;
        const value = Math.round(min + tick * span);
        return (
          <g key={tick}>
            <line x1={padX} x2={width - padX} y1={y} y2={y} stroke="#e4e0ef" strokeWidth="1" />
            <text x={padX - 6} y={y + 3} textAnchor="end" fontSize="8" fill="#8a82a8">
              {value}
            </text>
          </g>
        );
      })}

      <path d={area} fill={`url(#trend-${tone})`} />
      <path d={line} fill="none" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />

      {coords.map((point) => (
        <g key={point.label}>
          <circle cx={point.x} cy={point.y} r="3.4" fill="#fff" stroke={stroke} strokeWidth="2" />
          <text x={point.x} y={point.y - 8} textAnchor="middle" fontSize="8.5" fill="#3c3557" fontWeight="600">
            {point.value}
            {suffix}
          </text>
          <text x={point.x} y={height - 8} textAnchor="middle" fontSize="8.5" fill="#6b6480">
            {point.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* -------------------------------- Donut ---------------------------------- */

export function DonutChart({
  segments,
  size = 148,
  thickness = 16,
  centerLabel,
  centerValue,
}: {
  segments: { label: string; value: number; tone: ChartTone }[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string;
}) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex items-center gap-4">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full -rotate-90" aria-hidden>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#f1eefb" strokeWidth={thickness} />
          {total > 0 &&
            segments.map((segment) => {
              const length = (segment.value / total) * circumference;
              const dash = `${length} ${circumference - length}`;
              const circle = (
                <circle
                  key={segment.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={PALETTE[segment.tone]}
                  strokeWidth={thickness}
                  strokeDasharray={dash}
                  strokeDashoffset={-offset}
                  strokeLinecap="butt"
                />
              );
              offset += length;
              return circle;
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-serif text-xl leading-none text-navy">{centerValue ?? total}</span>
          {centerLabel ? (
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
              {centerLabel}
            </span>
          ) : null}
        </div>
      </div>

      <ul className="min-w-0 flex-1 space-y-1.5 text-sm">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2">
              <span
                aria-hidden
                className="h-2.5 w-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: PALETTE[segment.tone] }}
              />
              <span className="truncate text-muted">{segment.label}</span>
            </span>
            <span className="shrink-0 font-semibold text-ink">{segment.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------ Horizontal ------------------------------- */

export function HBars({
  items,
  suffix = "",
}: {
  items: { label: string; value: number; caption?: string; tone?: ChartTone }[];
  suffix?: string;
}) {
  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.label}>
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span className="truncate font-medium text-ink">{item.label}</span>
            <span className="shrink-0 text-xs text-muted">
              {item.value}
              {suffix}
              {item.caption ? <span className="ml-1.5 text-[11px]">{item.caption}</span> : null}
            </span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-page">
            <div
              className={cn("h-full rounded-full")}
              style={{
                width: `${Math.max((item.value / max) * 100, 3)}%`,
                backgroundColor: PALETTE[item.tone ?? "navy"],
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
