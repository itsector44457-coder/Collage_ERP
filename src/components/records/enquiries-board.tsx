"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, DataTable } from "@/components/ui";
import {
  clearEnquiries,
  deleteEnquiry,
  ENQUIRY_STATUSES,
  updateEnquiry,
  useEnquiries,
  type Enquiry,
  type EnquiryStatus,
} from "@/lib/enquiries";
import { DEPARTMENTS, STUDENTS } from "@/lib/data";
import { addStudent, mergeList, useRecords } from "@/lib/records";
import type { Student } from "@/lib/types";
import {
  DANGER_BUTTON,
  Field,
  LINK_BUTTON,
  Modal,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  SelectInput,
  TextInput,
} from "./form-kit";

interface AdmissionDraft {
  enquiry: Enquiry;
  deptId: string;
  section: "A" | "B";
  roll: string;
  admissionYear: string;
  guardian: string;
  guardianPhone: string;
  error: string;
}

function received(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso || "—";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function EnquiriesBoard() {
  const enquiries = useEnquiries();
  const records = useRecords();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [draft, setDraft] = useState<AdmissionDraft | null>(null);

  const students = useMemo(() => mergeList<Student>(STUDENTS, records.students), [records.students]);

  function suggestRoll(deptId: string, admissionYear: number): string {
    const dept = DEPARTMENTS.find((item) => item.id === deptId) ?? DEPARTMENTS[0];
    const prefix = `${String(admissionYear).slice(2)}${dept.code}`;
    const used = new Set(students.map((student) => student.roll.toUpperCase()));
    let serial = 1;
    while (used.has(`${prefix}${String(serial).padStart(3, "0")}`)) serial += 1;
    return `${prefix}${String(serial).padStart(3, "0")}`;
  }

  /** Enquiry programme strings come from the public form, so match on name or code. */
  function deptForProgramme(programme: string): string {
    const text = programme.toLowerCase();
    const match =
      DEPARTMENTS.find((dept) => dept.name.toLowerCase() === text) ??
      DEPARTMENTS.find((dept) => text.includes(dept.code.toLowerCase())) ??
      DEPARTMENTS.find((dept) => text.includes(dept.shortName.toLowerCase()));
    return match?.id ?? DEPARTMENTS[0].id;
  }

  function openAdmission(enquiry: Enquiry) {
    const year = Number(enquiry.entryYear) || new Date().getFullYear();
    const deptId = deptForProgramme(enquiry.programme);
    setDraft({
      enquiry,
      deptId,
      section: "A",
      roll: suggestRoll(deptId, year),
      admissionYear: String(year),
      guardian: "",
      guardianPhone: "",
      error: "",
    });
  }

  function admit() {
    if (!draft) return;
    const dept = DEPARTMENTS.find((item) => item.id === draft.deptId) ?? DEPARTMENTS[0];
    const year = Number(draft.admissionYear) || new Date().getFullYear();
    const roll = draft.roll.trim().toUpperCase();
    if (!roll) {
      setDraft({ ...draft, error: "Roll number is required." });
      return;
    }
    if (students.some((student) => student.roll.toUpperCase() === roll)) {
      setDraft({ ...draft, error: `Roll number ${roll} is already used. Pick another one.` });
      return;
    }
    const id = `adm-${draft.enquiry.id}`;
    const student: Student = {
      id,
      roll,
      name: draft.enquiry.name,
      deptId: dept.id,
      deptCode: dept.code,
      deptName: dept.name,
      year: 1,
      semester: 1,
      section: draft.section,
      classId: `${dept.id}-1-${draft.section}`,
      email: draft.enquiry.email,
      phone: draft.enquiry.phone,
      guardian: draft.guardian.trim() || "—",
      guardianPhone: draft.guardianPhone.trim() || draft.enquiry.phone,
      gender: "Male",
      category: "General",
      dob: "",
      bloodGroup: "",
      address: "Guna, MP",
      admissionYear: year,
      status: "Active",
    };
    addStudent(student);
    updateEnquiry(draft.enquiry.id, { status: "Admitted", studentId: id });
    setDraft(null);
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = statusFilter
      ? enquiries.filter((row) => row.status === statusFilter)
      : enquiries;
    if (!q) return base;
    return base.filter((row) =>
      `${row.name} ${row.email} ${row.phone} ${row.programme} ${row.reference} ${row.documents
        .map((document) => document.name)
        .join(" ")}`
        .toLowerCase()
        .includes(q),
    );
  }, [enquiries, query, statusFilter]);

  if (enquiries.length === 0) {
    return (
      <div className="rounded-md border border-line bg-surface p-6">
        <h2 className="text-sm font-semibold text-ink">No enquiries yet</h2>
        <p className="mt-1 max-w-xl text-sm leading-6 text-muted">
          Enquiries submitted from the public admissions form appear here instantly — they are stored
          in this browser so the demo works without a database.
        </p>
        <Link href="/admissions" className="mt-4 inline-flex" target="_blank">
          <span className={LINK_BUTTON}>Open the admissions form</span>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-end gap-2 rounded-md border border-line bg-surface px-3 py-3">
        <label className="flex min-w-48 flex-1 flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">Search</span>
          <TextInput
            type="search"
            value={query}
            placeholder="Name, phone, email or reference"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">
            Stage
          </span>
          <SelectInput
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="">All stages</option>
            {ENQUIRY_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </SelectInput>
        </label>
        <span className="self-center text-xs text-muted">
          {filtered.length} of {enquiries.length} enquiries
        </span>
        <button
          type="button"
          className={SECONDARY_BUTTON}
          onClick={() => {
            if (window.confirm("Remove every enquiry stored in this browser?")) clearEnquiries();
          }}
        >
          Clear all
        </button>
      </div>

      <div className="rounded-md border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-page px-4 py-2 text-xs text-muted">
          <span>
            Saved locally · visible only in this browser
          </span>
          <Badge tone="info">Demo data</Badge>
        </div>

        <DataTable
          columns={[
            { label: "Reference" },
            { label: "Applicant" },
            { label: "Contact" },
            { label: "Programme" },
            { label: "Message" },
            { label: "Documents" },
            { label: "Stage" },
            { label: "Received" },
            { label: "Actions", align: "right" },
          ]}
          rows={filtered.map((row) => [
            <span key={`${row.id}-ref`} className="font-mono text-xs text-ink">
              {row.reference}
            </span>,
            <div key={`${row.id}-name`}>
              <p className="font-medium text-ink">{row.name}</p>
              <p className="text-[11px] break-all text-muted">{row.email}</p>
            </div>,
            <span key={`${row.id}-phone`} className="text-xs">
              {row.phone}
            </span>,
            <div key={`${row.id}-programme`}>
              <p className="text-xs text-ink">{row.programme}</p>
              <p className="text-[11px] text-muted">Entry {row.entryYear}</p>
            </div>,
            <p key={`${row.id}-message`} className="max-w-56 text-xs leading-5 text-muted">
              {row.message ? row.message : "—"}
            </p>,
            <div key={`${row.id}-documents`} className="space-y-1">
              {row.documents.length === 0 ? (
                <span className="text-xs text-muted">—</span>
              ) : (
                row.documents.map((document) => (
                  <a
                    key={`${row.id}-${document.name}`}
                    href={document.dataUrl}
                    download={document.name}
                    className="block max-w-40 truncate text-xs font-semibold text-navy hover:underline"
                    title={`Open ${document.name}`}
                  >
                    {document.name}
                    <span className="ml-1 font-normal text-muted">
                      · {Math.max(1, Math.round(document.size / 1024))} KB
                    </span>
                  </a>
                ))
              )}
            </div>,
            <div key={`${row.id}-stage`} className="space-y-1">
              <SelectInput
                value={row.status}
                onChange={(event) =>
                  updateEnquiry(row.id, { status: event.target.value as EnquiryStatus })
                }
                className="h-7 w-32 text-xs"
              >
                {ENQUIRY_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </SelectInput>
              {row.studentId ? (
                <Link href={`/admin/students/${row.studentId}`} className="block text-[11px] font-semibold text-navy hover:underline">
                  Open student record
                </Link>
              ) : null}
            </div>,
            <span key={`${row.id}-date`} className="text-xs text-muted">
              {received(row.createdAt)}
            </span>,
            <div key={`${row.id}-actions`} className="flex flex-wrap justify-end gap-1">
              {row.studentId ? (
                <Badge tone="success">Admitted</Badge>
              ) : (
                <button
                  type="button"
                  onClick={() => openAdmission(row)}
                  className={`${LINK_BUTTON} px-2 py-1`}
                >
                  Admit
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Delete enquiry ${row.reference} from ${row.name}?`)) {
                    deleteEnquiry(row.id);
                  }
                }}
                className={`${DANGER_BUTTON} px-2 py-1 text-xs`}
              >
                Delete
              </button>
            </div>,
          ])}
          empty="No enquiry matches this search."
        />
      </div>

      <p className="mt-3 text-xs text-muted">
        Tip: submit the public form at <span className="font-medium text-ink">/admissions</span> in
        another tab — the enquiry appears here as soon as you come back. Use{" "}
        <strong className="text-ink">Admit</strong> to turn an enquiry into a student record; the
        admission appears on Students, Fees and Attendance immediately.
      </p>

      {draft ? (
        <Modal
          title={`Admit ${draft.enquiry.name}`}
          description={`${draft.enquiry.reference} · ${draft.enquiry.programme} · entry ${draft.enquiry.entryYear}`}
          onClose={() => setDraft(null)}
          footer={
            <>
              <button type="button" className={SECONDARY_BUTTON} onClick={() => setDraft(null)}>
                Cancel
              </button>
              <button type="button" className={PRIMARY_BUTTON} onClick={admit}>
                Create student record
              </button>
            </>
          }
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Programme *">
              <SelectInput
                value={draft.deptId}
                onChange={(event) => {
                  const deptId = event.target.value;
                  setDraft({
                    ...draft,
                    deptId,
                    roll: suggestRoll(deptId, Number(draft.admissionYear) || new Date().getFullYear()),
                  });
                }}
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.code} — {dept.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Roll number *" hint="Auto-suggested, edit if needed">
              <TextInput
                value={draft.roll}
                onChange={(event) => setDraft({ ...draft, roll: event.target.value })}
              />
            </Field>
            <Field label="Section *">
              <SelectInput
                value={draft.section}
                onChange={(event) =>
                  setDraft({ ...draft, section: event.target.value === "B" ? "B" : "A" })
                }
              >
                <option value="A">Section A</option>
                <option value="B">Section B</option>
              </SelectInput>
            </Field>
            <Field label="Admission year *">
              <TextInput
                type="number"
                value={draft.admissionYear}
                onChange={(event) => setDraft({ ...draft, admissionYear: event.target.value })}
              />
            </Field>
            <Field label="Guardian name">
              <TextInput
                value={draft.guardian}
                onChange={(event) => setDraft({ ...draft, guardian: event.target.value })}
                placeholder="Father / mother name"
              />
            </Field>
            <Field label="Guardian mobile">
              <TextInput
                value={draft.guardianPhone}
                onChange={(event) => setDraft({ ...draft, guardianPhone: event.target.value })}
                placeholder={draft.enquiry.phone}
              />
            </Field>
          </div>

          {draft.error ? (
            <p className="mt-3 rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {draft.error}
            </p>
          ) : null}

          <p className="mt-3 rounded border border-line bg-page px-3 py-2 text-[11.5px] text-muted">
            The student is created in Semester 1 · Year 1, the enquiry is marked{" "}
            <strong className="text-ink">Admitted</strong>, and the record is editable on Students.
            Photographs and documents attached with the enquiry stay in this browser.
          </p>
        </Modal>
      ) : null}
    </div>
  );
}
