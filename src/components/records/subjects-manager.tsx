"use client";

import { useMemo, useState } from "react";
import { Badge, DataTable, StatCard, cn } from "@/components/ui";
import { useProgrammes } from "@/lib/programmes";
import { addSubject, deleteSubject, mergeList, updateSubject, useRecords } from "@/lib/records";
import type { Subject } from "@/lib/types";
import {
  Field,
  LINK_BUTTON,
  Modal,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  SelectInput,
  TextInput,
} from "./form-kit";
import type { DepartmentOption } from "./students-manager";

const YEAR_LABEL: Record<number, string> = { 1: "1st", 2: "2nd", 3: "3rd", 4: "4th" };

export interface FacultyOption {
  id: string;
  name: string;
  deptId: string;
}

interface FormState {
  id?: string;
  code: string;
  name: string;
  deptId: string;
  year: string;
  credits: string;
  facultyId: string;
}

function blankForm(deptId: string, year = "1"): FormState {
  return {
    code: "",
    name: "",
    deptId: deptId || "gd",
    year,
    credits: "4",
    facultyId: "",
  };
}

export function SubjectsManager({
  base,
  faculty,
}: {
  base: Subject[];
  faculty: FacultyOption[];
}) {
  // Live programme list: seeded programmes plus anything added on Programs & Sections.
  const { programmes } = useProgrammes();
  const departments: DepartmentOption[] = programmes.map((dept) => ({
    id: dept.id,
    code: dept.code,
    name: dept.name,
  }));
  const records = useRecords();
  const subjects = useMemo(() => mergeList<Subject>(base, records.subjects), [base, records.subjects]);

  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("");
  const [year, setYear] = useState("");
  const [form, setForm] = useState<FormState | null>(null);
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subjects.filter((subject) => {
      if (q && !`${subject.name} ${subject.code} ${subject.facultyName}`.toLowerCase().includes(q)) {
        return false;
      }
      if (dept && subject.deptId !== dept) return false;
      if (year && String(subject.year) !== year) return false;
      return true;
    });
  }, [subjects, query, dept, year]);

  const totalCredits = filtered.reduce((sum, subject) => sum + subject.credits, 0);
  const programmeCount = new Set(filtered.map((subject) => subject.deptId)).size;

  const deptFaculty = form
    ? faculty.filter((member) => member.deptId === form.deptId)
    : faculty;

  function openAdd() {
    const draft = blankForm(dept, year || "1");
    setError("");
    setForm({ ...draft, code: suggestCode(draft.deptId, Number(draft.year)) });
  }

  function openEdit(subject: Subject) {
    setError("");
    setForm({
      id: subject.id,
      code: subject.code,
      name: subject.name,
      deptId: subject.deptId,
      year: String(subject.year),
      credits: String(subject.credits),
      facultyId: subject.facultyId,
    });
  }

  function suggestCode(deptId: string, subjectYear: number): string {
    const department = departments.find((item) => item.id === deptId);
    const prefix = `${department?.code ?? deptId.toUpperCase()}-${subjectYear}`;
    const used = subjects
      .filter((subject) => subject.deptId === deptId && subject.year === subjectYear)
      .map((subject) => Number(subject.code.split("-")[1]?.slice(1) ?? 0))
      .filter((value) => Number.isFinite(value));
    const next = (Math.max(0, ...used) || 0) + 1;
    return `${prefix}0${next}`;
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;

    const code = form.code.trim().toUpperCase();
    const name = form.name.trim();

    if (!code || !name) {
      setError("Subject code and subject name are both required.");
      return;
    }
    const clash = subjects.some(
      (subject) => subject.code.toUpperCase() === code && subject.id !== form.id,
    );
    if (clash) {
      setError(`Code ${code} is already used by another subject.`);
      return;
    }

    const member = faculty.find((item) => item.id === form.facultyId);
    const record: Subject = {
      id: form.id ?? `local-sub-${Date.now()}`,
      code,
      name,
      deptId: form.deptId,
      year: Number(form.year) || 1,
      credits: Math.max(0, Math.min(12, Number(form.credits) || 0)),
      facultyId: member?.id ?? "",
      facultyName: member?.name ?? "Not allotted",
    };

    if (form.id) updateSubject(record);
    else addSubject(record);
    setForm(null);
    setError("");
  }

  function remove(subject: Subject) {
    const confirmed = window.confirm(
      `Remove ${subject.name} (${subject.code}) from the subject register?\n\nThis only affects this browser's demo data.`,
    );
    if (confirmed) deleteSubject(subject.id);
  }

  return (
    <div>
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          label="Subjects listed"
          value={String(filtered.length)}
          hint={`${subjects.length} in the full curriculum`}
        />
        <StatCard
          label="Credits offered"
          value={String(totalCredits)}
          accent="saffron"
          hint="Sum of credits in current view"
        />
        <StatCard
          label="Programmes"
          value={String(programmeCount)}
          accent="green"
          hint={`${departments.length} programmes in the institute`}
        />
      </div>

      <div className="mb-3 flex flex-wrap items-end gap-2 no-print rounded-md border border-line bg-surface px-3 py-3">
        <label className="flex min-w-40 flex-1 flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">Search</span>
          <TextInput
            type="search"
            value={query}
            placeholder="Subject name, code or faculty"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">Programme</span>
          <SelectInput value={dept} onChange={(event) => setDept(event.target.value)}>
            <option value="">All programmes</option>
            {departments.map((item) => (
              <option key={item.id} value={item.id}>
                {item.code} — {item.name}
              </option>
            ))}
          </SelectInput>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">Year</span>
          <SelectInput value={year} onChange={(event) => setYear(event.target.value)}>
            <option value="">All years</option>
            {[1, 2, 3].map((value) => (
              <option key={value} value={String(value)}>
                {YEAR_LABEL[value]} Year
              </option>
            ))}
          </SelectInput>
        </label>

        <button type="button" onClick={openAdd} className={cn(PRIMARY_BUTTON, "h-9")}>
          + Add subject
        </button>

        {query || dept || year ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setDept("");
              setYear("");
            }}
            className={cn(SECONDARY_BUTTON, "h-9")}
          >
            Reset
          </button>
        ) : null}
      </div>

      <div className="rounded-md border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-page px-4 py-2 text-xs text-muted">
          <span>
            <strong className="text-ink">{filtered.length}</strong> subjects listed
            {dept || year || query ? " in this view" : " across all programmes"}
          </span>
          <span>Subjects you add are stored in this browser only</span>
        </div>

        <DataTable
          columns={[
            { label: "Code" },
            { label: "Subject" },
            { label: "Programme" },
            { label: "Year", align: "center" },
            { label: "Credits", align: "center" },
            { label: "Faculty allotted" },
            { label: "Actions", align: "right" },
          ]}
          rows={filtered.map((subject) => {
            const department = departments.find((item) => item.id === subject.deptId);
            return [
              <span key={`${subject.id}-code`} className="font-mono text-xs whitespace-nowrap">
                {subject.code}
              </span>,
              <div key={`${subject.id}-name`}>
                <p className="font-medium text-ink">{subject.name}</p>
                {subject.id.startsWith("local-") ? <Badge tone="info">New</Badge> : null}
              </div>,
              department ? `${department.code} — ${department.name}` : subject.deptId,
              YEAR_LABEL[subject.year] ?? subject.year,
              subject.credits,
              <span key={`${subject.id}-fac`} className="text-muted">
                {subject.facultyName || "Not allotted"}
              </span>,
              <div key={`${subject.id}-actions`} className="flex justify-end gap-1">
                <button type="button" onClick={() => openEdit(subject)} className={LINK_BUTTON}>
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => remove(subject)}
                  className={cn(LINK_BUTTON, "border-rose-200 text-rose-700 hover:bg-rose-50")}
                >
                  Delete
                </button>
              </div>,
            ];
          })}
          empty="No subject matches the selected filters."
          footer={
            <span>
              {records.subjects.added.length} added · {Object.keys(records.subjects.edited).length}{" "}
              edited · {records.subjects.deleted.length} deleted in this browser
            </span>
          }
        />
      </div>

      {form ? (
        <Modal
          title={form.id ? "Edit subject" : "Add subject"}
          description="Subject codes must be unique. Faculty allotment is optional and can be changed later."
          onClose={() => {
            setForm(null);
            setError("");
          }}
          footer={
            <>
              <button
                type="button"
                onClick={() => {
                  setForm(null);
                  setError("");
                }}
                className={SECONDARY_BUTTON}
              >
                Cancel
              </button>
              <button type="submit" form="subject-form" className={PRIMARY_BUTTON}>
                {form.id ? "Save changes" : "Add subject"}
              </button>
            </>
          }
        >
          <form id="subject-form" onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
            <Field label="Subject code" hint="e.g. GD-105">
              <TextInput
                value={form.code}
                onChange={(event) => setForm({ ...form, code: event.target.value })}
                placeholder="GD-105"
                required
              />
            </Field>

            <Field label="Subject name">
              <TextInput
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Typography II"
                required
              />
            </Field>

            <Field label="Programme">
              <SelectInput
                value={form.deptId}
                onChange={(event) => {
                  const nextDept = event.target.value;
                  const nextYear = Number(form.year) || 1;
                  setForm({
                    ...form,
                    deptId: nextDept,
                    facultyId: "",
                    code: form.id ? form.code : suggestCode(nextDept, nextYear),
                  });
                }}
              >
                {departments.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.code} — {item.name}
                  </option>
                ))}
              </SelectInput>
            </Field>

            <Field label="Year">
              <SelectInput
                value={form.year}
                onChange={(event) => {
                  const nextYear = event.target.value;
                  setForm({
                    ...form,
                    year: nextYear,
                    code: form.id ? form.code : suggestCode(form.deptId, Number(nextYear) || 1),
                  });
                }}
              >
                {[1, 2, 3].map((value) => (
                  <option key={value} value={String(value)}>
                    {YEAR_LABEL[value]} Year
                  </option>
                ))}
              </SelectInput>
            </Field>

            <Field label="Credits">
              <TextInput
                type="number"
                min={0}
                max={12}
                value={form.credits}
                onChange={(event) => setForm({ ...form, credits: event.target.value })}
              />
            </Field>

            <Field label="Faculty allotted">
              <SelectInput
                value={form.facultyId}
                onChange={(event) => setForm({ ...form, facultyId: event.target.value })}
              >
                <option value="">Not allotted</option>
                {deptFaculty.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </SelectInput>
            </Field>

            {error ? (
              <p className="sm:col-span-2 rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {error}
              </p>
            ) : null}
          </form>
        </Modal>
      ) : null}
    </div>
  );
}
