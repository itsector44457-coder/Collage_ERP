"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { updateStudents } from "./records";
import { INSTITUTION } from "./data";
import type { Student } from "./types";

/**
 * Academic session + year-end promotion.
 *
 * A session runs from one academic year to the next. At the end of a session
 * every section moves up one year; final-year students are marked passed out
 * (alumni) and students who did not clear attendance or fees are retained in the
 * same year. The whole run is stored so the director can see what was promoted
 * and when, and the student records themselves are updated through the records
 * store (so the students list, fees, attendance and reports all move together).
 */

export interface PromotionRun {
  id: string;
  at: string;
  fromSession: string;
  toSession: string;
  promoted: number;
  graduated: number;
  retained: number;
  actor: string;
}

export interface AcademicState {
  currentSession: string;
  history: PromotionRun[];
}

const STORAGE_KEY = "esg.academic.v1";
export const DEFAULT_SESSION = INSTITUTION.academicYear;

const EMPTY: AcademicState = { currentSession: DEFAULT_SESSION, history: [] };
const listeners = new Set<() => void>();
let current: AcademicState | null = null;

function normalise(raw: unknown): AcademicState {
  const input = (raw ?? {}) as Partial<AcademicState>;
  return {
    currentSession:
      typeof input.currentSession === "string" && input.currentSession.trim()
        ? input.currentSession
        : DEFAULT_SESSION,
    history: Array.isArray(input.history) ? (input.history as PromotionRun[]) : [],
  };
}

function read(): AcademicState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return normalise(JSON.parse(raw));
  } catch {
    return EMPTY;
  }
}

function persist(next: AcademicState): void {
  current = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage blocked — promotion still applies for this visit */
    }
  }
  listeners.forEach((listener) => listener());
}

function getSnapshot(): AcademicState {
  if (current === null) current = read();
  return current;
}

function getServerSnapshot(): AcademicState {
  return EMPTY;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** "2026–27" → "2027–28" (also accepts a plain hyphen). */
export function nextSessionLabel(label: string): string {
  const match = label.match(/(\d{4})\s*[–-]\s*(\d{2,4})/);
  if (!match) return label;
  const start = Number(match[1]) + 1;
  const end = Number(match[2]) + 1;
  return `${start}–${String(end).slice(-2)}`;
}

export function useAcademic() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setSession = useCallback((session: string) => {
    persist({ ...getSnapshot(), currentSession: session });
  }, []);

  const recordRun = useCallback((run: PromotionRun) => {
    const snapshot = getSnapshot();
    persist({
      currentSession: run.toSession,
      history: [run, ...snapshot.history].slice(0, 25),
    });
  }, []);

  const reset = useCallback(() => {
    persist(EMPTY);
  }, []);

  return { state, setSession, recordRun, reset };
}

/* ------------------------------------------------------------------ */
/* Promotion planning                                                  */
/* ------------------------------------------------------------------ */

export type PromotionAction = "promote" | "graduate" | "retain";

export interface PromotionRow {
  student: Student;
  action: PromotionAction;
  fromYear: number;
  toYear: number;
  attendance: number;
  due: number;
  /** Why the student is retained (empty when eligible). */
  reason: string;
  eligible: boolean;
}

export interface PromotionOptions {
  minAttendance: number;
  requireFees: boolean;
  graduateFinalYear: boolean;
}

export const DEFAULT_OPTIONS: PromotionOptions = {
  minAttendance: 75,
  requireFees: true,
  graduateFinalYear: true,
};

/**
 * Decide what happens to every student at the end of the session.
 * Final-year students graduate; everyone else moves up a year unless they are
 * short of attendance or have fee dues (when those checks are switched on).
 */
export function buildPromotionPlan({
  students,
  deptYears,
  attendanceOf,
  dueOf,
  options,
}: {
  students: Student[];
  deptYears: Record<string, number>;
  attendanceOf: (student: Student) => number;
  dueOf: (student: Student) => number;
  options: PromotionOptions;
}): PromotionRow[] {
  return students
    .filter((student) => student.status !== "Passed out")
    .map((student) => {
      const years = deptYears[student.deptId] ?? 3;
      const attendance = Math.round(attendanceOf(student) * 10) / 10;
      const due = dueOf(student);
      const isFinalYear = student.year >= years;

      const attendanceShort = attendance < options.minAttendance;
      const feesShort = options.requireFees && due > 0;

      if (isFinalYear && options.graduateFinalYear) {
        return {
          student,
          action: "graduate" as const,
          fromYear: student.year,
          toYear: student.year,
          attendance,
          due,
          reason: attendanceShort || feesShort ? "Graduating with clearance pending" : "",
          eligible: true,
        };
      }

      const reasons: string[] = [];
      if (attendanceShort) reasons.push(`Attendance ${attendance}% below ${options.minAttendance}%`);
      if (feesShort) reasons.push(`Fee dues ₹${due.toLocaleString("en-IN")}`);

      if (reasons.length > 0) {
        return {
          student,
          action: "retain" as const,
          fromYear: student.year,
          toYear: student.year,
          attendance,
          due,
          reason: reasons.join(" · "),
          eligible: false,
        };
      }

      return {
        student,
        action: isFinalYear ? ("retain" as const) : ("promote" as const),
        fromYear: student.year,
        toYear: isFinalYear ? student.year : student.year + 1,
        attendance,
        due,
        reason: isFinalYear ? "Final year — graduation is switched off" : "",
        eligible: !isFinalYear,
      };
    });
}

/** The student record after the run: same identity, next year or alumni. */
export function promotedStudent(row: PromotionRow): Student {
  if (row.action === "promote") {
    const nextYear = row.fromYear + 1;
    return {
      ...row.student,
      year: nextYear,
      classId: `${row.student.deptId}-${nextYear}-${row.student.section}`,
      status: "Active",
    };
  }
  if (row.action === "graduate") {
    return { ...row.student, status: "Passed out" };
  }
  return { ...row.student, status: "Detained" };
}

/** Apply a confirmed plan, log the run and open the next session. */
export function applyPromotion({
  promotionRows,
  retainedRows = [],
  fromSession,
  actor,
}: {
  promotionRows: PromotionRow[];
  retainedRows?: PromotionRow[];
  fromSession: string;
  actor: string;
}): PromotionRun {
  const toSession = nextSessionLabel(fromSession);
  updateStudents([
    ...promotionRows.map(promotedStudent),
    // Students who did not clear the session stay in the same year and are
    // marked detained, so the next session shows them correctly.
    ...retainedRows.map((row) => ({ ...row.student, status: "Detained" as const })),
  ]);

  const run: PromotionRun = {
    id: `promo-${Date.now().toString(36)}`,
    at: new Date().toISOString().slice(0, 10),
    fromSession,
    toSession,
    promoted: promotionRows.filter((row) => row.action === "promote").length,
    graduated: promotionRows.filter((row) => row.action === "graduate").length,
    retained: retainedRows.length,
    actor,
  };

  const snapshot = getSnapshot();
  persist({ currentSession: toSession, history: [run, ...snapshot.history].slice(0, 25) });
  return run;
}

/** Group plan rows by programme + year for the preview table. */
export function groupPlan(rows: PromotionRow[]) {
  const groups = new Map<
    string,
    {
      key: string;
      deptId: string;
      deptName: string;
      year: number;
      action: PromotionAction;
      rows: PromotionRow[];
    }
  >();

  for (const row of rows) {
    const key = `${row.student.deptId}-${row.fromYear}`;
    const existing = groups.get(key);
    if (existing) {
      existing.rows.push(row);
      continue;
    }
    groups.set(key, {
      key,
      deptId: row.student.deptId,
      deptName: row.student.deptName,
      year: row.fromYear,
      action: row.action,
      rows: [row],
    });
  }

  return [...groups.values()].sort((a, b) => a.deptName.localeCompare(b.deptName) || a.year - b.year);
}

export function useCurrentSession(): string {
  const { state } = useAcademic();
  return useMemo(() => state.currentSession, [state.currentSession]);
}
