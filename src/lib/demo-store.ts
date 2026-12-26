"use client";

/**
 * Browser-side persistence for the demo. Attendance marked by a faculty member
 * and marks entered for a subject survive navigation, so the student portal can
 * show what the faculty just saved.
 */

const ATTENDANCE_KEY = "gcet.attendance.v1";
const MARKS_KEY = "gcet.marks.v1";

export interface SavedAttendance {
  date: string;
  present: string[];
  absent: string[];
  savedAt: string;
}

export type AttendanceStore = Record<string, Record<string, SavedAttendance>>;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked — demo continues without persistence */
  }
}

export function attendanceStore(): AttendanceStore {
  return readJson<AttendanceStore>(ATTENDANCE_KEY, {});
}

export function savedAttendance(classId: string, date: string): SavedAttendance | null {
  return attendanceStore()[classId]?.[date] ?? null;
}

export function saveAttendance(classId: string, record: SavedAttendance): void {
  const store = attendanceStore();
  store[classId] = { ...(store[classId] ?? {}), [record.date]: record };
  writeJson(ATTENDANCE_KEY, store);
}

export function savedRecordsForClass(classId: string): SavedAttendance[] {
  const records = attendanceStore()[classId] ?? {};
  return Object.values(records).sort((a, b) => b.date.localeCompare(a.date));
}

export function savedRecordsForClasses(classIds: string[]): (SavedAttendance & { classId: string })[] {
  const store = attendanceStore();
  return classIds
    .flatMap((classId) =>
      Object.values(store[classId] ?? {}).map((record) => ({ ...record, classId })),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
}

/* ------------------------------- Marks ---------------------------------- */

export type MarksStore = Record<string, Record<string, Record<string, number>>>;

export function marksStore(): MarksStore {
  return readJson<MarksStore>(MARKS_KEY, {});
}

export function savedMarks(classId: string, subjectCode: string): Record<string, number> {
  return marksStore()[classId]?.[subjectCode] ?? {};
}

export function saveMarks(
  classId: string,
  subjectCode: string,
  marks: Record<string, number>,
): void {
  const store = marksStore();
  store[classId] = { ...(store[classId] ?? {}), [subjectCode]: marks };
  writeJson(MARKS_KEY, store);
}
