"use client";

import { usePathname, useRouter } from "next/navigation";
import { useRef } from "react";
import { cn } from "./ui";

export interface FilterField {
  name: string;
  label: string;
  kind?: "text" | "select";
  placeholder?: string;
  options?: { value: string; label: string }[];
}

/**
 * Server-friendly filter bar. Values are submitted as query parameters,
 * so every list page stays shareable and bookmarkable.
 */
export function FilterBar({
  fields,
  defaults = {},
  className,
}: {
  fields: FilterField[];
  defaults?: Record<string, string | string[] | undefined>;
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const formRef = useRef<HTMLFormElement>(null);

  function apply() {
    const form = formRef.current;
    if (!form) return;
    const data = new FormData(form);
    const params = new URLSearchParams();
    data.forEach((value, key) => {
      const text = String(value).trim();
      if (text) params.set(key, text);
    });
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  function reset() {
    router.push(pathname);
  }

  return (
    <form
      ref={formRef}
      onSubmit={(event) => {
        event.preventDefault();
        apply();
      }}
      onChange={(event) => {
        if ((event.target as HTMLElement).tagName === "SELECT") apply();
      }}
      className={cn(
        "no-print mb-4 flex flex-wrap items-end gap-3 rounded-md border border-line bg-surface px-4 py-3",
        className,
      )}
    >
      {fields.map((field) => {
        const raw = defaults[field.name];
        const value = Array.isArray(raw) ? raw[0] : (raw ?? "");
        return (
          <label key={field.name} className="flex min-w-[9rem] flex-1 flex-col gap-1">
            <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">
              {field.label}
            </span>
            {field.kind === "select" ? (
              <select
                name={field.name}
                defaultValue={value}
                className="h-9 rounded border border-line bg-surface px-2 text-sm text-ink focus:border-navy focus:ring-1 focus:ring-navy focus:outline-none"
              >
                {field.options?.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="search"
                name={field.name}
                defaultValue={value}
                placeholder={field.placeholder}
                className="h-9 rounded border border-line bg-surface px-2 text-sm text-ink placeholder:text-muted/70 focus:border-navy focus:ring-1 focus:ring-navy focus:outline-none"
              />
            )}
          </label>
        );
      })}

      <div className="flex items-center gap-2">
        <button
          type="submit"
          className="h-9 rounded bg-navy px-4 text-sm font-semibold text-white hover:bg-navy-dark"
        >
          Apply
        </button>
        <button
          type="button"
          onClick={reset}
          className="h-9 rounded border border-line px-3 text-sm text-ink hover:bg-page"
        >
          Reset
        </button>
      </div>
    </form>
  );
}
