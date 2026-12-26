import { FacultyScheduleButton } from "@/components/download-buttons";
import { PrintButton } from "@/components/print-button";
import { DataTable, PageHeader, SectionCard } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { FACULTY, facultySchedule, getFaculty, INSTITUTION } from "@/lib/data";

export default async function StaffTimetablePage() {
  const session = await requireRole("staff");
  const faculty = getFaculty(session.id) ?? FACULTY[0];
  const schedule = facultySchedule(faculty.id);

  return (
    <>
      <PageHeader
        title="My Time Table"
        subtitle={`${faculty.name} · ${faculty.designation} · ${INSTITUTION.term} ${INSTITUTION.academicYear}`}
        breadcrumbs={[{ label: "Home", href: "/staff" }, { label: "My Time Table" }]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <PrintButton label="Print schedule" />
            <FacultyScheduleButton
              facultyName={faculty.name}
              designation={faculty.designation}
              schedule={schedule}
            />
          </div>
        }
      />

      <div className="space-y-5">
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
      </div>

      <div className="mt-5">
        <SectionCard title="Note" description="Duty and substitutions">
          <p className="text-sm leading-6 text-muted">
            The schedule above is generated from the published class time tables. If a period is
            missed, the substitute faculty member records attendance against the same class so
            that the student register stays complete.
          </p>
        </SectionCard>
      </div>
    </>
  );
}
