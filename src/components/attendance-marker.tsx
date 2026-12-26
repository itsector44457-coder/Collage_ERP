"use client";

import { useEffect, useMemo, useState } from "react";
import {
  savedAttendance,
  savedRecordsForClass,
  saveAttendance,
  type SavedAttendance,
} from "@/lib/demo-store";
import { useSubjects } from "@/lib/records";
import type { Subject } from "@/lib/types";
import { cn } from "./ui";

export interface ClassOption {
  id: string;
  label: string;
  deptId: string;
  year: number;
}

export interface StudentOption {
  id: string;
  name: string;
  roll: string;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function AttendanceMarker({
  classes,
  studentsByClass,
  baseSubjects,
  facultyId,
}: {
  classes: ClassOption[];
  studentsByClass: Record<string, StudentOption[]>;
  baseSubjects: Subject[];
  facultyId: string;
}) {
  const subjects = useSubjects(baseSubjects);

  // Sections come from the (seeded + locally added) subject allotment, so a
  // subject added on Courses & Subjects unlocks its section here immediately.
  const allotted = useMemo(() => {
    const mine = subjects.filter((subject) => subject.facultyId === facultyId);
    return classes.filter((cls) =>
      mine.some((subject) => subject.deptId === cls.deptId && subject.year === cls.year),
    );
  }, [classes, subjects, facultyId]);

  const [classId, setClassId] = useState(allotted[0]?.id ?? "");
  const [date, setDate] = useState(todayIso);
  const [present, setPresent] = useState<Set<string>>(
    () => new Set((studentsByClass[allotted[0]?.id ?? ""] ?? []).map((student) => student.id)),
  );
  const [flash, setFlash] = useState<string | null>(null);
  const [history, setHistory] = useState<SavedAttendance[]>([]);

  const students = useMemo(() => studentsByClass[classId] ?? [], [studentsByClass, classId]);

  useEffect(() => {
    if (!allotted.some((option) => option.id === classId)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setClassId(allotted[0]?.id ?? "");
    }
  }, [allotted, classId]);

  // The register lives in localStorage, so the draft is re-hydrated whenever the
  // faculty member switches class or date.
  useEffect(() => {
    const existing = savedAttendance(classId, date);
    const base = existing ? existing.present : students.map((s) => s.id);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPresent(new Set(base));
    setFlash(null);
  }, [classId, date, students]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHistory(savedRecordsForClass(classId));
  }, [classId, flash]);

  const absent = useMemo(() => students.filter((s) => !present.has(s.id)), [students, present]);

  function toggle(studentId: string) {
    setPresent((current) => {
      const next = new Set(current);
      if (next.has(studentId)) next.delete(studentId);
      else next.add(studentId);
      return next;
    });
  }

  function markAll(presentAll: boolean) {
    setPresent(new Set(presentAll ? students.map((s) => s.id) : []));
  }

  function save() {
    const record: SavedAttendance = {
      date,
      present: students.filter((s) => present.has(s.id)).map((s) => s.id),
      absent: absent.map((s) => s.id),
      savedAt: new Date().toISOString(),
    };
    saveAttendance(classId, record);
    setFlash(
      `Attendance saved for ${date} — ${record.present.length} present, ${record.absent.length} absent.`,
    );
  }

  const percent =
    students.length === 0 ? 0 : Math.round((present.size / students.length) * 100);

  if (allotted.length === 0) {
    return (
      <div className="rounded-md border border-line bg-surface px-4 py-8 text-center">
        <p className="text-sm font-semibold text-ink">No section is allotted to you yet</p>
        <p className="mx-auto mt-1 max-w-md text-xs text-muted">
          Sections appear once a subject in that programme and year is allotted to your faculty
          record. The Principal can allot subjects from Courses &amp; Subjects.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-md border border-line bg-surface">
      <div className="border-b border-line bg-page px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex min-w-[12rem] flex-1 flex-col gap-1">
            <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">
              Class
            </span>
            <select
              value={classId}
              onChange={(event) => setClassId(event.target.value)}
              className="h-9 rounded border border-line bg-surface px-2 text-sm text-ink focus:border-navy focus:ring-1 focus:ring-navy focus:outline-none"
            >
              {allotted.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">
              Date
            </span>
            <input
              type="date"
              value={date}
              max={todayIso()}
              onChange={(event) => setDate(event.target.value)}
              className="h-9 rounded border border-line bg-surface px-2 text-sm text-ink focus:border-navy focus:ring-1 focus:ring-navy focus:outline-none"
            />
          </label>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => markAll(true)}
              className="h-9 rounded border border-line px-3 text-xs font-semibold text-ink hover:bg-surface"
            >
              All present
            </button>
            <button
              type="button"
              onClick={() => markAll(false)}
              className="h-9 rounded border border-line px-3 text-xs font-semibold text-ink hover:bg-surface"
            >
              All absent
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 border-b border-line px-4 py-2.5 text-sm sm:px-5">
        <span className="text-muted">
          Strength <strong className="text-ink">{students.length}</strong>
        </span>
        <span className="text-emerald-700">
          Present <strong>{present.size}</strong>
        </span>
        <span className="text-rose-700">
          Absent <strong>{absent.length}</strong>
        </span>
        <span className="ml-auto rounded border border-line bg-page px-2 py-1 text-xs font-semibold text-navy">
          {percent}% today
        </span>
      </div>

      <ul className="divide-y divide-line">
        {students.map((student, index) => {
          const isPresent = present.has(student.id);
          return (
            <li
              key={student.id}
              className="flex flex-wrap items-center gap-3 px-4 py-2.5 sm:px-5"
            >
              <span className="w-6 text-xs text-muted">{index + 1}.</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{student.name}</p>
                <p className="font-mono text-[11px] text-muted">{student.roll}</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => !isPresent && toggle(student.id)}
                  aria-pressed={isPresent}
                  className={cn(
                    "rounded border px-2.5 py-1 text-xs font-semibold",
                    isPresent
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-line bg-surface text-muted hover:bg-page",
                  )}
                >
                  Present
                </button>
                <button
                  type="button"
                  onClick={() => isPresent && toggle(student.id)}
                  aria-pressed={!isPresent}
                  className={cn(
                    "rounded border px-2.5 py-1 text-xs font-semibold",
                    !isPresent
                      ? "border-rose-600 bg-rose-600 text-white"
                      : "border-line bg-surface text-muted hover:bg-page",
                  )}
                >
                  Absent
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center gap-3 border-t border-line bg-page px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={save}
          className="rounded bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy-dark"
        >
          Submit attendance
        </button>
        {flash ? (
          <p role="status" className="text-sm font-medium text-emerald-700">
            {flash}
          </p>
        ) : (
          <p className="text-xs text-muted">
            Saved mark is shown to students in their attendance module.
          </p>
        )}
      </div>

      {history.length > 0 ? (
        <div className="border-t border-line px-4 py-3 sm:px-5">
          <p className="text-[11px] font-semibold tracking-wide text-muted uppercase">
            Recently submitted for this class
          </p>
          <ul className="mt-2 space-y-1 text-sm">
            {history.slice(0, 4).map((record) => (
              <li key={record.date} className="flex items-center justify-between">
                <span className="text-ink">{record.date}</span>
                <span className="text-xs text-muted">
                  {record.present.length} present · {record.absent.length} absent
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
