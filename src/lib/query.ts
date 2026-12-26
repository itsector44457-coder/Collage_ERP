export type SearchParams = Record<string, string | string[] | undefined>;

export function first(value: string | string[] | undefined, fallback = ""): string {
  if (Array.isArray(value)) return value[0] ?? fallback;
  return value ?? fallback;
}

export function pageNumber(value: string | string[] | undefined): number {
  const parsed = Number.parseInt(first(value, "1"), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

/** Preserve current filters while changing the page number. */
export function pageHref(
  base: string,
  params: SearchParams,
  page: number,
): string {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (key === "page") return;
    const text = first(value);
    if (text) query.set(key, text);
  });
  query.set("page", String(page));
  return `${base}?${query.toString()}`;
}

export function paginate<T>(items: T[], page: number, perPage: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const current = Math.min(page, totalPages);
  return {
    rows: items.slice((current - 1) * perPage, current * perPage),
    page: current,
    totalPages,
    total: items.length,
  };
}
