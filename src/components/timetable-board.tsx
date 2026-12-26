"use client";

import { useMemo, useState } from "react";
import { TimetableButton } from "@/components/download-buttons";
import { PrintButton } from "@/components/print-button";
import { TimetableGrid } from "@/components/timetable-grid";
import { KeyValue, SectionCard } from "@/components/ui";
import {
  Field,
  Modal,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  SelectInput,
  TextInput,
} from "@/components/records/form-kit";
import { useProgrammes, mergeClasses } from "@/lib/programmes";
import { useSubjects } from "@/lib/records";
import { allottedRoomFor, useRooms } from "@/lib/rooms";
import {
  applyOverrides,
  buildTimetable,
  editedSlotKeys,
  PERIODS,
  slotKey,
  type TimetableClassInfo,
} from "@/lib/timetable";
import { useTimetable } from "@/lib/timetable-store";
import type { Subject, TimetableCell } from "@/lib/types";
import { DAYS } from "@/lib/timetable";

const YEAR_LABEL: Record<number, string> = { 1: "1st Year", 2: "2nd Year", 3: "3rd Year", 4: "4th Year" };

interface Editing {
  day: number;
  period: number;
  cell: TimetableCell | null;
  subject: string;
  code: string;
  faculty: string;
  room: string;
  kind: "Theory" | "Lab";
}

/**
 * Weekly time table for one class, generated in the browser from the merged
 * subject list (seeded curriculum + subjects added on Courses & Subjects) and
 * then overlaid with whatever the office edited — one period at a time, saved
 * in this browser. The PDF download uses the same rows.
 */
export function TimetableBoard({
  classes,
  baseSubjects,
  initialClassId,
  lockClass = false,
  editable = false,
  academicTerm,
}: {
  classes: TimetableClassInfo[];
  baseSubjects: Subject[];
  initialClassId?: string;
  lockClass?: boolean;
  /** Admin only: click a period to change subject, faculty, room or free it. */
  editable?: boolean;
  academicTerm: string;
}) {
  const subjects = useSubjects(baseSubjects);
  const { rooms } = useRooms();
  const { programmes } = useProgrammes();
  // A programme added on Programs & Sections gets a time-table of its own.
  const allClasses = useMemo(() => mergeClasses(classes, programmes), [classes, programmes]);
  const { classes: overrides, setCell, revertCell, resetClass } = useTimetable();

  const departments = useMemo(() => {
    const seen = new Map<string, { id: string; code: string; name: string }>();
    for (const cls of allClasses) {
      if (!seen.has(cls.deptId)) {
        seen.set(cls.deptId, { id: cls.deptId, code: cls.deptCode, name: cls.deptName });
      }
    }
    return [...seen.values()];
  }, [allClasses]);

  const [classId, setClassId] = useState(initialClassId ?? allClasses[0]?.id ?? "");
  const [editing, setEditing] = useState<Editing | null>(null);
  const [error, setError] = useState("");

  const current = allClasses.find((cls) => cls.id === classId) ?? allClasses[0];

  // The Labs & Classrooms allotment wins over the seeded room number, so a
  // re-allotted lab shows up on the time table (and its PDF) immediately.
  const allottedRoom = current ? allottedRoomFor(rooms, current.id, "lab") : undefined;
  const effectiveRoom = allottedRoom ?? current?.room;

  const generated = useMemo(
    () => (current ? buildTimetable({ ...current, room: effectiveRoom ?? current.room }, subjects) : []),
    [current, subjects, effectiveRoom],
  );

  const rows = useMemo(
    () => (current ? applyOverrides(generated, current.id, overrides) : []),
    [generated, overrides, current],
  );

  const editedSlots = useMemo(
    () => (current ? editedSlotKeys(overrides, current.id) : new Set<string>()),
    [overrides, current],
  );

  const classSubjects = useMemo(
    () =>
      current
        ? subjects.filter(
            (subject) => subject.deptId === current.deptId && subject.year === current.year,
          )
        : [],
    [subjects, current],
  );

  if (!current) {
    return (
      <p className="rounded border border-dashed border-line bg-page px-3 py-6 text-center text-sm text-muted">
        No class is available for this account yet.
      </p>
    );
  }

  const years = [...new Set(allClasses.map((cls) => cls.year))].sort((a, b) => a - b);
  const sections = [...new Set(allClasses.map((cls) => cls.section))].sort();

  function select(nextDept: string, nextYear: number, nextSection: string) {
    const match =
      allClasses.find(
        (cls) => cls.deptId === nextDept && cls.year === nextYear && cls.section === nextSection,
      ) ?? allClasses.find((cls) => cls.deptId === nextDept && cls.year === nextYear);
    if (match) setClassId(match.id);
  }

  function openEditor(day: number, period: number, cell: TimetableCell | null) {
    if (!editable) return;
    setError("");
    setEditing({
      day,
      period,
      cell,
      subject: cell?.subject ?? "",
      code: cell?.code ?? "",
      faculty: cell?.faculty ?? "",
      room: cell?.room ?? effectiveRoom ?? current?.room ?? "",
      kind: cell?.kind ?? "Theory",
    });
  }

  function saveEditor() {
    if (!editing || !current) return;
    if (!editing.subject.trim()) {
      setError("Pick a subject (or mark the period free).");
      return;
    }
    setCell(current.id, editing.day, editing.period, {
      subject: editing.subject.trim(),
      code: editing.code.trim(),
      faculty: editing.faculty.trim(),
      room: editing.room.trim(),
      kind: editing.kind,
    });
    setEditing(null);
  }

  function freePeriod() {
    if (!editing || !current) return;
    setCell(current.id, editing.day, editing.period, null);
    setEditing(null);
  }

  function undoPeriod() {
    if (!editing || !current) return;
    revertCell(current.id, editing.day, editing.period);
    setEditing(null);
  }

  const editedCount = editedSlots.size;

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
              {editable && editedCount > 0 ? (
                <button
                  type="button"
                  className={SECONDARY_BUTTON}
                  onClick={() => {
                    if (
                      typeof window !== "undefined" &&
                      window.confirm(
                        `Undo all ${editedCount} edits on ${current.label} and go back to the generated time table?`,
                      )
                    ) {
                      resetClass(current.id);
                    }
                  }}
                >
                  Undo {editedCount} edit{editedCount === 1 ? "" : "s"}
                </button>
              ) : null}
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

          {editable ? (
            <p className="mt-2 rounded border border-navy/20 bg-navy/5 px-2.5 py-1.5 text-[11.5px] text-navy">
              <strong>Edit mode:</strong> click any period to change the subject, faculty or room, or
              to keep it free. Changes save in this browser and appear on the student and faculty
              views too.
            </p>
          ) : null}
        </div>
      )}

      <SectionCard
        title={current.label}
        description={`Class teacher ${current.classTeacher} · Room ${effectiveRoom ?? current.room} · Strength ${current.strength} · Attendance ${current.attendance}% · ${academicTerm}`}
        bodyClassName="px-0 py-0 sm:px-0"
      >
        <div className="px-3 py-3 sm:px-4">
          <TimetableGrid
            rows={rows}
            onEdit={editable ? openEditor : undefined}
            editedSlots={editedSlots}
          />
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
            {PERIODS.map((slot) => (
              <li
                key={slot.label}
                className="flex items-center justify-between border-b border-line/60 pb-1 last:border-0"
              >
                <span className="text-ink">{slot.label}</span>
                <span className="font-mono text-xs text-muted">{slot.time}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">
            Saturday: periods 1 to 3 only. Practical sessions run as two consecutive periods in the
            lab and are marked in the grid.
          </p>
        </SectionCard>
      </div>

      {editing ? (
        <Modal
          title={`Edit ${DAYS[editing.day]} · ${PERIODS.find((slot) => slot.period === editing.period)?.label ?? `Period ${editing.period}`}`}
          description={`${current.label} · ${PERIODS.find((slot) => slot.period === editing.period)?.time ?? ""}`}
          onClose={() => setEditing(null)}
          footer={
            <>
              <button type="button" className={SECONDARY_BUTTON} onClick={() => setEditing(null)}>
                Cancel
              </button>
              {overrides[current.id]?.[slotKey(editing.day, editing.period)] !== undefined ? (
                <button type="button" className={SECONDARY_BUTTON} onClick={undoPeriod}>
                  Undo this edit
                </button>
              ) : null}
              <button type="button" className={SECONDARY_BUTTON} onClick={freePeriod}>
                Keep period free
              </button>
              <button type="button" className={PRIMARY_BUTTON} onClick={saveEditor}>
                Save period
              </button>
            </>
          }
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Subject *" hint="From this class curriculum">
              <SelectInput
                value={editing.subject}
                onChange={(event) => {
                  const picked = classSubjects.find((subject) => subject.name === event.target.value);
                  setEditing({
                    ...editing,
                    subject: event.target.value,
                    code: picked?.code ?? editing.code,
                    faculty: picked?.facultyName ?? editing.faculty,
                  });
                }}
              >
                <option value="">Select subject</option>
                {classSubjects.map((subject) => (
                  <option key={subject.id} value={subject.name}>
                    {subject.code} — {subject.name}
                  </option>
                ))}
                {editing.subject &&
                !classSubjects.some((subject) => subject.name === editing.subject) ? (
                  <option value={editing.subject}>{editing.subject}</option>
                ) : null}
              </SelectInput>
            </Field>

            <Field label="Subject code">
              <TextInput
                value={editing.code}
                onChange={(event) => setEditing({ ...editing, code: event.target.value })}
                placeholder="BCA-101"
              />
            </Field>

            <Field label="Faculty">
              <TextInput
                value={editing.faculty}
                onChange={(event) => setEditing({ ...editing, faculty: event.target.value })}
                placeholder="Faculty name"
              />
            </Field>

            <Field label="Room / Lab">
              <TextInput
                value={editing.room}
                onChange={(event) => setEditing({ ...editing, room: event.target.value })}
                placeholder="BCA-LAB-1"
              />
            </Field>

            <Field label="Type">
              <SelectInput
                value={editing.kind}
                onChange={(event) =>
                  setEditing({ ...editing, kind: event.target.value === "Lab" ? "Lab" : "Theory" })
                }
              >
                <option value="Theory">Theory</option>
                <option value="Lab">Lab / practical</option>
              </SelectInput>
            </Field>

            <div className="flex items-end">
              <button
                type="button"
                className={SECONDARY_BUTTON}
                onClick={() =>
                  setEditing({
                    ...editing,
                    subject: `Practical: ${editing.subject || "Lab work"}`,
                    kind: "Lab",
                  })
                }
              >
                Mark as practical
              </button>
            </div>
          </div>

          {error ? (
            <p className="mt-3 rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </p>
          ) : null}

          <p className="mt-3 rounded border border-line bg-page px-3 py-2 text-[11.5px] text-muted">
            Saving writes this one period only. “Keep period free” clears the period, and “Undo this
            edit” puts the generated period back.
          </p>
        </Modal>
      ) : null}
    </div>
  );
}
