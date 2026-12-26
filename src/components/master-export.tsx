"use client";

import { useState } from "react";

type ExportState = "idle" | "busy" | "done" | "error";

/**
 * Downloads the whole dataset as a multi-sheet Excel workbook. The workbook
 * builder is imported on demand so the portal bundle stays small.
 */
export function MasterDataButton({
  variant = "primary",
  label = "Export master data (Excel)",
}: {
  variant?: "primary" | "outline";
  label?: string;
}) {
  const [state, setState] = useState<ExportState>("idle");
  const [message, setMessage] = useState("");

  const base =
    "inline-flex items-center gap-1.5 whitespace-nowrap rounded font-semibold transition disabled:opacity-60";
  const styles = {
    primary: `${base} bg-navy px-3 py-2 text-sm text-white hover:bg-navy-dark`,
    outline: `${base} border border-line bg-surface px-3 py-1.5 text-xs text-navy hover:bg-page`,
  }[variant];

  async function handleExport() {
    setState("busy");
    setMessage("");
    try {
      const { downloadMasterWorkbook, masterSheetSummary } = await import("@/lib/excel");
      const summary = masterSheetSummary();
      const filename = await downloadMasterWorkbook();
      setMessage(
        `${filename} · ${summary.sheets} sheets · ${summary.rows.toLocaleString("en-IN")} rows`,
      );
      setState("done");
    } catch {
      setMessage("Export failed. Please try again.");
      setState("error");
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleExport}
        disabled={state === "busy"}
        title="Download every record as one multi-sheet Excel workbook"
        className={styles}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M12 3v12" strokeLinecap="round" />
          <path d="M7 11l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 21h14" strokeLinecap="round" />
        </svg>
        {state === "busy" ? "Building workbook…" : label}
      </button>
      {message ? (
        <span
          className={`text-[11px] font-medium ${
            state === "error" ? "text-rose-700" : "text-emerald-700"
          }`}
        >
          {message}
        </span>
      ) : null}
    </div>
  );
}
