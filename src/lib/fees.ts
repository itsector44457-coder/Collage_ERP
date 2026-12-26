"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { INSTITUTION, TOTAL_FEE } from "./data";
import type { FeeRecord, FeeTxn } from "./types";

/**
 * Live fee collection.
 *
 * The seeded ledger in `data.ts` belongs to the first academic session
 * (`INSTITUTION.academicYear`). Every payment recorded after that — by the
 * accounts desk or by a student on the portal — is stored here, tagged with the
 * session it belongs to. A new session therefore starts with a fresh
 * all-inclusive demand and none of the old sessions' receipts are counted.
 */

export interface FeePayment {
  date: string;
  amount: number;
  mode: string;
  ref: string;
  session: string;
  note?: string;
  by?: string;
}

interface FeesState {
  payments: Record<string, FeePayment[]>;
}

const STORAGE_KEY = "esg.fees.v1";
export const SEED_SESSION = INSTITUTION.academicYear;

export const PAYMENT_MODES = ["UPI", "Card", "Net banking", "Cash (Counter)", "Cheque", "Scholarship adjustment"] as const;

const EMPTY: FeesState = { payments: {} };
const listeners = new Set<() => void>();
let current: FeesState | null = null;

function normalise(raw: unknown): FeesState {
  const input = (raw ?? {}) as Partial<FeesState>;
  const payments: Record<string, FeePayment[]> = {};
  if (input.payments && typeof input.payments === "object") {
    for (const [studentId, list] of Object.entries(input.payments)) {
      if (!Array.isArray(list)) continue;
      payments[studentId] = list
        .filter((item) => item && typeof item === "object")
        .map((item) => {
          const payment = item as Partial<FeePayment>;
          return {
            date: typeof payment.date === "string" ? payment.date : new Date().toISOString().slice(0, 10),
            amount: Number(payment.amount) || 0,
            mode: typeof payment.mode === "string" ? payment.mode : "Cash (Counter)",
            ref: typeof payment.ref === "string" ? payment.ref : "RCPT-000000",
            session: typeof payment.session === "string" ? payment.session : SEED_SESSION,
            note: typeof payment.note === "string" ? payment.note : undefined,
            by: typeof payment.by === "string" ? payment.by : undefined,
          };
        });
    }
  }
  return { payments };
}

function read(): FeesState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return normalise(JSON.parse(raw));
  } catch {
    return EMPTY;
  }
}

function persist(next: FeesState): void {
  current = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage blocked — collections stay in memory for this visit */
    }
  }
  listeners.forEach((listener) => listener());
}

function getSnapshot(): FeesState {
  if (current === null) current = read();
  return current;
}

function getServerSnapshot(): FeesState {
  return EMPTY;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function receiptNumber(): string {
  return `RCPT${String(Date.now()).slice(-8)}`;
}

/** Record a payment for the current session. */
export function collectPayment({
  studentId,
  amount,
  mode,
  session,
  note,
  by,
}: {
  studentId: string;
  amount: number;
  mode: string;
  session: string;
  note?: string;
  by?: string;
}): FeePayment {
  const snapshot = getSnapshot();
  const payment: FeePayment = {
    date: new Date().toISOString().slice(0, 10),
    amount: Math.max(0, Math.round(amount)),
    mode,
    ref: receiptNumber(),
    session,
    note: note?.trim() || undefined,
    by,
  };
  persist({
    ...snapshot,
    payments: {
      ...snapshot.payments,
      [studentId]: [...(snapshot.payments[studentId] ?? []), payment],
    },
  });
  return payment;
}

export function removePayment(studentId: string, ref: string): void {
  const snapshot = getSnapshot();
  const list = (snapshot.payments[studentId] ?? []).filter((payment) => payment.ref !== ref);
  const payments = { ...snapshot.payments };
  if (list.length === 0) delete payments[studentId];
  else payments[studentId] = list;
  persist({ ...snapshot, payments });
}

export function resetFeeStore(): void {
  persist(EMPTY);
}

export function useFeeStore() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const allPayments = useMemo(
    () =>
      Object.values(state.payments)
        .flat()
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state],
  );

  const paymentsFor = useCallback(
    (studentId: string, session: string) =>
      (state.payments[studentId] ?? [])
        .filter((payment) => payment.session === session)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state],
  );

  const entries = useMemo(
    () =>
      Object.entries(state.payments)
        .flatMap(([studentId, list]) => list.map((payment) => ({ studentId, payment })))
        .sort((a, b) => b.payment.date.localeCompare(a.payment.date)),
    [state],
  );

  return { payments: state.payments, allPayments, entries, paymentsFor };
}

export interface FeeAccount {
  total: number;
  paid: number;
  due: number;
  status: FeeRecord["status"];
  transactions: FeeTxn[];
}

function statusOf(paid: number, total: number, isSeedSession: boolean, dueDate?: string): FeeRecord["status"] {
  if (paid >= total) return "Paid";
  if (paid > 0) return "Partial";
  if (isSeedSession && dueDate) {
    return new Date(dueDate).getTime() < Date.now() ? "Overdue" : "Pending";
  }
  return "Pending";
}

/**
 * Session-wise fee account for one student.
 * Only the seeded session counts the transactions that came with the demo data.
 */
export function feeAccount({
  base,
  payments,
  session,
}: {
  base?: FeeRecord;
  payments: FeePayment[];
  session: string;
}): FeeAccount {
  const isSeedSession = session === SEED_SESSION;
  const total = isSeedSession ? (base?.total ?? TOTAL_FEE) : TOTAL_FEE;
  const seeded = isSeedSession && base ? base.transactions : [];
  const transactions = [
    ...seeded.map((txn) => ({ ...txn })),
    ...payments
      .filter((payment) => payment.session === session)
      .map((payment): FeeTxn => ({
        date: payment.date,
        amount: payment.amount,
        mode: payment.mode,
        ref: payment.ref,
      })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const paid = transactions.reduce((sum, txn) => sum + txn.amount, 0);
  const due = Math.max(0, total - paid);

  return {
    total,
    paid,
    due,
    status: statusOf(paid, total, isSeedSession, base?.dueDate),
    transactions,
  };
}
