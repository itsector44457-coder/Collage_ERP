import { TimetableButton } from "@/components/download-buttons";
import { PrintButton } from "@/components/print-button";
import { TimetableGrid } from "@/components/timetable-grid";
import { KeyValue, PageHeader, SectionCard } from "@/components/ui";
import { currentStudent } from "@/lib/current-student";
import { classAttendance, getClass, getTimetable, INSTITUTION } from "@/lib/data";
import { number } from "@/lib/format";

export default async function StudentTimetablePage() {
  const { student } = await currentStudent();
  const cls = getClass(student.classId)!;
  const rows = getTimetable(cls.id);
  const attendance = classAttendance(cls.id);

  return (
    <>
      <PageHeader
        title="Time Table"
        subtitle={`${cls.deptCode} · Year ${cls.year} · Section ${cls.section} · ${INSTITUTION.term} ${INSTITUTION.academicYear}`}
        breadcrumbs={[{ label: "Home", href: "/student" }, { label: "Time Table" }]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <PrintButton label="Print" />
            <TimetableButton
              className={`${cls.deptCode} · Year ${cls.year} · Section ${cls.section}`}
              classTeacher={cls.classTeacher}
              room={cls.room}
              strength={Number(cls.strength)}
              rows={rows}
            />
          </div>
        }
      />

      <SectionCard
        title="Weekly schedule"
        description={`Class teacher ${cls.classTeacher} · Room ${cls.room}`}
        bodyClassName="px-3 py-3 sm:px-4"
      >
        <TimetableGrid rows={rows} />
      </SectionCard>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <SectionCard title="Class particulars">
          <KeyValue
            columns={2}
            items={[
              { label: "Programme", value: cls.deptName },
              { label: "Class", value: `${cls.deptCode}-${cls.year}0${cls.section === "A" ? "1" : "2"}` },
              { label: "Class teacher", value: cls.classTeacher },
              { label: "Studio", value: cls.room },
              { label: "Strength", value: number(cls.strength) },
              { label: "Class attendance", value: `${attendance.percent}%` },
            ]}
          />
        </SectionCard>

        <SectionCard title="How to read this time table" description="Notes for students">
          <ul className="list-disc space-y-2 pl-4 text-sm leading-6 text-muted">
            <li>Theory periods are of 55 minutes each; studio sessions run for two consecutive periods.</li>
            <li>Saturday has only three periods — the remaining day is used for sports and club activities.</li>
            <li>Studio batches are displayed on the notice board of the respective programme.</li>
            <li>Any change in the schedule is published through the notices module.</li>
          </ul>
        </SectionCard>
      </div>
    </>
  );
}
