"use client";

import Link from "next/link";
import { useAcademic } from "@/lib/academic";
import { SEED_SESSION, useFeeStore } from "@/lib/fees";
import { inr } from "@/lib/format";

/** Banner on the ledger page pointing to the live collection desk. */
export function FeeDeskLink() {
  const { state } = useAcademic();
  const { entries } = useFeeStore();

  const sessionPayments = entries.filter((entry) => entry.payment.session === state.currentSession);
  const collected = sessionPayments.reduce((sum, entry) => sum + entry.payment.amount, 0);

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded border border-emerald-200 bg-emerald-50 px-3 py-2.5">
      <div>
        <p className="text-sm font-semibold text-emerald-900">
          Fee collection desk · session {state.currentSession}
        </p>
        <p className="mt-0.5 text-[11px] text-emerald-800">
          {sessionPayments.length} receipt(s) · {inr(collected)} collected this session.
          {state.currentSession !== SEED_SESSION
            ? ` The ledger below is the ${SEED_SESSION} snapshot; a fresh demand is open for this session.`
            : ""}
        </p>
      </div>
      <Link
        href="/admin/collection"
        className="rounded bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
      >
        Open collection desk
      </Link>
    </div>
  );
}
