"use client";

import type { ReactNode } from "react";
import { cn } from "@/components/ui";

/* Small form kit shared by the add/edit dialogs. */

const INPUT =
  "h-9 w-full rounded border border-line bg-surface px-2 text-sm text-ink placeholder:text-muted/70 focus:border-navy focus:ring-1 focus:ring-navy focus:outline-none";

export function Field({
  label,
  children,
  hint,
  className,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
  className?: string;
}) {
  return (
    <label className={cn("flex flex-col gap-1", className)}>
      <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">
        {label}
      </span>
      {children}
      {hint ? <span className="text-[11px] text-muted">{hint}</span> : null}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(INPUT, props.className)} />;
}

export function SelectInput(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn(INPUT, props.className)} />;
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "min-h-24 w-full rounded border border-line bg-surface px-2 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-navy focus:ring-1 focus:ring-navy focus:outline-none",
        props.className,
      )}
    />
  );
}

export function Modal({
  title,
  description,
  onClose,
  children,
  footer,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-navy-dark/50 p-4 sm:p-8">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-2xl rounded-md border border-line bg-surface shadow-xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-line bg-page px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-ink">{title}</h2>
            {description ? <p className="mt-0.5 text-xs text-muted">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded border border-line bg-surface px-2 py-0.5 text-xs font-semibold text-muted hover:bg-page"
          >
            ✕
          </button>
        </div>
        <div className="px-4 py-4">{children}</div>
        {footer ? (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-page px-4 py-3">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export const PRIMARY_BUTTON =
  "rounded bg-navy px-3 py-2 text-sm font-semibold text-white hover:bg-navy-dark";
export const SECONDARY_BUTTON =
  "rounded border border-line bg-surface px-3 py-2 text-sm text-ink hover:bg-page";
export const DANGER_BUTTON =
  "rounded border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100";
export const LINK_BUTTON =
  "rounded border border-line bg-surface px-2 py-1 text-xs font-semibold text-navy hover:bg-page";
