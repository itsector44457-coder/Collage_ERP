import Link from "next/link";
import type { ReactNode } from "react";

export function cn(...values: (string | false | null | undefined)[]): string {
  return values.filter(Boolean).join(" ");
}

/* ----------------------------- Layout blocks ----------------------------- */

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-md border border-line bg-surface shadow-[0_1px_2px_rgba(16,35,52,0.04)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SectionCard({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line bg-surface px-4 py-3 sm:px-5">
        <div>
          <h2 className="text-sm font-semibold tracking-wide text-navy uppercase">
            {title}
          </h2>
          {description ? (
            <p className="mt-1 text-sm text-muted">{description}</p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className={cn("px-4 py-4 sm:px-5", bodyClassName)}>{children}</div>
    </Card>
  );
}

export function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  actions,
}: {
  title: string;
  subtitle?: string;
  breadcrumbs?: { label: string; href?: string }[];
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 border-b border-line pb-4">
      {breadcrumbs && breadcrumbs.length > 0 ? (
        <nav aria-label="Breadcrumb" className="no-print mb-2 flex flex-wrap items-center gap-1 text-xs text-muted">
          {breadcrumbs.map((crumb, index) => (
            <span key={`${crumb.label}-${index}`} className="flex items-center gap-1">
              {index > 0 ? <span aria-hidden>/</span> : null}
              {crumb.href ? (
                <Link href={crumb.href} className="hover:text-navy hover:underline">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-ink">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title text-2xl font-bold text-navy sm:text-3xl">{title}</h1>
          {subtitle ? <p className="mt-1 max-w-3xl text-sm text-muted">{subtitle}</p> : null}
        </div>
        {actions ? <div className="no-print flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}

/* -------------------------------- Feedback ------------------------------- */

const TONES = {
  neutral: "border-line bg-page text-ink",
  info: "border-sky-200 bg-sky-50 text-sky-800",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  danger: "border-rose-200 bg-rose-50 text-rose-800",
  navy: "border-navy/20 bg-navy/5 text-navy",
} as const;

export type Tone = keyof typeof TONES;

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: Tone;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border px-1.5 py-0.5 text-xs font-medium whitespace-nowrap",
        TONES[tone],
      )}
    >
      {children}
    </span>
  );
}

export function statusTone(status: string): Tone {
  switch (status) {
    case "Paid":
    case "Active":
    case "Completed":
      return "success";
    case "Partial":
    case "Ongoing":
    case "On Leave":
      return "warning";
    case "Overdue":
    case "Detained":
      return "danger";
    case "Passed out":
      return "navy";
    case "Pending":
    case "Scheduled":
      return "info";
    default:
      return "neutral";
  }
}

export function Progress({
  value,
  tone = "navy",
  showLabel = false,
}: {
  value: number;
  tone?: "navy" | "success" | "warning" | "danger" | "saffron";
  showLabel?: boolean;
}) {
  const fill = {
    navy: "bg-navy",
    success: "bg-emerald-600",
    warning: "bg-amber-500",
    danger: "bg-rose-600",
    saffron: "bg-saffron",
  }[tone];

  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-full min-w-16 overflow-hidden rounded-full bg-line">
        <div
          className={cn("h-full rounded-full", fill)}
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>
      {showLabel ? (
        <span className="w-12 text-right text-xs font-medium text-ink">{value}%</span>
      ) : null}
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded border border-dashed border-line bg-page/60 px-4 py-10 text-center">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="mt-1 text-sm text-muted">{description}</p>
    </div>
  );
}

/* --------------------------------- Tables -------------------------------- */

export interface TableColumn {
  label: string;
  align?: "left" | "right" | "center";
  className?: string;
}

export function DataTable({
  columns,
  rows,
  empty = "No records found.",
  footer,
}: {
  columns: TableColumn[];
  rows: ReactNode[][];
  empty?: string;
  footer?: ReactNode;
}) {
  if (rows.length === 0) {
    return <EmptyState title="Nothing to show" description={empty} />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line bg-page">
            {columns.map((column) => (
              <th
                key={column.label}
                scope="col"
                className={cn(
                  "px-3 py-2.5 text-xs font-semibold tracking-wide text-navy uppercase",
                  column.align === "right" && "text-right",
                  column.align === "center" && "text-center",
                  !column.align && "text-left",
                  column.className,
                )}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className="border-b border-line/70 last:border-0 hover:bg-page/70"
            >
              {row.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  className={cn(
                    "px-3 py-2.5 align-middle text-ink",
                    columns[cellIndex]?.align === "right" && "text-right",
                    columns[cellIndex]?.align === "center" && "text-center",
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {footer ? (
          <tfoot>
            <tr className="border-t border-line bg-page/70">
              <td colSpan={columns.length} className="px-3 py-2.5 text-sm text-muted">
                {footer}
              </td>
            </tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );

  return (
    <nav
      aria-label="Pagination"
      className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm"
    >
      <p className="text-muted">
        Page {page} of {totalPages}
      </p>
      <div className="flex items-center gap-1">
        {page > 1 ? (
          <Link
            href={hrefFor(page - 1)}
            className="rounded border border-line bg-surface px-2.5 py-1 text-ink hover:bg-page"
          >
            Previous
          </Link>
        ) : null}
        {pages.map((p, index) => {
          const previous = pages[index - 1];
          const gap = previous && p - previous > 1;
          return (
            <span key={p} className="flex items-center gap-1">
              {gap ? <span className="px-1 text-muted">…</span> : null}
              <Link
                href={hrefFor(p)}
                aria-current={p === page ? "page" : undefined}
                className={cn(
                  "min-w-8 rounded border px-2.5 py-1 text-center",
                  p === page
                    ? "border-navy bg-navy font-semibold text-white"
                    : "border-line bg-surface text-ink hover:bg-page",
                )}
              >
                {p}
              </Link>
            </span>
          );
        })}
        {page < totalPages ? (
          <Link
            href={hrefFor(page + 1)}
            className="rounded border border-line bg-surface px-2.5 py-1 text-ink hover:bg-page"
          >
            Next
          </Link>
        ) : null}
      </div>
    </nav>
  );
}

/* --------------------------------- Stats --------------------------------- */

const STAT_ACCENT = {
  navy: "border-l-navy",
  saffron: "border-l-saffron",
  green: "border-l-flag-green",
  danger: "border-l-rose-600",
} as const;

export function StatCard({
  label,
  value,
  hint,
  accent = "navy",
  footer,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  accent?: keyof typeof STAT_ACCENT;
  footer?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-md border border-line border-l-4 bg-surface px-4 py-3 shadow-[0_1px_2px_rgba(16,35,52,0.04)]",
        STAT_ACCENT[accent],
      )}
    >
      <p className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</p>
      <p className="page-title mt-1 text-2xl font-bold text-ink">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-muted">{hint}</p> : null}
      {footer ? <div className="mt-2">{footer}</div> : null}
    </div>
  );
}

/* --------------------------------- Misc ---------------------------------- */

export function KeyValue({
  items,
  columns = 2,
}: {
  items: { label: string; value: ReactNode }[];
  columns?: 1 | 2 | 3;
}) {
  const grid = {
    1: "sm:grid-cols-1",
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-3",
  }[columns];

  return (
    <dl className={cn("grid grid-cols-1 gap-x-6 gap-y-3", grid)}>
      {items.map((item) => (
        <div key={item.label} className="border-b border-line/60 pb-2">
          <dt className="text-xs font-medium tracking-wide text-muted uppercase">
            {item.label}
          </dt>
          <dd className="mt-0.5 text-sm text-ink">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function InlineNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded border border-line bg-page px-3 py-2 text-xs text-muted">
      {children}
    </p>
  );
}
