"use client";

import { useMemo, useState } from "react";
import { Badge, cn } from "@/components/ui";
import { prettyDate } from "@/lib/format";
import { addNotice, deleteNotice, mergeList, updateNotice, useRecords } from "@/lib/records";
import type { Notice } from "@/lib/types";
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

const CATEGORIES = ["General", "Examination", "Fee", "Event", "Admission"] as const;
const AUDIENCES = ["All", "Students", "Faculty"] as const;

const TONE = {
  Examination: "danger",
  Fee: "warning",
  Event: "success",
  Admission: "info",
  General: "neutral",
} as const;

interface FormState {
  id?: string;
  title: string;
  body: string;
  category: string;
  audience: string;
  date: string;
  pinned: boolean;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function blankForm(): FormState {
  return {
    title: "",
    body: "",
    category: "General",
    audience: "All",
    date: today(),
    pinned: false,
  };
}

function NoticeCard({
  notice,
  onEdit,
  onDelete,
}: {
  notice: Notice;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  return (
    <article className="rounded-md border border-line bg-surface">
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-page px-4 py-2">
        <Badge tone={TONE[notice.category] ?? "neutral"}>{notice.category}</Badge>
        <Badge tone="neutral">{notice.audience}</Badge>
        {notice.pinned ? <Badge tone="warning">Pinned</Badge> : null}
        {notice.id.startsWith("local-") ? <Badge tone="info">New</Badge> : null}
        <span className="ml-auto text-[11px] text-muted">{prettyDate(notice.date)}</span>
      </div>
      <div className="px-4 py-3">
        <h3 className="text-sm font-semibold text-ink">{notice.title}</h3>
        <p className="mt-1 text-sm leading-6 text-muted">{notice.body}</p>
        {onEdit || onDelete ? (
          <div className="mt-3 flex gap-1">
            <button type="button" onClick={onEdit} className={LINK_BUTTON}>
              Edit
            </button>
            <button
              type="button"
              onClick={onDelete}
              className={cn(LINK_BUTTON, "border-rose-200 text-rose-700 hover:bg-rose-50")}
            >
              Delete
            </button>
          </div>
        ) : null}
      </div>
    </article>
  );
}

export function NoticeManager({ base }: { base: Notice[] }) {
  const records = useRecords();
  const notices = useMemo(() => mergeList<Notice>(base, records.notices), [base, records.notices]);
  const [category, setCategory] = useState("");
  const [form, setForm] = useState<FormState | null>(null);

  const visible = notices
    .filter((notice) => (category ? notice.category === category : true))
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.date.localeCompare(a.date);
    });

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    const record: Notice = {
      id: form.id ?? `local-notice-${Date.now()}`,
      title: form.title.trim(),
      body: form.body.trim(),
      category: form.category as Notice["category"],
      audience: form.audience as Notice["audience"],
      date: form.date,
      pinned: form.pinned,
    };
    if (form.id) updateNotice(record);
    else addNotice(record);
    setForm(null);
  }

  function remove(notice: Notice) {
    if (window.confirm(`Delete the notice “${notice.title}”?`)) deleteNotice(notice.id);
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-end gap-2 rounded-md border border-line bg-surface px-3 py-3">
        <label className="flex min-w-44 flex-1 flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">
            Filter by category
          </span>
          <SelectInput value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </SelectInput>
        </label>
        <button type="button" onClick={() => setForm(blankForm())} className={cn(PRIMARY_BUTTON, "h-9")}>
          + Publish notice
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {visible.map((notice) => (
          <NoticeCard
            key={notice.id}
            notice={notice}
            onEdit={() =>
              setForm({
                id: notice.id,
                title: notice.title,
                body: notice.body,
                category: notice.category,
                audience: notice.audience,
                date: notice.date,
                pinned: Boolean(notice.pinned),
              })
            }
            onDelete={() => remove(notice)}
          />
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="rounded border border-dashed border-line bg-surface px-4 py-8 text-center text-sm text-muted">
          No notice in this category yet. Use “Publish notice” to add one.
        </p>
      ) : null}

      {form ? (
        <Modal
          title={form.id ? "Edit notice" : "Publish notice"}
          description="Notices appear immediately on the student and faculty dashboards of this browser."
          onClose={() => setForm(null)}
          footer={
            <>
              {form.id ? (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Delete this notice?")) {
                      deleteNotice(form.id as string);
                      setForm(null);
                    }
                  }}
                  className={DANGER_BUTTON}
                >
                  Delete
                </button>
              ) : null}
              <button type="button" onClick={() => setForm(null)} className={SECONDARY_BUTTON}>
                Cancel
              </button>
              <button type="submit" form="notice-form" className={PRIMARY_BUTTON}>
                {form.id ? "Save changes" : "Publish"}
              </button>
            </>
          }
        >
          <form id="notice-form" onSubmit={submit} className="grid gap-3">
            <Field label="Title *">
              <TextInput
                required
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                placeholder="e.g. Portfolio jury schedule released"
              />
            </Field>

            <Field label="Notice details *">
              <TextArea
                required
                value={form.body}
                onChange={(event) => setForm({ ...form, body: event.target.value })}
                placeholder="Write the full circular here…"
              />
            </Field>

            <div className="grid gap-3 sm:grid-cols-3">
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

              <Field label="Audience">
                <SelectInput
                  value={form.audience}
                  onChange={(event) => setForm({ ...form, audience: event.target.value })}
                >
                  {AUDIENCES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </SelectInput>
              </Field>

              <Field label="Date">
                <TextInput
                  type="date"
                  value={form.date}
                  onChange={(event) => setForm({ ...form, date: event.target.value })}
                />
              </Field>
            </div>

            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={form.pinned}
                onChange={(event) => setForm({ ...form, pinned: event.target.checked })}
                className="h-4 w-4 rounded border-line"
              />
              Pin this notice to the top of the dashboards
            </label>
          </form>
        </Modal>
      ) : null}
    </div>
  );
}

/** Read-only notice list for the student and faculty portals. */
export function NoticeFeed({
  base,
  forStudents = false,
  limit,
  compact = false,
}: {
  base: Notice[];
  forStudents?: boolean;
  limit?: number;
  compact?: boolean;
}) {
  const records = useRecords();
  const notices = useMemo(() => {
    const merged = mergeList<Notice>(base, records.notices).filter((notice) =>
      forStudents ? notice.audience !== "Faculty" : true,
    );
    const sorted = merged.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.date.localeCompare(a.date);
    });
    return limit ? sorted.slice(0, limit) : sorted;
  }, [base, records.notices, forStudents, limit]);

  if (notices.length === 0) {
    return <p className="text-sm text-muted">No notices published yet.</p>;
  }

  if (compact) {
    return (
      <ul className="divide-y divide-line text-sm">
        {notices.map((notice) => (
          <li key={notice.id} className="py-2 first:pt-0 last:pb-0">
            <p className="font-medium text-ink">{notice.title}</p>
            <p className="mt-0.5 text-[11px] text-muted">
              {prettyDate(notice.date)} · {notice.category}
            </p>
          </li>
        ))}
      </ul>
    );
  }

  return <div className="grid gap-4 lg:grid-cols-2">{notices.map((notice) => (
    <NoticeCard key={notice.id} notice={notice} />
  ))}</div>;
}
