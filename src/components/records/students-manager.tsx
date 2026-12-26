"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, DataTable, Progress, cn, statusTone } from "@/components/ui";
import { attendanceTone, number } from "@/lib/format";
import { useProgrammes } from "@/lib/programmes";
import { addStudent, deleteStudent, mergeList, updateStudent, useRecords } from "@/lib/records";
import type { Student } from "@/lib/types";
import {
  DANGER_BUTTON,
  Field,
  LINK_BUTTON,
  Modal,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  SelectInput,
  TextArea,
  TextInput,
} from "./form-kit";

export interface StudentRow extends Student {
  attendance?: number;
  feeStatus?: string;
}

export interface DepartmentOption {
  id: string;
  code: string;
  name: string;
  /** Total semesters (BCA 6, PGDCA 2, DCA 1). */
  semesters?: number;
}

const YEARS = [
  { value: "1", label: "1st Year" },
  { value: "2", label: "2nd Year" },
  { value: "3", label: "3rd Year" },
];
const SECTIONS = [
  { value: "A", label: "Section A" },
  { value: "B", label: "Section B" },
];
const CATEGORIES = ["General", "OBC", "SC", "ST", "EWS"];
const GENDERS = [
  { value: "Male", label: "Male" },
  { value: "Female", label: "Female" },
];
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const PAGE_SIZE = 10;

interface FormState {
  id?: string;
  name: string;
  roll: string;
  deptId: string;
  year: string;
  semester: string;
  section: string;
  email: string;
  phone: string;
  guardian: string;
  guardianPhone: string;
  gender: string;
  category: string;
  dob: string;
  bloodGroup: string;
  address: string;
  admissionYear: string;
  status: string;
}

/** Kept outside the component so no impure call happens during render. */
function newStudentId(): string {
  return `local-stu-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function blankForm(deptId: string, admissionYear = 2026): FormState {
  return {
    name: "",
    roll: "",
    deptId: deptId || "gd",
    year: "1",
    semester: "1",
    section: "A",
    email: "",
    phone: "",
    guardian: "",
    guardianPhone: "",
    gender: "Male",
    category: "General",
    dob: "",
    bloodGroup: "O+",
    address: "",
    admissionYear: String(admissionYear),
    status: "Active",
  };
}

export function StudentsManager({ base }: { base: StudentRow[] }) {
  const records = useRecords();
  // Live programme list — a programme added on Programs & Sections can be allotted here.
  const { programmes } = useProgrammes();
  const departments: DepartmentOption[] = programmes.map((dept) => ({
    id: dept.id,
    code: dept.code,
    name: dept.name,
    semesters: dept.semesters,
  }));
  const students = useMemo(() => {
    const byId = new Map(base.map((student) => [student.id, student]));
    return mergeList<Student>(base, records.students).map((student) => ({
      ...student,
      attendance: byId.get(student.id)?.attendance,
      feeStatus: byId.get(student.id)?.feeStatus,
    }));
  }, [base, records.students]);

  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("");
  const [year, setYear] = useState("");
  const [section, setSection] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [form, setForm] = useState<FormState | null>(null);
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students
      .filter((student) => {
        if (q && !`${student.name} ${student.roll} ${student.email}`.toLowerCase().includes(q)) {
          return false;
        }
        if (dept && student.deptId !== dept) return false;
        if (year && String(student.year) !== year) return false;
        if (section && student.section !== section) return false;
        if (statusFilter && student.status !== statusFilter) return false;
        return true;
      })
      .sort((a, b) => a.roll.localeCompare(b.roll));
  }, [students, query, dept, year, section, statusFilter]);

  const semesterOptions = (() => {
    const dept = departments.find((item) => item.id === form?.deptId);
    const total = dept?.semesters ?? Math.max(2, Number(form?.year ?? 1) * 2);
    return Math.min(12, Math.max(total, Number(form?.semester ?? 1)));
  })();

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  /** Next free roll number for a programme + admission year, e.g. 26GD013. */
  function suggestRoll(deptId: string, admissionYear: number): string {
    const department = departments.find((item) => item.id === deptId) ?? departments[0];
    const prefix = `${String(admissionYear).slice(-2)}${department?.code ?? "GD"}`;
    const serials = students
      .map((student) => student.roll)
      .filter((roll) => roll.startsWith(prefix))
      .map((roll) => Number(roll.slice(prefix.length)))
      .filter((value) => Number.isFinite(value));
    const next = (serials.length > 0 ? Math.max(...serials) : 0) + 1;
    return `${prefix}${String(next).padStart(3, "0")}`;
  }

  function openAdd() {
    const department = dept || departments[0]?.id || "gd";
    const admissionYear = 2026;
    setError("");
    setForm({
      ...blankForm(department, admissionYear),
      roll: suggestRoll(department, admissionYear),
    });
  }

  function openEdit(student: StudentRow) {
    setError("");
    setForm({
      id: student.id,
      name: student.name,
      roll: student.roll,
      deptId: student.deptId,
      year: String(student.year),
      semester: String(student.semester ?? 1),
      section: student.section,
      email: student.email,
      phone: student.phone,
      guardian: student.guardian,
      guardianPhone: student.guardianPhone,
      gender: student.gender,
      category: student.category,
      dob: student.dob,
      bloodGroup: student.bloodGroup,
      address: student.address,
      admissionYear: String(student.admissionYear),
      status: student.status,
    });
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    const department = departments.find((item) => item.id === form.deptId) ?? departments[0];
    const yearNumber = Number(form.year);
    const semesterNumber = Math.max(1, Number(form.semester) || (yearNumber - 1) * 2 + 1);
    const sectionValue = form.section as "A" | "B";
    const trimmedRoll = form.roll.trim().toUpperCase();
    const duplicate = students.some(
      (student) => student.roll.toUpperCase() === trimmedRoll && student.id !== form.id,
    );
    if (duplicate) {
      setError(`Roll number ${trimmedRoll} already exists. Use Auto to pick the next free number.`);
      return;
    }

    const existing = students.find((student) => student.id === form.id);
    const baseStudent: Student =
      existing ??
      ({
        id: newStudentId(),
        roll: form.roll,
        name: form.name,
        deptId: department.id,
        deptCode: department.code,
        deptName: department.name,
        year: yearNumber,
        semester: semesterNumber,
        section: sectionValue,
        classId: `${department.id}-${yearNumber}-${sectionValue}`,
        email: form.email,
        phone: form.phone,
        guardian: form.guardian,
        guardianPhone: form.guardianPhone,
        gender: form.gender as Student["gender"],
        category: form.category as Student["category"],
        dob: form.dob,
        bloodGroup: form.bloodGroup,
        address: form.address,
        admissionYear: Number(form.admissionYear) || 2026 - yearNumber + 1,
        status: form.status as Student["status"],
      } satisfies Student);

    const record: Student = {
      ...baseStudent,
      name: form.name.trim(),
      roll: trimmedRoll,
      deptId: department.id,
      deptCode: department.code,
      deptName: department.name,
      year: yearNumber,
      semester: semesterNumber,
      section: sectionValue,
      classId: `${department.id}-${yearNumber}-${sectionValue}`,
      email: form.email.trim(),
      phone: form.phone.trim(),
      guardian: form.guardian.trim(),
      guardianPhone: form.guardianPhone.trim(),
      gender: form.gender as Student["gender"],
      dob: form.dob,
      bloodGroup: form.bloodGroup,
      address: form.address.trim(),
      admissionYear: Number(form.admissionYear) || 2026 - yearNumber + 1,
      category: form.category as Student["category"],
      status: form.status as Student["status"],
    };

    if (form.id) updateStudent(record);
    else addStudent(record);
    setForm(null);
  }

  function remove(student: StudentRow) {
    const confirmed = window.confirm(
      `Delete ${student.name} (${student.roll}) from the student register?\n\nThis only affects this browser's demo data.`,
    );
    if (confirmed) deleteStudent(student.id);
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="mb-3 flex flex-wrap items-end gap-2 no-print rounded-md border border-line bg-surface px-3 py-3">
        <label className="flex min-w-40 flex-1 flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">Search</span>
          <TextInput
            type="search"
            value={query}
            placeholder="Name, roll number or email"
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">Programme</span>
          <SelectInput
            value={dept}
            onChange={(event) => {
              setDept(event.target.value);
              setPage(1);
            }}
          >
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
          <SelectInput
            value={year}
            onChange={(event) => {
              setYear(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All years</option>
            {YEARS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </SelectInput>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">Section</span>
          <SelectInput
            value={section}
            onChange={(event) => {
              setSection(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All sections</option>
            {SECTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </SelectInput>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">
            Status
          </span>
          <SelectInput
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
          >
            <option value="">Active · detained · alumni</option>
            <option value="Active">Active</option>
            <option value="Detained">Detained</option>
            <option value="Passed out">Passed out (alumni)</option>
          </SelectInput>
        </label>

        <button type="button" onClick={openAdd} className={cn(PRIMARY_BUTTON, "h-9")}>
          + Add student
        </button>
      </div>

      <div className="rounded-md border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-page px-4 py-2 text-xs text-muted">
          <span>
            Showing <strong className="text-ink">{rows.length}</strong> of{" "}
            <strong className="text-ink">{number(filtered.length)}</strong> students
          </span>
          <span>New records are stored in this browser only</span>
        </div>

        <DataTable
          columns={[
            { label: "Roll No." },
            { label: "Student" },
            { label: "Programme" },
            { label: "Guardian" },
            { label: "Attendance" },
            { label: "Fees" },
            { label: "Status" },
            { label: "Actions", align: "right" },
          ]}
          rows={rows.map((student) => [
            <div key={`${student.id}-roll`}>
              <span className="font-mono text-xs">{student.roll}</span>
              {student.id.startsWith("local-") ? (
                <span className="ml-1 align-middle">
                  <Badge tone="info">New</Badge>
                </span>
              ) : null}
            </div>,
            <div key={`${student.id}-name`}>
              <p className="font-medium text-ink">{student.name}</p>
              <p className="text-[11px] break-all text-muted">{student.email}</p>
            </div>,
            <div key={`${student.id}-class`}>
              <p className="text-ink">{student.deptCode}</p>
              <p className="text-[11px] text-muted">
                Sem {student.semester ?? 1} · Year {student.year} · Sec {student.section}
              </p>
            </div>,
            <div key={`${student.id}-guardian`} className="text-xs">
              <p className="text-ink">{student.guardian || "—"}</p>
              <p className="text-muted">{student.guardianPhone || "—"}</p>
            </div>,
            typeof student.attendance === "number" ? (
              <div key={`${student.id}-att`} className="w-24">
                <Progress
                  value={student.attendance}
                  tone={attendanceTone(student.attendance)}
                  showLabel
                />
              </div>
            ) : (
              <span key={`${student.id}-att-empty`} className="text-xs text-muted">New</span>
            ),
            student.feeStatus ? (
              <Badge key={`${student.id}-fee`} tone={statusTone(student.feeStatus)}>
                {student.feeStatus}
              </Badge>
            ) : (
              <Badge key={`${student.id}-fee-new`} tone="info">
                Unbilled
              </Badge>
            ),
            <Badge key={`${student.id}-status`} tone={statusTone(student.status)}>
              {student.status}
            </Badge>,
            <div key={`${student.id}-actions`} className="flex justify-end gap-1">
              <Link href={`/admin/students/${student.id}`} className={LINK_BUTTON}>
                View
              </Link>
              <button type="button" onClick={() => openEdit(student)} className={LINK_BUTTON}>
                Edit
              </button>
              <button
                type="button"
                onClick={() => remove(student)}
                className={cn(LINK_BUTTON, "border-rose-200 text-rose-700 hover:bg-rose-50")}
              >
                Delete
              </button>
            </div>,
          ])}
          empty="No student matches the filters. Try Reset, or add a new student."
        />

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2.5 text-sm">
          <span className="text-muted">
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex gap-1">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage(currentPage - 1)}
              className="rounded border border-line bg-surface px-2.5 py-1 text-xs text-ink disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage(currentPage + 1)}
              className="rounded border border-line bg-surface px-2.5 py-1 text-xs text-ink disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {form ? (
        <Modal
          title={form.id ? "Edit student" : "Add new student"}
          description="Fields marked * are required. Changes are saved in this browser."
          onClose={() => setForm(null)}
          footer={
            <>
              <button type="button" onClick={() => setForm(null)} className={SECONDARY_BUTTON}>
                Cancel
              </button>
              <button type="submit" form="student-form" className={PRIMARY_BUTTON}>
                {form.id ? "Save changes" : "Add student"}
              </button>
            </>
          }
        >
          <form id="student-form" onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
            {error ? (
              <p className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 sm:col-span-2">
                {error}
              </p>
            ) : null}

            <Field label="Full name *">
              <TextInput
                required
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="e.g. Ananya Sharma"
              />
            </Field>

            <Field label="Roll number *" hint="Unique across the register">
              <div className="flex gap-2">
                <TextInput
                  required
                  value={form.roll}
                  onChange={(event) => setForm({ ...form, roll: event.target.value })}
                  placeholder="e.g. 26GD013"
                />
                <button
                  type="button"
                  className={cn(LINK_BUTTON, "h-9 shrink-0")}
                  onClick={() =>
                    setForm({
                      ...form,
                      roll: suggestRoll(form.deptId, Number(form.admissionYear) || 2026),
                    })
                  }
                >
                  Auto
                </button>
              </div>
            </Field>

            <Field label="Programme *">
              <SelectInput
                value={form.deptId}
                onChange={(event) => setForm({ ...form, deptId: event.target.value })}
              >
                {departments.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.code} — {item.name}
                  </option>
                ))}
              </SelectInput>
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Year *">
                <SelectInput
                  value={form.year}
                  onChange={(event) => {
                    const nextYear = Number(event.target.value);
                    setForm({
                      ...form,
                      year: event.target.value,
                      semester: String((nextYear - 1) * 2 + 1),
                    });
                  }}
                >
                  {YEARS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </SelectInput>
              </Field>
              <Field label="Section *">
                <SelectInput
                  value={form.section}
                  onChange={(event) => setForm({ ...form, section: event.target.value })}
                >
                  {SECTIONS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </SelectInput>
              </Field>
            </div>

            <Field label="Semester *" hint="Promotions move this forward — BCA has 6 semesters">
              <SelectInput
                value={form.semester}
                onChange={(event) => setForm({ ...form, semester: event.target.value })}
              >
                {Array.from({ length: semesterOptions }, (_, index) => index + 1).map((value) => (
                  <option key={value} value={value}>
                    Semester {value}
                  </option>
                ))}
              </SelectInput>
            </Field>

            <p className="-mt-1 text-[11px] text-muted sm:col-span-2">
              Class allotment:{" "}
              <strong className="text-ink">
                {departments.find((item) => item.id === form.deptId)?.code ?? form.deptId} · Sem{" "}
                {form.semester} · Year {form.year} · Section {form.section}
              </strong>{" "}
              — drives attendance, time table and fee records.
            </p>

            <Field label="Email">
              <TextInput
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                placeholder="student@student.grafixguna.in"
              />
            </Field>

            <Field label="Mobile">
              <TextInput
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                placeholder="+91 98765 43210"
              />
            </Field>

            <Field label="Guardian name">
              <TextInput
                value={form.guardian}
                onChange={(event) => setForm({ ...form, guardian: event.target.value })}
              />
            </Field>

            <Field label="Guardian mobile">
              <TextInput
                value={form.guardianPhone}
                onChange={(event) => setForm({ ...form, guardianPhone: event.target.value })}
              />
            </Field>

            <Field label="Category">
              <SelectInput
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
              >
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </SelectInput>
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Gender">
                <SelectInput
                  value={form.gender}
                  onChange={(event) => setForm({ ...form, gender: event.target.value })}
                >
                  {GENDERS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </SelectInput>
              </Field>
              <Field label="Blood group">
                <SelectInput
                  value={form.bloodGroup}
                  onChange={(event) => setForm({ ...form, bloodGroup: event.target.value })}
                >
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </SelectInput>
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Date of birth">
                <TextInput
                  type="date"
                  value={form.dob}
                  onChange={(event) => setForm({ ...form, dob: event.target.value })}
                />
              </Field>
              <Field label="Admission year">
                <TextInput
                  type="number"
                  min={2015}
                  max={2030}
                  value={form.admissionYear}
                  onChange={(event) => setForm({ ...form, admissionYear: event.target.value })}
                />
              </Field>
            </div>

            <Field label="Address" className="sm:col-span-2">
              <TextArea
                value={form.address}
                onChange={(event) => setForm({ ...form, address: event.target.value })}
                placeholder="House, locality, city, pin code"
                className="min-h-16"
              />
            </Field>

            <Field label="Status">
              <SelectInput
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value })}
              >
                <option value="Active">Active</option>
                <option value="Detained">Detained</option>
                <option value="Passed out">Passed out</option>
              </SelectInput>
            </Field>
          </form>
        </Modal>
      ) : null}

      <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
        <Badge tone="info">Tip</Badge>
        Add a student and they appear instantly in the table. Use the dashboard banner to reset
        all local changes before the next demo.
        <span className={cn(DANGER_BUTTON, "hidden")} aria-hidden />
      </p>
    </div>
  );
}
