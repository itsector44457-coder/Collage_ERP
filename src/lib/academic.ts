"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { updateStudents } from "./records";
import { INSTITUTION } from "./data";
import {
  isOddSemester,
  semesterOf,
  totalSemesters,
  yearOfSemester,
  type SemesterProgramme,
} from "./semester";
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

/** Where a student stood before a run, so the run can be undone. */
export interface RunSnapshot {
  id: string;
  year: number;
  semester: number;
  classId: string;
  status: Student["status"];
  passOutSession?: string;
  passOutDate?: string;
}

export interface PromotionRun {
  id: string;
  at: string;
  fromSession: string;
  toSession: string;
  /** "semester" = one step inside/over the year, "year" = full academic year. */
  mode: StepMode;
  promoted: number;
  graduated: number;
  retained: number;
  actor: string;
  /** True when the run moved students into a new academic year (or graduated them). */
  crossesYear: boolean;
  /** Kept for older stored runs; a run never moves the session on by itself. */
  advanced?: boolean;
  /** Previous positions of the students this run touched (latest runs only). */
  snapshots?: RunSnapshot[];
}

export interface SessionEvent {
  id: string;
  from: string;
  to: string;
  at: string;
  actor: string;
}

export interface AcademicState {
  currentSession: string;
  /** Every time the office opened the next academic year. */
  sessionLog: SessionEvent[];
  /**
   * Sessions from which the office has already opened the next year. A session
   * can be rolled over only once — running promotion again (for the remaining
   * students) moves them forward but never bumps the label a second time.
   */
  rolledFrom: string[];
  history: PromotionRun[];
}

const STORAGE_KEY = "esg.academic.v1";
export const DEFAULT_SESSION = INSTITUTION.academicYear;

/**
 * The live session label is mirrored into a cookie so server-rendered pages
 * (page headers, dashboard, print letterhead) show the same academic year as
 * the client-side promotion console.
 */
export const ACADEMIC_SESSION_COOKIE = "esg_academic_session";

const EMPTY: AcademicState = {
  currentSession: DEFAULT_SESSION,
  sessionLog: [],
  rolledFrom: [],
  history: [],
};
/** How many runs keep their student snapshots (undo support). */
const SNAPSHOT_RUNS = 5;
const listeners = new Set<() => void>();
let current: AcademicState | null = null;

function normalise(raw: unknown): AcademicState {
  const input = (raw ?? {}) as Partial<AcademicState>;
  return {
    currentSession:
      typeof input.currentSession === "string" && input.currentSession.trim()
        ? input.currentSession
        : DEFAULT_SESSION,
    sessionLog: Array.isArray(input.sessionLog)
      ? (input.sessionLog as SessionEvent[]).filter((row) => row && typeof row.from === "string")
      : [],
    rolledFrom: Array.isArray(input.rolledFrom)
      ? (input.rolledFrom as string[]).filter((label) => typeof label === "string")
      : [],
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

function syncCookie(label: string): void {
  if (typeof document === "undefined") return;
  try {
    document.cookie = `${ACADEMIC_SESSION_COOKIE}=${encodeURIComponent(label)}; path=/; max-age=${60 * 60 * 24 * 300}; samesite=lax`;
  } catch {
    /* cookies blocked — localStorage still holds the session */
  }
}

function persist(next: AcademicState): void {
  current = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      syncCookie(next.currentSession);
    } catch {
      /* storage blocked — promotion still applies for this visit */
    }
  }
  listeners.forEach((listener) => listener());
}

/** Reset the session and promotion history (used by "Reset local data"). */
export function resetAcademicStore(): void {
  persist(EMPTY);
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
    setSessionLabel(session);
  }, []);

  const canUndo = Boolean(state.history[0]?.snapshots);
  /** True when the current session has already been closed once. */
  const sessionRolled = state.rolledFrom.includes(state.currentSession);

  const recordRun = useCallback((run: PromotionRun) => {
    const snapshot = getSnapshot();
    persist({ ...snapshot, history: [run, ...snapshot.history].slice(0, 25) });
  }, []);

  const reset = useCallback(() => {
    persist(EMPTY);
  }, []);

  return { state, setSession, recordRun, reset, canUndo, sessionRolled };
}

/* ------------------------------------------------------------------ */
/* Promotion planning (simple: one step per student)                   */
/* ------------------------------------------------------------------ */

/** Promote one semester (Sem 1 → 2) or one full year (Sem 1 → 3). */
export type StepMode = "semester" | "year";

export type StepAction = "promote" | "graduate" | "keep";

export interface PromotionStep {
  student: Student;
  action: StepAction;
  fromSem: number;
  toSem: number;
  fromYear: number;
  toYear: number;
  /** "Sem 3 → Sem 4" or "Sem 6 → Passed out". */
  label: string;
  /** Where the student lands, e.g. "BCA · Sem 4 · Year 2 · Sec A". */
  target: string;
  /** Semester step inside the same academic year — the session label stays. */
  holdsSession: boolean;
  /** Why the student is held back (empty when the step is clean). */
  notes: string[];
}

export interface PromotionRules {
  checkAttendance: boolean;
  minAttendance: number;
  checkFees: boolean;
}

export const DEFAULT_RULES: PromotionRules = {
  checkAttendance: false,
  minAttendance: 75,
  checkFees: false,
};

export type DeptInfo = SemesterProgramme & { code: string; name: string };

/**
 * The single step a student takes when the office promotes them.
 * Semester programmes walk one semester at a time (BCA Sem 1 → 2 … 6 → pass out),
 * yearly promotion jumps to the first semester of the next year.
 */
export function planStep({
  student,
  dept,
  mode,
  rules = DEFAULT_RULES,
  attendance = 100,
  due = 0,
}: {
  student: Student;
  dept?: DeptInfo;
  mode: StepMode;
  rules?: PromotionRules;
  attendance?: number;
  due?: number;
}): PromotionStep {
  const fromSem = semesterOf(student, dept);
  const fromYear = student.year;
  const total = totalSemesters(dept);

  const notes: string[] = [];
  if (rules.checkAttendance && attendance < rules.minAttendance) {
    notes.push(`Attendance ${attendance}% below ${rules.minAttendance}%`);
  }
  if (rules.checkFees && due > 0) {
    notes.push(`Fee dues ₹${due.toLocaleString("en-IN")}`);
  }

  const graduateStep = (): PromotionStep => ({
    student,
    action: "graduate",
    fromSem,
    toSem: fromSem,
    fromYear,
    toYear: fromYear,
    label: `Sem ${fromSem} → Passed out`,
    target: "Passed out · alumni",
    holdsSession: false,
    notes,
  });

  if (student.status === "Passed out") {
    return {
      student,
      action: "keep",
      fromSem,
      toSem: fromSem,
      fromYear,
      toYear: fromYear,
      label: "Already passed out",
      target: "Passed out · alumni",
      holdsSession: true,
      notes: [],
    };
  }

  if (notes.length > 0) {
    return {
      student,
      action: "keep",
      fromSem,
      toSem: fromSem,
      fromYear,
      toYear: fromYear,
      label: `Sem ${fromSem} → held back`,
      target: "Stays in the same class",
      holdsSession: true,
      notes,
    };
  }

  const toSem =
    mode === "semester" ? fromSem + 1 : Math.ceil(fromSem / 2) * 2 + 1;

  if (toSem > total) return graduateStep();

  const toYear = yearOfSemester(toSem);
  const target = `${student.deptCode} · Sem ${toSem} · Year ${toYear} · Sec ${student.section}`;

  return {
    student,
    action: "promote",
    fromSem,
    toSem,
    fromYear,
    toYear,
    label: `Sem ${fromSem} → Sem ${toSem}`,
    target,
    holdsSession: mode === "semester" && isOddSemester(fromSem),
    notes: [],
  };
}

/** Plan for a whole list of students. */
export function planSteps({
  students,
  departments,
  mode,
  rules = DEFAULT_RULES,
  attendanceOf,
  dueOf,
}: {
  students: Student[];
  departments: Record<string, DeptInfo>;
  mode: StepMode;
  rules?: PromotionRules;
  attendanceOf: (student: Student) => number;
  dueOf: (student: Student) => number;
}): PromotionStep[] {
  return students.map((student) =>
    planStep({
      student,
      dept: departments[student.deptId],
      mode,
      rules,
      attendance: attendanceOf(student),
      due: dueOf(student),
    }),
  );
}

/** The student record after the run: same identity, next semester or alumni. */
export function promotedStudent(step: PromotionStep): Student {
  if (step.action === "promote") {
    return {
      ...step.student,
      year: step.toYear,
      semester: step.toSem,
      classId: `${step.student.deptId}-${step.toYear}-${step.student.section}`,
      status: "Active",
    };
  }
  if (step.action === "graduate") {
    return { ...step.student, semester: step.fromSem, status: "Passed out" };
  }
  return { ...step.student, status: "Detained" };
}

/**
 * Apply the steps the office selected and log the run.
 *
 * A promotion only moves students. The academic session is opened separately by
 * `openNextSession`, so promoting two batches in the same term can never push
 * the session label forward twice — the label changes once per year, when the
 * office closes the session.
 */
export function applyPromotion({
  steps,
  fromSession,
  actor,
  mode,
}: {
  steps: PromotionStep[];
  fromSession: string;
  actor: string;
  mode: StepMode;
}): PromotionRun {
  const applied = steps.filter((step) => step.action !== "keep");
  const before = getSnapshot();

  // Session stays exactly where the office put it — promotion only moves students.
  const crossesYear = applied.some(
    (step) => step.action === "graduate" || !step.holdsSession,
  );
  const toSession = fromSession;

  const today = new Date().toISOString().slice(0, 10);
  updateStudents([
    ...applied.filter((step) => step.action === "promote").map(promotedStudent),
    ...applied
      .filter((step) => step.action === "graduate")
      .map((step) => ({
        ...promotedStudent(step),
        // Alumni register: every pass-out is stamped with the session they left in.
        passOutSession: fromSession,
        passOutDate: today,
      })),
    // Students held by the attendance / fee check stay in the same class.
    ...steps
      .filter((step) => step.action === "keep" && step.notes.length > 0)
      .map((step) => ({ ...step.student, status: "Detained" as const })),
  ]);

  const snapshots: RunSnapshot[] = steps
    .filter((step) => step.action !== "keep" || step.notes.length > 0)
    .map((step) => ({
      id: step.student.id,
      year: step.student.year,
      semester: step.fromSem,
      classId: step.student.classId,
      status: step.student.status,
      passOutSession: step.student.passOutSession,
      passOutDate: step.student.passOutDate,
    }));

  const run: PromotionRun = {
    id: `promo-${Date.now().toString(36)}`,
    at: today,
    fromSession,
    toSession,
    mode,
    promoted: applied.filter((step) => step.action === "promote").length,
    graduated: applied.filter((step) => step.action === "graduate").length,
    retained: steps.filter((step) => step.action === "keep" && step.notes.length > 0).length,
    actor,
    crossesYear,
    snapshots,
  };

  // Only the newest runs keep their snapshots — older history stays light.
  const history = [run, ...before.history]
    .slice(0, 25)
    .map((item, index) =>
      index < SNAPSHOT_RUNS ? item : { ...item, snapshots: undefined },
    );

  persist({
    currentSession: before.currentSession,
    sessionLog: before.sessionLog,
    rolledFrom: before.rolledFrom,
    history,
  });
  return run;
}

/**
 * Close the current session and open the next one.
 *
 * Runs once per session: `rolledFrom` remembers the labels that have already
 * been closed, so a second click cannot push 2027–28 to 2028–29 by mistake.
 */
export function openNextSession({
  actor,
  force = false,
}: {
  actor: string;
  /** Correct a wrong label even if this session was already closed once. */
  force?: boolean;
}): SessionEvent | null {
  const snapshot = getSnapshot();
  const from = snapshot.currentSession;
  // A label that was closed once cannot be closed again by mistake.
  if (!force && snapshot.rolledFrom.includes(from)) return null;
  // The year was just opened and nothing has happened in it yet — promoting a
  // batch (or force) is what unlocks the next rollover, so double clicks cannot
  // walk the session forward two years at a time.
  const justOpened = snapshot.sessionLog[0]?.to === from;
  const used = snapshot.history.some((run) => run.fromSession === from);
  if (!force && justOpened && !used) return null;
  const to = nextSessionLabel(from);
  const event: SessionEvent = {
    id: `sess-${Date.now().toString(36)}`,
    from,
    to,
    at: new Date().toISOString().slice(0, 10),
    actor,
  };
  persist({
    currentSession: to,
    sessionLog: [event, ...snapshot.sessionLog].slice(0, 25),
    rolledFrom: [...new Set([...snapshot.rolledFrom, from])],
    history: snapshot.history,
  });
  return event;
}

/* ------------------------------------------------------------------ */
/* Corrections: undo a run, reset the session, set the label by hand   */
/* ------------------------------------------------------------------ */

/** Resolve a student by id — the console passes its merged list. */
export type StudentResolver = (id: string) => Student | undefined;

/** Put every student touched by the latest run back where they were. */
export function undoLastRun(resolve: StudentResolver): PromotionRun | null {
  const snapshot = getSnapshot();
  const [run] = snapshot.history;
  if (!run?.snapshots) return null;

  const restored: Student[] = [];
  for (const item of run.snapshots) {
    const student = resolve(item.id);
    if (!student) continue;
    restored.push({
      ...student,
      year: item.year,
      semester: item.semester,
      classId: item.classId,
      status: item.status,
      passOutSession: item.passOutSession,
      passOutDate: item.passOutDate,
    });
  }
  updateStudents(restored);

  persist({
    ...snapshot,
    history: snapshot.history.slice(1),
  });
  return run;
}

/** Undo every run that still has snapshots, then clear the promotion history. */
export function resetSession(resolve: StudentResolver): number {
  let undone = 0;
  let guard = 0;
  while (guard < 30) {
    const [run] = getSnapshot().history;
    if (!run) break;
    guard += 1;
    if (run.snapshots) {
      undoLastRun(resolve);
      undone += 1;
      continue;
    }
    // No snapshot (older run) — drop it from history and keep going.
    persist({ ...getSnapshot(), history: getSnapshot().history.slice(1) });
  }
  persist(EMPTY);
  return undone;
}

/** Let the office correct the session label by hand (e.g. after testing). */
export function setSessionLabel(label: string): void {
  const value = label.trim();
  if (!value) return;
  persist({ ...getSnapshot(), currentSession: value });
}

export function useCurrentSession(): string {
  const { state } = useAcademic();
  return useMemo(() => state.currentSession, [state.currentSession]);
}
