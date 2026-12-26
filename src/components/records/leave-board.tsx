"use client";

import { useMemo, useState } from "react";
import { Badge, SectionCard, StatCard } from "@/components/ui";
import {
  Field,
  Modal,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  SelectInput,
  TextArea,
  TextInput,
} from "@/components/records/form-kit";
import { number, prettyDate } from "@/lib/format";
import { dayCount, LEAVE_STATUSES, LEAVE_TYPES, useLeave, type LeaveType } from "@/lib/leave";

interface ApplyForm {
  facultyId: string;
  type: LeaveType;
  from: string;
  to: string;
  reason: string;
}

export function LeaveBoard({ faculty }: { faculty: { id: string; name: string; designation: string }[] }) {
  const leave = useLeave();
  const [statusFilter, setStatusFilter] = useState("");
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<ApplyForm | null>(null);
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leave.records
      .filter((row) => {
        if (statusFilter && row.status !== statusFilter) return false;
        if (!q) return true;
        return `${row.facultyName} ${row.type} ${row.reason}`.toLowerCase().includes(q);
      })
      .sort((a, b) => b.from.localeCompare(a.from));
  }, [leave.records, statusFilter, query]);

  function openApply() {
    setError("");
    const today = new Date().toISOString().slice(0, 10);
    setForm({
      facultyId: faculty[0]?.id ?? "",
      type: "Casual",
      from: today,
      to: today,
      reason: "",
    });
  }

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    const member = faculty.find((item) => item.id === form.facultyId);
    if (!member) {
      setError("Choose the faculty member.");
      return;
    }
    if (!form.from || !form.to || form.to < form.from) {
      setError("The end date must be on or after the start date.");
      return;
    }
    leave.apply({
      facultyId: member.id,
      facultyName: member.name,
      type: form.type,
      from: form.from,
      to: form.to,
      reason: form.reason,
    });
    setForm(null);
  }

  return (
    <>
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Pending approval" value={number(leave.counts.pending)} hint="Waiting for the director" accent={leave.counts.pending > 0 ? "danger" : "green"} />
        <StatCard label="Approved leaves" value={number(leave.counts.approved)} hint="On record in this browser" accent="navy" />
        <StatCard label="On leave today" value={number(leave.counts.onLeaveToday)} hint={leave.counts.onLeaveTodayNames.join(", ") || "Full faculty present"} accent="saffron" />
        <StatCard label="Leave days this month" value={number(leave.counts.daysThisMonth)} hint="Approved days only" accent="navy" />
      </div>

      <SectionCard
        title={`Leave register (${number(filtered.length)})`}
        description="Record an application, then approve or reject it. Approved leaves show up in the “on leave today” counter and on the faculty dashboard."
        bodyClassName="px-0 py-0"
        action={
          <button type="button" className={PRIMARY_BUTTON} onClick={openApply}>
            + New application
          </button>
        }
      >
        <div className="grid gap-2 border-b border-line px-4 py-3 sm:grid-cols-3">
          <TextInput
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search faculty, type or reason"
          />
          <SelectInput value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="">All statuses</option>
            {LEAVE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </SelectInput>
          <p className="self-center text-right text-xs text-muted">
            {number(leave.records.length)} applications on record
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-page text-[11px] tracking-wide text-muted uppercase">
              <tr>
                <th className="px-3 py-2 font-semibold">Faculty</th>
                <th className="px-3 py-2 font-semibold">Type</th>
                <th className="px-3 py-2 font-semibold">Dates</th>
                <th className="px-3 py-2 font-semibold">Days</th>
                <th className="px-3 py-2 font-semibold">Reason</th>
                <th className="px-3 py-2 font-semibold">Status</th>
                <th className="px-3 py-2 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((row) => (
                <tr key={row.id}>
                  <td className="px-3 py-2">
                    <p className="font-medium text-ink">{row.facultyName}</p>
                    <p className="text-[11px] text-muted">applied {prettyDate(row.appliedOn)}</p>
                  </td>
                  <td className="px-3 py-2 text-ink">{row.type}</td>
                  <td className="px-3 py-2 text-muted">
                    {prettyDate(row.from)}
                    {row.to !== row.from ? ` → ${prettyDate(row.to)}` : ""}
                  </td>
                  <td className="px-3 py-2 text-muted">{row.days}</td>
                  <td className="max-w-56 px-3 py-2 text-[11.5px] text-muted">{row.reason || "—"}</td>
                  <td className="px-3 py-2">
                    <Badge
                      tone={row.status === "Approved" ? "success" : row.status === "Rejected" ? "danger" : "warning"}
                    >
                      {row.status}
                    </Badge>
                    {row.decidedOn ? (
                      <p className="mt-0.5 text-[10.5px] text-muted">by {row.decidedBy ?? "office"}</p>
                    ) : null}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap justify-end gap-1">
                      {row.status !== "Approved" ? (
                        <button
                          type="button"
                          className="rounded border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                          onClick={() => leave.decide(row.id, "Approved")}
                        >
                          Approve
                        </button>
                      ) : null}
                      {row.status !== "Rejected" ? (
                        <button
                          type="button"
                          className="rounded border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-page"
                          onClick={() => leave.decide(row.id, "Rejected")}
                        >
                          Reject
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className="rounded border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-muted hover:bg-page"
                        onClick={() => {
                          if (window.confirm(`Delete the leave application of ${row.facultyName}?`)) {
                            leave.remove(row.id);
                          }
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {form ? (
        <Modal
          title="New leave application"
          description="Approved leave is counted in the faculty attendance summary."
          onClose={() => setForm(null)}
          footer={
            <>
              <button type="button" className={SECONDARY_BUTTON} onClick={() => setForm(null)}>
                Cancel
              </button>
              <button type="submit" form="leave-form" className={PRIMARY_BUTTON}>
                Save application
              </button>
            </>
          }
        >
          <form id="leave-form" onSubmit={save} className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Faculty *">
                <SelectInput
                  value={form.facultyId}
                  onChange={(event) => setForm({ ...form, facultyId: event.target.value })}
                >
                  {faculty.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} — {member.designation}
                    </option>
                  ))}
                </SelectInput>
              </Field>
            </div>
            <Field label="Leave type">
              <SelectInput
                value={form.type}
                onChange={(event) => setForm({ ...form, type: event.target.value as LeaveType })}
              >
                {LEAVE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Days" hint="Calculated from the dates">
              <TextInput value={String(dayCount(form.from, form.to))} readOnly />
            </Field>
            <Field label="From *">
              <TextInput
                type="date"
                value={form.from}
                onChange={(event) => setForm({ ...form, from: event.target.value })}
              />
            </Field>
            <Field label="To *">
              <TextInput
                type="date"
                value={form.to}
                onChange={(event) => setForm({ ...form, to: event.target.value })}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Reason">
                <TextArea
                  rows={3}
                  value={form.reason}
                  onChange={(event) => setForm({ ...form, reason: event.target.value })}
                  placeholder="Reason for leave, substitution arrangement…"
                />
              </Field>
            </div>
            {error ? (
              <p className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 sm:col-span-2">
                {error}
              </p>
            ) : null}
          </form>
        </Modal>
      ) : null}
    </>
  );
}
