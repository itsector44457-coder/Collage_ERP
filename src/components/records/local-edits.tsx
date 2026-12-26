"use client";

import Link from "next/link";
import { Badge } from "@/components/ui";
import { resetAcademicStore } from "@/lib/academic";
import { resetCertificates } from "@/lib/certificates";
import { clearEnquiries } from "@/lib/enquiries";
import { resetFeeStore } from "@/lib/fees";
import { resetLeave } from "@/lib/leave";
import { resetLibrary } from "@/lib/library";
import { resetProgrammes } from "@/lib/programmes";
import { localChangeSummary, resetLocalRecords, useRecords } from "@/lib/records";
import { resetRooms } from "@/lib/rooms";
import { resetTimetableStore } from "@/lib/timetable-store";

/**
 * One button, one clean demo: every store this browser holds is cleared —
 * student edits, fees, session + promotion history, time-table edits,
 * certificates, enquiries, room allotment, programmes, library and leave.
 */
function resetEverything(): void {
  resetLocalRecords();
  resetFeeStore();
  resetAcademicStore();
  resetTimetableStore();
  resetCertificates();
  clearEnquiries();
  resetRooms();
  resetProgrammes();
  resetLibrary();
  resetLeave();
}

export function LocalEditsBanner() {
  const records = useRecords();
  const summary = localChangeSummary(records);

  return (
    <div className="mb-5 flex flex-wrap items-center gap-3 rounded-md border border-navy/20 border-l-4 border-l-navy bg-surface px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-ink">
          Add / edit mode is on{" "}
          <Badge tone={summary.total > 0 ? "success" : "info"}>
            {summary.total} local change{summary.total === 1 ? "" : "s"}
          </Badge>
        </p>
        <p className="mt-0.5 text-xs text-muted">
          Students, faculty, notices and subjects can be added, edited or deleted. Changes are saved in this
          browser, so the demo can be prepared without touching the sample data. The sample figures
          below stay unchanged — open the lists to see your own records.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/admin/students"
          className="rounded border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-navy hover:bg-page"
        >
          Students
        </Link>
        <Link
          href="/admin/staff"
          className="rounded border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-navy hover:bg-page"
        >
          Faculty
        </Link>
        <Link
          href="/admin/notices"
          className="rounded border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-navy hover:bg-page"
        >
          Notices
        </Link>
        <Link
          href="/admin/courses"
          className="rounded border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-navy hover:bg-page"
        >
          Subjects
        </Link>
        {summary.total > 0 ? (
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  "Reset every local change — students, fees, session and promotion, time-table edits, certificates, enquiries and labs?",
                )
              ) {
                resetEverything();
              }
            }}
            className="rounded border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            Reset local data
          </button>
        ) : null}
      </div>
    </div>
  );
}
