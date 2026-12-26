"use client";

import { useMemo, useState } from "react";
import { TimetableButton } from "@/components/download-buttons";
import { PrintButton } from "@/components/print-button";
import { TimetableGrid } from "@/components/timetable-grid";
import { KeyValue, SectionCard } from "@/components/ui";
import { useSubjects } from "@/lib/records";
import { allottedRoomFor, useRooms } from "@/lib/rooms";
import { buildTimetable, type TimetableClassInfo } from "@/lib/timetable";
import type { Subject } from "@/lib/types";

const YEAR_LABEL: Record<number, string> = { 1: "1st Year", 2: "2nd Year", 3: "3rd Year", 4: "4th Year" };

/**
 * Weekly time table for one class, generated in the browser from the merged
 * subject list (seeded curriculum + subjects added on Courses & Subjects).
 * The PDF download uses exactly the same rows, so screen and print always match.
 */
export function TimetableBoard({
  classes,
  baseSubjects,
  initialClassId,
  lockClass = false,
  academicTerm,
}: {
  classes: TimetableClassInfo[];
  baseSubjects: Subject[];
  initialClassId?: string;
  lockClass?: boolean;
  academicTerm: string;
}) {
  const subjects = useSubjects(baseSubjects);
  const { rooms } = useRooms();

  const departments = useMemo(() => {
    const seen = new Map<string, { id: string; code: string; name: string }>();
    for (const cls of classes) {
      if (!seen.has(cls.deptId)) {
        seen.set(cls.deptId, { id: cls.deptId, code: cls.deptCode, name: cls.deptName });
      }
    }
    return [...seen.values()];
  }, [classes]);

  const [classId, setClassId] = useState(initialClassId ?? classes[0]?.id ?? "");
  const current = classes.find((cls) => cls.id === classId) ?? classes[0];

  // The Labs & Classrooms allotment wins over the seeded room number, so a
  // re-allotted lab shows up on the time table (and its PDF) immediately.
  const allottedRoom = current ? allottedRoomFor(rooms, current.id, "lab") : undefined;
  const effectiveRoom = allottedRoom ?? current?.room;

  const rows = useMemo(
    () => (current ? buildTimetable({ ...current, room: effectiveRoom ?? current.room }, subjects) : []),
    [current, subjects, effectiveRoom],
  );

  if (!current) {
    return (
      <p className="rounded border border-dashed border-line bg-page px-3 py-6 text-center text-sm text-muted">
        No class is available for this account yet.
      </p>
    );
  }

  const years = [...new Set(classes.map((cls) => cls.year))].sort((a, b) => a - b);
  const sections = [...new Set(classes.map((cls) => cls.section))].sort();

  function select(nextDept: string, nextYear: number, nextSection: string) {
    const match =
      classes.find(
        (cls) => cls.deptId === nextDept && cls.year === nextYear && cls.section === nextSection,
      ) ?? classes.find((cls) => cls.deptId === nextDept && cls.year === nextYear);
    if (match) setClassId(match.id);
  }

  return (
    <div className="space-y-4">
      {lockClass ? (
        <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-surface px-3 py-2.5">
          <p className="text-sm text-ink">
            <strong>{current.label}</strong>
            <span className="ml-2 text-xs text-muted">Class teacher {current.classTeacher}</span>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <PrintButton label="Print time table" />
            <TimetableButton
              className={current.label}
              classTeacher={current.classTeacher}
              room={effectiveRoom ?? current.room}
              strength={current.strength}
              rows={rows}
            />
          </div>
        </div>
      ) : (
        <div className="no-print rounded-md border border-line bg-surface px-3 py-3">
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex min-w-40 flex-1 flex-col gap-1">
              <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">
                Programme
              </span>
              <select
                value={current.deptId}
                onChange={(event) =>
                  select(event.target.value, current.year, current.section)
                }
                className="h-9 rounded border border-line bg-surface px-2 text-sm text-ink focus:border-navy focus:ring-1 focus:ring-navy focus:outline-none"
              >
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.code} — {dept.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">
                Year
              </span>
              <select
                value={current.year}
                onChange={(event) =>
                  select(current.deptId, Number(event.target.value), current.section)
                }
                className="h-9 rounded border border-line bg-surface px-2 text-sm text-ink focus:border-navy focus:ring-1 focus:ring-navy focus:outline-none"
              >
                {years.map((year) => (
                  <option key={year} value={year}>
                    {YEAR_LABEL[year] ?? `Year ${year}`}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">
                Section
              </span>
              <select
                value={current.section}
                onChange={(event) =>
                  select(current.deptId, current.year, event.target.value)
                }
                className="h-9 rounded border border-line bg-surface px-2 text-sm text-ink focus:border-navy focus:ring-1 focus:ring-navy focus:outline-none"
              >
                {sections.map((section) => (
                  <option key={section} value={section}>
                    Section {section}
                  </option>
                ))}
              </select>
            </label>

            <div className="ml-auto flex flex-wrap items-center gap-2">
              <PrintButton label="Print time table" />
              <TimetableButton
                className={current.label}
                classTeacher={current.classTeacher}
                room={effectiveRoom ?? current.room}
                strength={current.strength}
                rows={rows}
              />
            </div>
          </div>
        </div>
      )}

      <SectionCard
        title={current.label}
        description={`Class teacher ${current.classTeacher} · Room ${effectiveRoom ?? current.room} · Strength ${current.strength} · Attendance ${current.attendance}% · ${academicTerm}`}
        bodyClassName="px-0 py-0 sm:px-0"
      >
        <div className="px-3 py-3 sm:px-4">
          <TimetableGrid rows={rows} />
        </div>
      </SectionCard>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Class particulars" description="Details as recorded in the academic register">
          <KeyValue
            columns={2}
            items={[
              { label: "Programme", value: current.deptName },
              { label: "Class", value: `${current.deptCode}-${current.year}0${current.section === "A" ? "1" : "2"}` },
              { label: "Class teacher", value: current.classTeacher },
              { label: "Lab", value: effectiveRoom ?? current.room },
              { label: "Strength", value: current.strength },
              { label: "Term", value: academicTerm },
            ]}
          />
        </SectionCard>

        <SectionCard title="Period timings" description="Institute-wide bell schedule">
          <ul className="space-y-1.5 text-sm">
            {[
              ["1st Period", "09:30 – 10:25"],
              ["2nd Period", "10:25 – 11:20"],
              ["Short Break", "11:20 – 11:30"],
              ["3rd Period", "11:30 – 12:25"],
              ["4th Period", "12:25 – 13:20"],
              ["Lunch Break", "13:20 – 14:00"],
              ["5th Period", "14:00 – 14:55"],
              ["6th Period", "14:55 – 15:50"],
            ].map(([label, time]) => (
              <li key={label} className="flex items-center justify-between border-b border-line/60 pb-1 last:border-0">
                <span className="text-ink">{label}</span>
                <span className="font-mono text-xs text-muted">{time}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">
            Saturday: periods 1 to 3 only. Practical sessions run as two consecutive periods in the
            lab and are marked in the grid.
          </p>
        </SectionCard>
      </div>
    </div>
  );
}
