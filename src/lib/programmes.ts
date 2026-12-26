"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { CLASSES, DEPARTMENTS } from "./data";
import type { ClassInfo, Department } from "./types";

/**
 * Programmes (departments) the office can extend.
 *
 * The three seeded programmes live in `data.ts`; anything added or edited here
 * is stored in this browser (`esg.programmes.v1`) and merged back, so a new
 * programme appears in the students form, subject basket, fee collection desk
 * and time-table picker straight away. Classes (year × section) are derived
 * from the programme's years, exactly like the seeded ones.
 */

export interface ProgrammeRecord extends Department {
  /** Local additions are marked so the UI can badge them. */
  isNew?: boolean;
}

interface ProgrammesState {
  added: ProgrammeRecord[];
  edited: Record<string, Department>;
  deleted: string[];
}

const STORAGE_KEY = "esg.programmes.v1";
const EMPTY: ProgrammesState = { added: [], edited: {}, deleted: [] };
const listeners = new Set<() => void>();
let current: ProgrammesState | null = null;

function normalise(raw: unknown): ProgrammesState {
  const input = (raw ?? {}) as Partial<ProgrammesState>;
  const added = Array.isArray(input.added)
    ? (input.added as ProgrammeRecord[])
        .filter((item) => item && typeof item.id === "string" && typeof item.code === "string")
        .map((item) => ({ ...item, isNew: true }))
    : [];
  const edited: Record<string, Department> = {};
  if (input.edited && typeof input.edited === "object") {
    for (const [id, value] of Object.entries(input.edited)) {
      if (value && typeof value === "object") edited[id] = value as Department;
    }
  }
  const deleted = Array.isArray(input.deleted)
    ? (input.deleted as string[]).filter((id) => typeof id === "string")
    : [];
  return { added, edited, deleted };
}

function read(): ProgrammesState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return normalise(JSON.parse(raw));
  } catch {
    return EMPTY;
  }
}

function persist(next: ProgrammesState): void {
  current = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage blocked — changes stay for this visit */
    }
  }
  listeners.forEach((listener) => listener());
}

function getSnapshot(): ProgrammesState {
  if (current === null) current = read();
  return current;
}

function getServerSnapshot(): ProgrammesState {
  return EMPTY;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** "3 Years (6 Semesters)" */
export function durationLabel(years: number, semesters: number): string {
  const yearText = `${years} ${years === 1 ? "Year" : "Years"}`;
  const months = years === 1 && semesters === 1 ? "6 Months" : yearText;
  return `${months} (${semesters} ${semesters === 1 ? "Semester" : "Semesters"})`;
}

export function mergeProgrammes(state: ProgrammesState): ProgrammeRecord[] {
  const base = DEPARTMENTS.filter((dept) => !state.deleted.includes(dept.id)).map((dept) => {
    const edit = state.edited[dept.id];
    return edit ? { ...dept, ...edit } : { ...dept };
  });
  const added = state.added.filter((dept) => !state.deleted.includes(dept.id));
  return [...base, ...added];
}

/** Classes (programme × year × section) for programmes that are not seeded. */
export function generatedClasses(programmes: ProgrammeRecord[]): ClassInfo[] {
  const seeded = new Set(CLASSES.map((cls) => cls.id));
  const rows: ClassInfo[] = [];
  for (const dept of programmes) {
    for (let year = 1; year <= Math.max(1, dept.years); year += 1) {
      for (const [index, section] of (["A", "B"] as const).entries()) {
        const id = `${dept.id}-${year}-${section}`;
        if (seeded.has(id)) continue;
        rows.push({
          id,
          deptId: dept.id,
          deptCode: dept.code,
          deptName: dept.name,
          year,
          section,
          room: `${dept.code}-LAB-${year}0${index + 1}`,
          classTeacher: "To be allotted",
          strength: 0,
        });
      }
    }
  }
  return rows;
}

/** Seeded classes plus the classes of any programme added in this browser. */
export function mergeClasses<T extends { id: string; deptId: string }>(
  base: T[],
  programmes: ProgrammeRecord[],
): T[] {
  const known = new Set(base.map((cls) => cls.deptId));
  const extra = programmes.filter((dept) => !known.has(dept.id));
  if (extra.length === 0) return base;
  return [...base, ...(generatedClasses(extra) as unknown as T[])];
}

export function useProgrammes() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const programmes = useMemo(() => mergeProgrammes(state), [state]);

  const add = useCallback((input: Omit<ProgrammeRecord, "isNew">) => {
    const snapshot = getSnapshot();
    persist({
      ...snapshot,
      added: [...snapshot.added, { ...input, isNew: true }],
      deleted: snapshot.deleted.filter((id) => id !== input.id),
    });
  }, []);

  const update = useCallback((record: Department) => {
    const snapshot = getSnapshot();
    const isLocal = snapshot.added.some((item) => item.id === record.id);
    persist({
      ...snapshot,
      added: isLocal
        ? snapshot.added.map((item) => (item.id === record.id ? { ...record, isNew: true } : item))
        : snapshot.added,
      edited: isLocal ? snapshot.edited : { ...snapshot.edited, [record.id]: record },
    });
  }, []);

  const remove = useCallback((id: string) => {
    const snapshot = getSnapshot();
    persist({
      added: snapshot.added.filter((item) => item.id !== id),
      edited: snapshot.edited,
      deleted: [...new Set([...snapshot.deleted, id])],
    });
  }, []);

  const reset = useCallback(() => {
    persist(EMPTY);
  }, []);

  return { programmes, state, add, update, remove, reset };
}

export function resetProgrammes(): void {
  persist(EMPTY);
}
