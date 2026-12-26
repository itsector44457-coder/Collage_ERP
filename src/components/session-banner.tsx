"use client";

import Link from "next/link";
import { useAcademic } from "@/lib/academic";

/** Shows the live academic session and the last promotion run on the dashboard. */
export function SessionBanner() {
  const { state } = useAcademic();
  const last = state.history[0];

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded border border-navy/20 bg-navy/5 px-3 py-2.5">
      <div>
        <p className="text-sm font-semibold text-ink">
          Academic session {state.currentSession}
          <span className="ml-2 rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 uppercase">
            live
          </span>
        </p>
        <p className="mt-0.5 text-[11px] text-muted">
          {last
            ? `Last promotion ${last.at}: ${last.promoted} promoted, ${last.graduated} passed out, ${last.retained} retained (${last.fromSession} → ${last.toSession}).`
            : "Year-end promotion has not been run yet. Close the session when the university results are out."}
        </p>
      </div>
      <Link
        href="/admin/session"
        className="rounded bg-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-dark"
      >
        {last ? "Open promotion register" : "Run year-end promotion"}
      </Link>
    </div>
  );
}
