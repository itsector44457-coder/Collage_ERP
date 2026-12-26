"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, DataTable } from "@/components/ui";
import { clearEnquiries, deleteEnquiry, useEnquiries } from "@/lib/enquiries";
import { DANGER_BUTTON, LINK_BUTTON, SECONDARY_BUTTON, TextInput } from "./form-kit";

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
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return enquiries;
    return enquiries.filter((row) =>
      `${row.name} ${row.email} ${row.phone} ${row.programme} ${row.reference} ${row.documents
        .map((document) => document.name)
        .join(" ")}`
        .toLowerCase()
        .includes(q),
    );
  }, [enquiries, query]);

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
        <span className="text-xs text-muted">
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
            <span key={`${row.id}-date`} className="text-xs text-muted">
              {received(row.createdAt)}
            </span>,
            <button
              key={`${row.id}-delete`}
              type="button"
              onClick={() => {
                if (window.confirm(`Delete enquiry ${row.reference} from ${row.name}?`)) {
                  deleteEnquiry(row.id);
                }
              }}
              className={`${DANGER_BUTTON} px-2 py-1 text-xs`}
            >
              Delete
            </button>,
          ])}
          empty="No enquiry matches this search."
        />
      </div>

      <p className="mt-3 text-xs text-muted">
        Tip: submit the public form at <span className="font-medium text-ink">/admissions</span> in
        another tab — the enquiry appears here as soon as you come back.
      </p>
    </div>
  );
}
