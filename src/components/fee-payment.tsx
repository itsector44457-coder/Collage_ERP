"use client";

import { useState } from "react";

export function FeePayment({ total, paid }: { total: number; paid: number }) {
  const [amountPaid, setAmountPaid] = useState(paid);
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState<{ ref: string; amount: number; date: string } | null>(
    null,
  );

  const outstanding = Math.max(0, total - amountPaid);
  const percent = Math.round((amountPaid / total) * 100);

  function pay() {
    if (outstanding <= 0) return;
    setProcessing(true);
    const amount = outstanding;
    window.setTimeout(() => {
      const ref = `TXN${Math.floor(100000 + Math.random() * 899999)}`;
      const date = new Date().toISOString().slice(0, 10);
      setAmountPaid((current) => current + amount);
      setReceipt({ ref, amount, date });
      setProcessing(false);
    }, 700);
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded border border-line bg-page px-2 py-2">
          <p className="text-[11px] tracking-wide text-muted uppercase">Demand</p>
          <p className="text-sm font-semibold text-ink">₹{total.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded border border-line bg-page px-2 py-2">
          <p className="text-[11px] tracking-wide text-muted uppercase">Paid</p>
          <p className="text-sm font-semibold text-emerald-700">
            ₹{amountPaid.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded border border-line bg-page px-2 py-2">
          <p className="text-[11px] tracking-wide text-muted uppercase">Due</p>
          <p className="text-sm font-semibold text-rose-700">
            ₹{outstanding.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-line">
        <div
          className={outstanding === 0 ? "h-full bg-emerald-600" : "h-full bg-navy"}
          style={{ width: `${Math.min(100, percent)}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-muted">{percent}% of the semester fee cleared</p>

      {receipt ? (
        <div
          role="status"
          className="mt-3 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
        >
          Payment of ₹{receipt.amount.toLocaleString("en-IN")} received. Receipt{" "}
          <strong>{receipt.ref}</strong> dated {receipt.date}. A confirmation has been sent to your
          registered email.
        </div>
      ) : null}

      <button
        type="button"
        onClick={pay}
        disabled={outstanding <= 0 || processing}
        className="mt-3 w-full rounded bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-dark disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
      >
        {processing
          ? "Processing payment…"
          : outstanding <= 0
            ? "No dues pending"
            : `Pay ₹${outstanding.toLocaleString("en-IN")} online (demo)`}
      </button>
      <p className="mt-2 text-center text-[11px] text-muted">
        Demo gateway · UPI, net banking and debit cards · No real transaction takes place
      </p>
    </div>
  );
}
