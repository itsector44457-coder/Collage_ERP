"use client";

import { useEffect, useMemo, useState } from "react";
import { savedMarks, saveMarks } from "@/lib/demo-store";
import { useSubjects } from "@/lib/records";
import type { Subject } from "@/lib/types";
import { cn } from "./ui";

interface StudentRow {
  id: string;
  name: string;
  roll: string;
}

interface SubjectOption {
  code: string;
  name: string;
}

interface ClassOption {
  id: string;
  label: string;
  deptId: string;
  year: number;
}

export function MarksEntry({
  classes,
  studentsByClass,
  baseSubjects,
  facultyId,
}: {
  classes: ClassOption[];
  studentsByClass: Record<string, StudentRow[]>;
  baseSubjects: Subject[];
  facultyId: string;
}) {
  const allSubjects = useSubjects(baseSubjects);

  // Sections and subject codes come from the (seeded + locally added) allotment,
  // so a subject added on Courses & Subjects is instantly available here.
  const allotted = useMemo(() => {
    const mine = allSubjects.filter((subject) => subject.facultyId === facultyId);
    return classes.filter((cls) =>
      mine.some((subject) => subject.deptId === cls.deptId && subject.year === cls.year),
    );
  }, [classes, allSubjects, facultyId]);

  const subjectsByClass = useMemo(() => {
    const mine = allSubjects.filter((subject) => subject.facultyId === facultyId);
    const map: Record<string, SubjectOption[]> = {};
    for (const cls of allotted) {
      map[cls.id] = mine
        .filter((subject) => subject.deptId === cls.deptId && subject.year === cls.year)
        .map((subject) => ({ code: subject.code, name: subject.name }));
    }
    return map;
  }, [allotted, allSubjects, facultyId]);

  const [classId, setClassId] = useState(allotted[0]?.id ?? "");
  const subjects = subjectsByClass[classId] ?? [];
  const [subjectCode, setSubjectCode] = useState(
    subjectsByClass[allotted[0]?.id ?? ""]?.[0]?.code ?? "",
  );
  const [marks, setMarks] = useState<Record<string, string>>({});
  const [flash, setFlash] = useState<string | null>(null);

  const students = useMemo(() => studentsByClass[classId] ?? [], [studentsByClass, classId]);

  useEffect(() => {
    if (!allotted.some((option) => option.id === classId)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setClassId(allotted[0]?.id ?? "");
    }
  }, [allotted, classId]);

  useEffect(() => {
    const available = subjectsByClass[classId] ?? [];
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSubjectCode(available[0]?.code ?? "");
  }, [classId, subjectsByClass]);

  useEffect(() => {
    if (!subjectCode) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMarks({});
      return;
    }
    const stored = savedMarks(classId, subjectCode);
    const next: Record<string, string> = {};
    for (const student of students) {
      if (typeof stored[student.id] === "number") next[student.id] = String(stored[student.id]);
    }
    setMarks(next);
    setFlash(null);
  }, [classId, subjectCode, students]);

  const summary = useMemo(() => {
    const values = students
      .map((student) => Number.parseInt(marks[student.id] ?? "", 10))
      .filter((value) => Number.isFinite(value));
    if (values.length === 0) return { entered: 0, average: 0, passed: 0 };
    const passed = values.filter((value) => value >= 40).length;
    return {
      entered: values.length,
      average: Math.round(values.reduce((sum, value) => sum + value, 0) / values.length),
      passed,
    };
  }, [students, marks]);

  function update(studentId: string, value: string) {
    if (value === "") {
      setMarks((current) => ({ ...current, [studentId]: "" }));
      return;
    }
    const numeric = Math.max(0, Math.min(100, Number(value)));
    if (Number.isNaN(numeric)) return;
    setMarks((current) => ({ ...current, [studentId]: String(numeric) }));
  }

  function submit() {
    const payload: Record<string, number> = {};
    for (const student of students) {
      const value = Number.parseInt(marks[student.id] ?? "", 10);
      if (Number.isFinite(value)) payload[student.id] = value;
    }
    saveMarks(classId, subjectCode, payload);
    setFlash(
      `Marks saved for ${Object.keys(payload).length} students · ${subjectCode}`,
    );
  }

  function grade(marksValue: string): string {
    const value = Number.parseInt(marksValue, 10);
    if (!Number.isFinite(value)) return "—";
    if (value >= 90) return "O";
    if (value >= 80) return "A+";
    if (value >= 70) return "A";
    if (value >= 60) return "B+";
    if (value >= 50) return "B";
    if (value >= 40) return "C";
    return "F";
  }

  if (allotted.length === 0) {
    return (
      <div className="rounded-md border border-line bg-surface px-4 py-8 text-center">
        <p className="text-sm font-semibold text-ink">No subject is allotted to you yet</p>
        <p className="mx-auto mt-1 max-w-md text-xs text-muted">
          Marks entry opens once a subject in that programme and year is allotted to your faculty
          record. The Principal can allot subjects from Courses &amp; Subjects.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-md border border-line bg-surface">
      <div className="flex flex-wrap items-end gap-3 border-b border-line bg-page px-4 py-3 sm:px-5">
        <label className="flex min-w-[11rem] flex-1 flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">Class</span>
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

        <label className="flex min-w-[14rem] flex-1 flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">Subject</span>
          <select
            value={subjectCode}
            onChange={(event) => setSubjectCode(event.target.value)}
            className="h-9 rounded border border-line bg-surface px-2 text-sm text-ink focus:border-navy focus:ring-1 focus:ring-navy focus:outline-none"
          >
            {subjects.map((subject) => (
              <option key={subject.code} value={subject.code}>
                {subject.code} — {subject.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4 border-b border-line px-4 py-2.5 text-sm sm:px-5">
        <span className="text-muted">
          Students <strong className="text-ink">{students.length}</strong>
        </span>
        <span className="text-muted">
          Entered <strong className="text-ink">{summary.entered}</strong>
        </span>
        <span className="text-muted">
          Average <strong className="text-ink">{summary.average}</strong>
        </span>
        <span className="ml-auto text-xs text-muted">Passing marks: 40</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-sm">
          <thead>
            <tr className="border-b border-line bg-page text-xs tracking-wide text-navy uppercase">
              <th className="px-4 py-2 text-left font-semibold">Roll No.</th>
              <th className="px-3 py-2 text-left font-semibold">Student</th>
              <th className="px-3 py-2 text-right font-semibold">Marks (100)</th>
              <th className="px-3 py-2 text-center font-semibold">Grade</th>
              <th className="px-4 py-2 text-right font-semibold">Result</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => {
              const value = marks[student.id] ?? "";
              const numeric = Number.parseInt(value, 10);
              return (
                <tr key={student.id} className="border-b border-line/70 last:border-0">
                  <td className="px-4 py-2 font-mono text-xs">{student.roll}</td>
                  <td className="px-3 py-2 text-ink">{student.name}</td>
                  <td className="px-3 py-2 text-right">
                    <input
                      inputMode="numeric"
                      value={value}
                      onChange={(event) => update(student.id, event.target.value)}
                      className="h-8 w-20 rounded border border-line bg-surface px-2 text-right text-sm text-ink focus:border-navy focus:ring-1 focus:ring-navy focus:outline-none"
                      placeholder="—"
                      aria-label={`Marks for ${student.name}`}
                    />
                  </td>
                  <td className="px-3 py-2 text-center font-semibold text-navy">{grade(value)}</td>
                  <td className="px-4 py-2 text-right">
                    {Number.isFinite(numeric) ? (
                      <span
                        className={cn(
                          "text-xs font-semibold",
                          numeric >= 40 ? "text-emerald-700" : "text-rose-700",
                        )}
                      >
                        {numeric >= 40 ? "Pass" : "Fail"}
                      </span>
                    ) : (
                      <span className="text-xs text-muted">Pending</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-line bg-page px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={submit}
          className="rounded bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy-dark"
        >
          Save marks
        </button>
        {flash ? (
          <p role="status" className="text-sm font-medium text-emerald-700">
            {flash}
          </p>
        ) : (
          <p className="text-xs text-muted">Marks are saved against the subject and class.</p>
        )}
      </div>
    </div>
  );
}
