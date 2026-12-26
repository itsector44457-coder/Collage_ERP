"use client";

import { useState } from "react";
import {
  downloadBonafide,
  downloadClassTimetable,
  downloadFacultySchedule,
  downloadFeeReceipt,
  downloadFeeStatement,
  downloadHallTicket,
  downloadIdCard,
  downloadMarksheet,
  downloadStudentReport,
  type PdfFeeRecord,
  type PdfFeeTransaction,
  type PdfIdentityStudent,
  type PdfPaper,
  type PdfSemester,
  type PdfStudent,
  type PdfStudentReport,
  type PdfTimetableRow,
} from "@/lib/pdf";

function DownloadButton({
  label,
  busyLabel = "Preparing PDF…",
  onDownload,
  variant = "primary",
  title,
}: {
  label: string;
  busyLabel?: string;
  onDownload: () => Promise<void>;
  variant?: "primary" | "outline" | "small";
  title?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const base =
    "inline-flex items-center gap-1.5 whitespace-nowrap rounded font-semibold transition disabled:opacity-60";
  const styles = {
    primary: `${base} bg-navy px-3 py-2 text-sm text-white hover:bg-navy-dark`,
    outline: `${base} border border-line bg-surface px-3 py-1.5 text-xs text-navy hover:bg-page`,
    small: `${base} border border-line bg-surface px-2 py-1 text-[11px] text-navy hover:bg-page`,
  }[variant];

  return (
    <span className="no-print inline-flex flex-col items-start gap-1">
      <button
        type="button"
        title={title ?? `Download ${label} as PDF`}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setFailed(false);
          try {
            await onDownload();
          } catch {
            setFailed(true);
          } finally {
            setBusy(false);
          }
        }}
        className={styles}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M12 3v12" strokeLinecap="round" />
          <path d="M7 11l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 21h14" strokeLinecap="round" />
        </svg>
        {busy ? busyLabel : label}
      </button>
      {failed ? (
        <span className="text-[11px] font-medium text-rose-700">
          Could not create the PDF. Please try again.
        </span>
      ) : null}
    </span>
  );
}

export function MarksheetButton({
  student,
  semester,
  cgpa,
}: {
  student: PdfStudent;
  semester: PdfSemester;
  cgpa: number;
}) {
  return (
    <DownloadButton
      label="Download marksheet PDF"
      variant="outline"
      onDownload={() => downloadMarksheet({ student, semester, cgpa })}
    />
  );
}

export function FeeStatementButton({
  student,
  fee,
}: {
  student: PdfStudent;
  fee: PdfFeeRecord;
}) {
  return (
    <DownloadButton
      label="Download fee statement"
      variant="outline"
      onDownload={() => downloadFeeStatement({ student, fee })}
    />
  );
}

export function FeeReceiptButton({
  student,
  fee,
  transaction,
}: {
  student: PdfStudent;
  fee: PdfFeeRecord;
  transaction: PdfFeeTransaction;
}) {
  return (
    <DownloadButton
      label="Receipt"
      busyLabel="…"
      variant="small"
      onDownload={() => downloadFeeReceipt({ student, fee, transaction })}
    />
  );
}

export function TimetableButton({
  className,
  classTeacher,
  room,
  strength,
  rows,
}: {
  className: string;
  classTeacher: string;
  room: string;
  strength: number;
  rows: PdfTimetableRow[];
}) {
  return (
    <DownloadButton
      label="Download time table PDF"
      variant="outline"
      onDownload={() =>
        downloadClassTimetable({ className, classTeacher, room, strength, rows })
      }
    />
  );
}

export function FacultyScheduleButton({
  facultyName,
  designation,
  schedule,
}: {
  facultyName: string;
  designation: string;
  schedule: {
    day: string;
    rows: { time: string; slot: string; subject: string; className: string; room: string }[];
  }[];
}) {
  return (
    <DownloadButton
      label="Download schedule PDF"
      variant="outline"
      onDownload={() => downloadFacultySchedule({ facultyName, designation, schedule })}
    />
  );
}

export function BonafideButton({
  student,
  purpose,
}: {
  student: PdfIdentityStudent;
  purpose?: string;
}) {
  return (
    <DownloadButton
      label="Bonafide certificate"
      variant="outline"
      onDownload={() => downloadBonafide({ student, purpose })}
    />
  );
}

export function IdCardButton({ student }: { student: PdfIdentityStudent }) {
  return (
    <DownloadButton
      label="Download ID card"
      variant="outline"
      onDownload={() => downloadIdCard({ student })}
    />
  );
}

export function StudentReportButton({ report }: { report: PdfStudentReport }) {
  return (
    <DownloadButton
      label="Download full report (PDF)"
      busyLabel="Building report…"
      variant="outline"
      onDownload={() => downloadStudentReport(report)}
    />
  );
}

export function HallTicketButton({
  student,
  examTitle,
  examType,
  seatNo,
  papers,
  eligibility,
}: {
  student: PdfIdentityStudent;
  examTitle: string;
  examType: string;
  seatNo: string;
  papers: PdfPaper[];
  eligibility?: string;
}) {
  return (
    <DownloadButton
      label="Hall ticket"
      variant="outline"
      onDownload={() =>
        downloadHallTicket({ student, examTitle, examType, seatNo, papers, eligibility })
      }
    />
  );
}
