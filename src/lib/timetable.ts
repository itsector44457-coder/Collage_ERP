import type { Subject, TimetableCell, TimetableRow } from "./types";

/**
 * Deterministic weekly time-table builder.
 *
 * Kept free of any seed-data import so it can run in the browser: the portal
 * regenerates the grid from the *merged* subject list (seeded curriculum plus
 * anything the office added on Courses & Subjects), which keeps the on-screen
 * grid and the printed / PDF copy identical.
 */

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export interface PeriodSlot {
  label: string;
  time: string;
  isBreak: boolean;
  period?: number;
}

export const PERIODS: PeriodSlot[] = [
  { label: "1st Period", time: "09:30 – 10:25", isBreak: false, period: 1 },
  { label: "2nd Period", time: "10:25 – 11:20", isBreak: false, period: 2 },
  { label: "Short Break", time: "11:20 – 11:30", isBreak: true },
  { label: "3rd Period", time: "11:30 – 12:25", isBreak: false, period: 3 },
  { label: "4th Period", time: "12:25 – 13:20", isBreak: false, period: 4 },
  { label: "Lunch", time: "13:20 – 14:00", isBreak: true },
  { label: "5th Period", time: "14:00 – 14:55", isBreak: false, period: 5 },
  { label: "6th Period", time: "14:55 – 15:50", isBreak: false, period: 6 },
];

export interface TimetableClassRef {
  id: string;
  deptId: string;
  deptCode: string;
  year: number;
  section: string;
  /** Room allotted on Labs & Classrooms; falls back to the seeded lab. */
  room?: string;
}

export interface TimetableClassInfo extends TimetableClassRef {
  deptName: string;
  label: string;
  room: string;
  classTeacher: string;
  strength: number;
  attendance: number;
}

function mulberry32(seed: number) {
  let s = seed;
  return function next() {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function buildTimetable(cls: TimetableClassRef, subjects: Subject[]): TimetableRow[] {
  const forClass = subjects.filter(
    (subject) => subject.deptId === cls.deptId && subject.year === cls.year,
  );
  if (forClass.length === 0) return [];

  const local = mulberry32(hash(`tt-${cls.id}`));
  const order = [...forClass];
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(local() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }

  const grid: (TimetableCell | null)[][] = DAYS.map(() => new Array(6).fill(null));
  const room =
    cls.room && cls.room.trim() ? cls.room : `${cls.deptCode}-LAB-${cls.year}0${cls.section === "A" ? "1" : "2"}`;
  let cursor = 0;

  for (let day = 0; day < DAYS.length; day += 1) {
    const periodsToday = day === 5 ? 3 : 6;
    for (let periodIndex = 0; periodIndex < periodsToday; periodIndex += 1) {
      const subject = order[cursor % order.length];
      cursor += 1;
      grid[day][periodIndex] = {
        subject: subject.name,
        code: subject.code,
        faculty: subject.facultyName,
        room,
        kind: "Theory",
      };
    }
  }

  const labDay = 1 + Math.floor(local() * 4);
  const labSubject = order[2 % order.length];
  grid[labDay][4] = {
    subject: `Practical: ${labSubject.name}`,
    code: labSubject.code,
    faculty: labSubject.facultyName,
    room: `${cls.deptCode}-LAB-1`,
    kind: "Lab",
  };
  grid[labDay][5] = {
    subject: `Practical: ${labSubject.name}`,
    code: labSubject.code,
    faculty: labSubject.facultyName,
    room: `${cls.deptCode}-LAB-1`,
    kind: "Lab",
  };

  return PERIODS.map((slot) => ({
    label: slot.label,
    time: slot.time,
    isBreak: slot.isBreak,
    cells: DAYS.map((_, dayIndex) => (slot.period ? grid[dayIndex][slot.period - 1] : null)),
  }));
}

export interface FacultyScheduleSlot {
  time: string;
  slot: string;
  subject: string;
  className: string;
  room: string;
}

/** Weekly schedule for a faculty member across every class they teach. */
export function buildFacultySchedule(
  facultyId: string,
  classes: TimetableClassInfo[],
  subjects: Subject[],
  overrides: Record<string, Record<string, CellValue>> = {},
): { day: string; rows: FacultyScheduleSlot[] }[] {
  const taught = subjects.filter((subject) => subject.facultyId === facultyId);
  const taughtNames = new Set(taught.flatMap((subject) => [subject.name, `Practical: ${subject.name}`]));
  const mine = classes.filter((cls) =>
    taught.some((subject) => subject.deptId === cls.deptId && subject.year === cls.year),
  );

  return DAYS.map((day, dayIndex) => {
    const rows: FacultyScheduleSlot[] = [];
    for (const cls of mine) {
      const timetable = applyOverrides(buildTimetable(cls, subjects), cls.id, overrides);
      for (const row of timetable) {
        if (row.isBreak) continue;
        const cell = row.cells[dayIndex];
        if (!cell) continue;
        if (!taughtNames.has(cell.subject)) continue;
        rows.push({
          time: row.time,
          slot: row.label,
          subject: cell.subject,
          className: cls.label,
          room: cell.room,
        });
      }
    }
    return { day, rows: rows.slice(0, 5) };
  });
}

/* ------------------------------------------------------------------ */
/* Editable time table helpers (pure — storage lives in timetable-store) */
/* ------------------------------------------------------------------ */

/** A cell written by the office, or `null` for a period kept free. */
export type CellValue = TimetableCell | null;

export function slotKey(day: number, period: number): string {
  return `${day}:${period}`;
}

/** Lay the office's edits over the generated rows. */
export function applyOverrides(
  rows: TimetableRow[],
  classId: string,
  overrides: Record<string, Record<string, CellValue>>,
): TimetableRow[] {
  const classSlots = overrides[classId];
  if (!classSlots || Object.keys(classSlots).length === 0) return rows;

  return rows.map((row, rowIndex) => {
    const period = PERIODS[rowIndex]?.period;
    if (!period) return row;
    let changed = false;
    const cells = row.cells.map((cell, day) => {
      const key = slotKey(day, period);
      if (!(key in classSlots)) return cell;
      changed = true;
      return classSlots[key];
    });
    return changed ? { ...row, cells } : row;
  });
}

/** Number of edited periods for one class. */
export function overrideCount(
  overrides: Record<string, Record<string, CellValue>>,
  classId: string,
): number {
  return Object.keys(overrides[classId] ?? {}).length;
}

/** "day:period" keys that the office edited for one class. */
export function editedSlotKeys(
  overrides: Record<string, Record<string, CellValue>>,
  classId: string,
): Set<string> {
  return new Set(Object.keys(overrides[classId] ?? {}));
}
