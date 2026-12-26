"use client";

import { useEffect, useState } from "react";
import { savedRecordsForClass } from "@/lib/demo-store";

export function SavedAttendanceLog({
  classId,
  studentId,
}: {
  classId: string;
  studentId: string;
}) {
  const [rows, setRows] = useState<{ date: string; status: "Present" | "Absent" }[]>([]);

  useEffect(() => {
    const records = savedRecordsForClass(classId).slice(0, 10);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRows(
      records.map((record) => ({
        date: record.date,
        status: record.present.includes(studentId) ? "Present" : "Absent",
      })),
    );
  }, [classId, studentId]);

  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted">
        No period-wise attendance has been submitted from this device yet. Faculty submissions
        appear here automatically.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[320px] text-sm">
        <thead>
          <tr className="border-b border-line bg-page text-xs tracking-wide text-navy uppercase">
            <th className="px-3 py-2 text-left font-semibold">Date</th>
            <th className="px-3 py-2 text-right font-semibold">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.date} className="border-b border-line/70 last:border-0">
              <td className="px-3 py-2 text-ink">{row.date}</td>
              <td className="px-3 py-2 text-right">
                <span
                  className={
                    row.status === "Present"
                      ? "text-xs font-semibold text-emerald-700"
                      : "text-xs font-semibold text-rose-700"
                  }
                >
                  {row.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
