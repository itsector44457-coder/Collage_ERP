/** Formatting helpers shared across the portal. */

export function inr(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function compactInr(value: number): string {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(2)} L`;
  return inr(value);
}

export function number(value: number): string {
  return new Intl.NumberFormat("en-IN").format(value);
}

/** 2026-12-26 -> 26 Dec 2026 */
export function prettyDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** 2026-12-26 -> 26/12/2026 (government form style) */
export function slashDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB");
}

export function ordinalYear(year: number): string {
  return ["1st", "2nd", "3rd", "4th"][year - 1] ?? `${year}th`;
}

export function attendanceTone(percent: number): "success" | "warning" | "danger" {
  if (percent >= 85) return "success";
  if (percent >= 75) return "warning";
  return "danger";
}
