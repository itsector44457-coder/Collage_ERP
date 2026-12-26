"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

/**
 * Faculty leave register.
 *
 * Applications are recorded by the office (or by faculty on request), then
 * approved or rejected by the director. Everything is stored in this browser
 * (`esg.leave.v1`) so the register survives reloads like the rest of the demo.
 */

export const LEAVE_TYPES = ["Casual", "Sick", "Earned", "Maternity", "Official duty"] as const;
export type LeaveType = (typeof LEAVE_TYPES)[number];

export const LEAVE_STATUSES = ["Pending", "Approved", "Rejected"] as const;
export type LeaveStatus = (typeof LEAVE_STATUSES)[number];

export interface LeaveRecord {
  id: string;
  facultyId: string;
  facultyName: string;
  type: LeaveType;
  from: string;
  to: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  appliedOn: string;
  decidedOn?: string;
  decidedBy?: string;
  note?: string;
}

interface LeaveState {
  records: LeaveRecord[];
}

const STORAGE_KEY = "esg.leave.v1";

const today = () => new Date().toISOString().slice(0, 10);

const SEED: LeaveRecord[] = [
  {
    id: "leave-01",
    facultyId: "fac-09",
    facultyName: "Prof. Neha Saxena",
    type: "Sick",
    from: "2026-12-24",
    to: "2026-12-26",
    days: 3,
    reason: "Viral fever — medical certificate submitted at the office.",
    status: "Pending",
    appliedOn: "2026-12-23",
  },
  {
    id: "leave-02",
    facultyId: "fac-06",
    facultyName: "Ms. Ankita Sharma",
    type: "Casual",
    from: "2026-12-18",
    to: "2026-12-18",
    days: 1,
    reason: "Family function at Guna.",
    status: "Approved",
    appliedOn: "2026-12-16",
    decidedOn: "2026-12-17",
    decidedBy: "Director's office",
  },
];

const EMPTY: LeaveState = { records: SEED };
const listeners = new Set<() => void>();
let current: LeaveState | null = null;

function normalise(raw: unknown): LeaveState {
  const input = (raw ?? {}) as Partial<LeaveState>;
  const records = Array.isArray(input.records)
    ? (input.records as LeaveRecord[]).filter(
        (row) => row && typeof row.id === "string" && typeof row.facultyId === "string",
      )
    : SEED;
  return { records };
}

function read(): LeaveState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return normalise(JSON.parse(raw));
  } catch {
    return EMPTY;
  }
}

function persist(next: LeaveState): void {
  current = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage blocked — leave still shows for this visit */
    }
  }
  listeners.forEach((listener) => listener());
}

function getSnapshot(): LeaveState {
  if (current === null) current = read();
  return current;
}

function getServerSnapshot(): LeaveState {
  return EMPTY;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function resetLeave(): void {
  persist(EMPTY);
}

export function dayCount(from: string, to: string): number {
  const start = new Date(`${from}T00:00:00`).getTime();
  const end = new Date(`${to}T00:00:00`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 1;
  return Math.round((end - start) / 86_400_000) + 1;
}

export function useLeave() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const apply = useCallback(
    ({
      facultyId,
      facultyName,
      type,
      from,
      to,
      reason,
    }: {
      facultyId: string;
      facultyName: string;
      type: LeaveType;
      from: string;
      to: string;
      reason: string;
    }) => {
      const snapshot = getSnapshot();
      const record: LeaveRecord = {
        id: `leave-${Date.now().toString(36)}`,
        facultyId,
        facultyName,
        type,
        from,
        to,
        days: dayCount(from, to),
        reason: reason.trim(),
        status: "Pending",
        appliedOn: today(),
      };
      persist({ records: [record, ...snapshot.records] });
      return record;
    },
    [],
  );

  const decide = useCallback((id: string, status: LeaveStatus, note?: string) => {
    const snapshot = getSnapshot();
    persist({
      records: snapshot.records.map((row) =>
        row.id === id
          ? {
              ...row,
              status,
              note: note?.trim() || row.note,
              decidedOn: today(),
              decidedBy: "Director's office",
            }
          : row,
      ),
    });
  }, []);

  const remove = useCallback((id: string) => {
    const snapshot = getSnapshot();
    persist({ records: snapshot.records.filter((row) => row.id !== id) });
  }, []);

  const counts = useMemo(() => {
    const day = today();
    const onLeaveToday = state.records.filter(
      (row) => row.status === "Approved" && row.from <= day && row.to >= day,
    );
    const month = day.slice(0, 7);
    return {
      pending: state.records.filter((row) => row.status === "Pending").length,
      approved: state.records.filter((row) => row.status === "Approved").length,
      onLeaveToday: onLeaveToday.length,
      daysThisMonth: state.records
        .filter((row) => row.status === "Approved" && row.from.slice(0, 7) === month)
        .reduce((sum, row) => sum + row.days, 0),
      onLeaveTodayNames: onLeaveToday.map((row) => row.facultyName),
    };
  }, [state.records]);

  return { records: state.records, counts, apply, decide, remove };
}
