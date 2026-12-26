"use client";

import { useMemo } from "react";
import { FacultyScheduleButton } from "@/components/download-buttons";
import { PrintButton } from "@/components/print-button";
import { DataTable, SectionCard } from "@/components/ui";
import { useSubjects } from "@/lib/records";
import { buildFacultySchedule, type TimetableClassInfo } from "@/lib/timetable";
import { useTimetable } from "@/lib/timetable-store";
import type { Subject } from "@/lib/types";

/**
 * Faculty weekly schedule, computed in the browser from the merged subject list so
 * that a subject allotted on Courses & Subjects shows up here (and in the PDF) too.
 */
export function FacultyScheduleBoard({
  classes,
  baseSubjects,
  facultyId,
  facultyName,
  designation,
  academicTerm,
}: {
  classes: TimetableClassInfo[];
  baseSubjects: Subject[];
  facultyId: string;
  facultyName: string;
  designation: string;
  academicTerm: string;
}) {
  const subjects = useSubjects(baseSubjects);
  const { classes: overrides } = useTimetable();
  const schedule = useMemo(
    () => buildFacultySchedule(facultyId, classes, subjects, overrides),
    [facultyId, classes, subjects, overrides],
  );

  const periodCount = schedule.reduce((sum, day) => sum + day.rows.length, 0);

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-surface px-3 py-2.5">
        <p className="text-sm text-ink">
          <strong>{periodCount}</strong> periods this week
          <span className="ml-2 text-xs text-muted">{academicTerm}</span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <PrintButton label="Print schedule" />
          <FacultyScheduleButton
            facultyName={facultyName}
            designation={designation}
            schedule={schedule}
          />
        </div>
      </div>

      {schedule.map((day) => (
        <SectionCard
          key={day.day}
          title={day.day}
          description={
            day.rows.length === 0
              ? "No periods allotted"
              : `${day.rows.length} period${day.rows.length > 1 ? "s" : ""} scheduled`
          }
          bodyClassName="px-0 py-0"
        >
          {day.rows.length === 0 ? (
            <p className="px-4 py-4 text-sm text-muted">No classes allotted on this day.</p>
          ) : (
            <DataTable
              columns={[
                { label: "Period" },
                { label: "Time" },
                { label: "Class" },
                { label: "Subject" },
                { label: "Room" },
              ]}
              rows={day.rows.map((row) => [
                row.slot,
                <span key={`${day.day}-${row.slot}-time`} className="font-mono text-xs text-muted">
                  {row.time}
                </span>,
                row.className,
                row.subject,
                <span key={`${day.day}-${row.slot}-room`} className="font-mono text-xs">
                  {row.room}
                </span>,
              ])}
            />
          )}
        </SectionCard>
      ))}

      <SectionCard title="Note" description="Duty and substitutions">
        <p className="text-sm leading-6 text-muted">
          The schedule above is generated from the published class time tables, including subjects
          added by the office. If a period is missed, the substitute faculty member records
          attendance against the same class so that the student register stays complete.
        </p>
      </SectionCard>
    </div>
  );
}
