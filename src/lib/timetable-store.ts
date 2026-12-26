"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { editedSlotKeys, slotKey, type CellValue, type TimetableClassRef } from "./timetable";
import type { TimetableCell } from "./types";

/**
 * Editable time table.
 *
 * The grid itself stays generated (deterministic, so screen and PDF always
 * match). Anything the office edits is stored here as a per-class override for
 * one day + period, which is then laid over the generated rows. A `null`
 * override means "this period is free" on purpose.
 */

export type { CellValue } from "./timetable";

interface TimetableState {
  /** classId → "day:period" → cell (null = free period) */
  classes: Record<string, Record<string, CellValue>>;
}

const STORAGE_KEY = "esg.timetable.v1";
const EMPTY: TimetableState = { classes: {} };
const listeners = new Set<() => void>();
let current: TimetableState | null = null;

function cleanCell(value: unknown): CellValue | undefined {
  if (value === null) return null;
  if (!value || typeof value !== "object") return undefined;
  const cell = value as Partial<TimetableCell>;
  if (typeof cell.subject !== "string" || !cell.subject.trim()) return undefined;
  return {
    subject: cell.subject.trim(),
    code: typeof cell.code === "string" ? cell.code : "",
    faculty: typeof cell.faculty === "string" ? cell.faculty : "",
    room: typeof cell.room === "string" ? cell.room : "",
    kind: cell.kind === "Lab" ? "Lab" : "Theory",
  };
}

function normalise(raw: unknown): TimetableState {
  const input = (raw ?? {}) as Partial<TimetableState>;
  const classes: TimetableState["classes"] = {};
  if (input.classes && typeof input.classes === "object") {
    for (const [classId, slots] of Object.entries(input.classes)) {
      if (!slots || typeof slots !== "object") continue;
      const cleaned: Record<string, CellValue> = {};
      for (const [key, value] of Object.entries(slots)) {
        const cell = cleanCell(value);
        if (cell !== undefined) cleaned[key] = cell;
      }
      if (Object.keys(cleaned).length > 0) classes[classId] = cleaned;
    }
  }
  return { classes };
}

function read(): TimetableState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return normalise(JSON.parse(raw));
  } catch {
    return EMPTY;
  }
}

function persist(next: TimetableState): void {
  current = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage blocked — edits stay for this visit */
    }
  }
  listeners.forEach((listener) => listener());
}

function getSnapshot(): TimetableState {
  if (current === null) current = read();
  return current;
}

function getServerSnapshot(): TimetableState {
  return EMPTY;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Drop every saved time-table edit. */
export function resetTimetableStore(): void {
  persist(EMPTY);
}

export function useTimetable() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setCell = useCallback((classId: string, day: number, period: number, value: CellValue) => {
    const snapshot = getSnapshot();
    const classSlots = { ...(snapshot.classes[classId] ?? {}) };
    classSlots[slotKey(day, period)] = value;
    persist({ classes: { ...snapshot.classes, [classId]: classSlots } });
  }, []);

  /** Drop the override for one period and fall back to the generated grid. */
  const revertCell = useCallback((classId: string, day: number, period: number) => {
    const snapshot = getSnapshot();
    const classSlots = { ...(snapshot.classes[classId] ?? {}) };
    delete classSlots[slotKey(day, period)];
    const classes = { ...snapshot.classes };
    if (Object.keys(classSlots).length === 0) delete classes[classId];
    else classes[classId] = classSlots;
    persist({ classes });
  }, []);

  const resetClass = useCallback((classId: string) => {
    const snapshot = getSnapshot();
    if (!snapshot.classes[classId]) return;
    const classes = { ...snapshot.classes };
    delete classes[classId];
    persist({ classes });
  }, []);

  const resetAll = useCallback(() => {
    persist(EMPTY);
  }, []);

  return { classes: state.classes, setCell, revertCell, resetClass, resetAll };
}

export function useTimetableEdits(classRef?: TimetableClassRef) {
  const store = useTimetable();
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const [classId, slots] of Object.entries(store.classes)) {
      map.set(classId, Object.keys(slots).length);
    }
    return map;
  }, [store.classes]);

  return {
    ...store,
    counts,
    edited: classRef ? editedSlotKeys(store.classes, classRef.id) : new Set<string>(),
  };
}
