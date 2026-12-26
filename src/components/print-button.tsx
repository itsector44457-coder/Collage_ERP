"use client";

export function PrintButton({
  label = "Print",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={
        className ??
        "no-print rounded border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-navy hover:bg-page"
      }
    >
      {label}
    </button>
  );
}
