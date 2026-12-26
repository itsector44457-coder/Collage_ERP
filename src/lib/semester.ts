/**
 * Semester helpers.
 *
 * The institute runs semester-based programmes (BCA 3 years = 6 semesters,
 * PGDCA 1 year = 2 semesters, DCA 6 months = 1 semester) as well as the usual
 * yearly promotion. Everything here is pure so both the promotion engine and
 * the screens can use it without touching storage.
 */

export interface SemesterProgramme {
  id: string;
  years: number;
  semesters: number;
}

export interface SemesterStudent {
  deptId: string;
  year: number;
  semester?: number;
}

/** Last semester of a programme (falls back to a yearly scheme). */
export function totalSemesters(dept?: Pick<SemesterProgramme, "years" | "semesters">): number {
  if (!dept) return 1;
  return Math.max(1, dept.semesters ?? dept.years * 2);
}

/** Semester a student is sitting in. Older records had no semester field. */
export function semesterOf(student: SemesterStudent, dept?: Pick<SemesterProgramme, "years" | "semesters">): number {
  const total = totalSemesters(dept);
  const stored = typeof student.semester === "number" && student.semester > 0 ? student.semester : null;
  const derived = Math.min(total, Math.max(1, (student.year - 1) * 2 + 1));
  return Math.min(total, stored ?? derived);
}

/** Year that a semester sits in: sem 1-2 → year 1, 3-4 → year 2, 5-6 → year 3. */
export function yearOfSemester(semester: number): number {
  return Math.max(1, Math.ceil(semester / 2));
}

/** "Sem 3", plus the Roman-ish part of the year for labels. */
export function semesterLabel(semester: number): string {
  return `Sem ${semester}`;
}

/** Odd semesters start an academic year, even semesters finish it. */
export function isOddSemester(semester: number): boolean {
  return semester % 2 === 1;
}

/** Next semester when the office promotes one step (sem 1 → 2). Null = programme over. */
export function nextSemester(semester: number, dept?: Pick<SemesterProgramme, "years" | "semesters">): number | null {
  const next = semester + 1;
  return next > totalSemesters(dept) ? null : next;
}

/** Next semester when a whole year is cleared (sem 1 → 3, sem 4 → 5). */
export function nextSemesterAfterYear(
  semester: number,
  dept?: Pick<SemesterProgramme, "years" | "semesters">,
): number | null {
  const next = semester + 2;
  return next > totalSemesters(dept) ? null : next;
}

/** "BCA Sem 3 · Year 2 · Sec A" — used in tables and receipts. */
export function classWithSemester(label: {
  deptCode: string;
  semester: number;
  year: number;
  section: string;
}): string {
  return `${label.deptCode} · Sem ${label.semester} · Year ${label.year} · Sec ${label.section}`;
}
