"use client";

import { useMemo, useState } from "react";
import { Badge, DataTable, cn, statusTone } from "@/components/ui";
import { addFaculty, deleteFaculty, mergeList, updateFaculty, useRecords } from "@/lib/records";
import type { Faculty } from "@/lib/types";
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

const DESIGNATIONS = [
  "Professor & Head",
  "Professor",
  "Associate Professor",
  "Assistant Professor",
  "Visiting Faculty",
  "Studio Instructor",
];

interface FormState {
  id?: string;
  name: string;
  deptId: string;
  designation: string;
  qualification: string;
  email: string;
  phone: string;
  experience: string;
  status: string;
}

function blankForm(deptId: string): FormState {
  return {
    name: "",
    deptId: deptId || "gd",
    designation: "Assistant Professor",
    qualification: "",
    email: "",
    phone: "",
    experience: "1",
    status: "Active",
  };
}

export function FacultyManager({
  base,
  departments,
}: {
  base: Faculty[];
  departments: DepartmentOption[];
}) {
  const records = useRecords();
  const faculty = useMemo(
    () => mergeList<Faculty>(base, records.faculty),
    [base, records.faculty],
  );

  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("");
  const [form, setForm] = useState<FormState | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faculty.filter((member) => {
      if (q && !`${member.name} ${member.email}`.toLowerCase().includes(q)) return false;
      if (dept && member.deptId !== dept) return false;
      return true;
    });
  }, [faculty, query, dept]);

  function openAdd() {
    setForm(blankForm(dept));
  }

  function openEdit(member: Faculty) {
    setForm({
      id: member.id,
      name: member.name,
      deptId: member.deptId,
      designation: member.designation,
      qualification: member.qualification,
      email: member.email,
      phone: member.phone,
      experience: String(member.experience),
      status: member.status,
    });
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    const existing = faculty.find((member) => member.id === form.id);
    const record: Faculty = {
      id: existing?.id ?? `local-fac-${Date.now()}`,
      name: form.name.trim(),
      deptId: form.deptId,
      designation: form.designation,
      qualification: form.qualification.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      experience: Number(form.experience) || 0,
      status: form.status as Faculty["status"],
    };
    if (form.id) updateFaculty(record);
    else addFaculty(record);
    setForm(null);
  }

  function remove(member: Faculty) {
    const confirmed = window.confirm(
      `Remove ${member.name} from the faculty directory?\n\nThis only affects this browser's demo data.`,
    );
    if (confirmed) deleteFaculty(member.id);
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-end gap-2 no-print rounded-md border border-line bg-surface px-3 py-3">
        <label className="flex min-w-40 flex-1 flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">Search</span>
          <TextInput
            type="search"
            value={query}
            placeholder="Name or email"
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

        <button type="button" onClick={openAdd} className={cn(PRIMARY_BUTTON, "h-9")}>
          + Add faculty
        </button>
      </div>

      <div className="rounded-md border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-page px-4 py-2 text-xs text-muted">
          <span>
            <strong className="text-ink">{filtered.length}</strong> faculty members listed
          </span>
          <span>New records are stored in this browser only</span>
        </div>

        <DataTable
          columns={[
            { label: "Faculty" },
            { label: "Programme" },
            { label: "Designation" },
            { label: "Qualification" },
            { label: "Experience", align: "right" },
            { label: "Contact" },
            { label: "Status" },
            { label: "Actions", align: "right" },
          ]}
          rows={filtered.map((member) => {
            const department = departments.find((item) => item.id === member.deptId);
            return [
              <div key={`${member.id}-name`}>
                <p className="font-medium text-ink">{member.name}</p>
                {member.id.startsWith("local-") ? <Badge tone="info">New</Badge> : null}
              </div>,
              department ? `${department.code} — ${department.name}` : member.deptId,
              member.designation,
              <span key={`${member.id}-qual`} className="text-muted">
                {member.qualification || "—"}
              </span>,
              `${member.experience} yrs`,
              <div key={`${member.id}-contact`} className="text-xs">
                <p className="break-all text-ink">{member.email || "—"}</p>
                <p className="text-muted">{member.phone || "—"}</p>
              </div>,
              <Badge key={`${member.id}-status`} tone={statusTone(member.status)}>
                {member.status}
              </Badge>,
              <div key={`${member.id}-actions`} className="flex justify-end gap-1">
                <button type="button" onClick={() => openEdit(member)} className={LINK_BUTTON}>
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => remove(member)}
                  className={cn(LINK_BUTTON, "border-rose-200 text-rose-700 hover:bg-rose-50")}
                >
                  Delete
                </button>
              </div>,
            ];
          })}
          empty="No faculty member matches the filters."
        />
      </div>

      {form ? (
        <Modal
          title={form.id ? "Edit faculty" : "Add faculty"}
          description="Fields marked * are required. Changes are saved in this browser."
          onClose={() => setForm(null)}
          footer={
            <>
              <button type="button" onClick={() => setForm(null)} className={SECONDARY_BUTTON}>
                Cancel
              </button>
              <button type="submit" form="faculty-form" className={PRIMARY_BUTTON}>
                {form.id ? "Save changes" : "Add faculty"}
              </button>
            </>
          }
        >
          <form id="faculty-form" onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
            <Field label="Full name *">
              <TextInput
                required
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="e.g. Prof. Riya Sen"
              />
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

            <Field label="Designation *">
              <SelectInput
                value={form.designation}
                onChange={(event) => setForm({ ...form, designation: event.target.value })}
              >
                {DESIGNATIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </SelectInput>
            </Field>

            <Field label="Qualification">
              <TextInput
                value={form.qualification}
                onChange={(event) => setForm({ ...form, qualification: event.target.value })}
                placeholder="e.g. M.Des (Graphic Design)"
              />
            </Field>

            <Field label="Email">
              <TextInput
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                placeholder="name@esgraphics.in"
              />
            </Field>

            <Field label="Mobile">
              <TextInput
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                placeholder="+91 98765 43210"
              />
            </Field>

            <Field label="Experience (years)">
              <TextInput
                type="number"
                min={0}
                max={50}
                value={form.experience}
                onChange={(event) => setForm({ ...form, experience: event.target.value })}
              />
            </Field>

            <Field label="Status">
              <SelectInput
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value })}
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
              </SelectInput>
            </Field>
          </form>
        </Modal>
      ) : null}
    </div>
  );
}
