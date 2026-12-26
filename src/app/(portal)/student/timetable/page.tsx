import { getLiveSession } from "@/lib/session-server";
import { TimetableBoard } from "@/components/timetable-board";
import { PageHeader, SectionCard } from "@/components/ui";
import { currentStudent } from "@/lib/current-student";
import { CLASSES, classAttendance, getDepartment, SUBJECTS } from "@/lib/data";

export default async function StudentTimetablePage() {
  const { student } = await currentStudent();
  const session = await getLiveSession();

  const classes = CLASSES.map((cls) => ({
    id: cls.id,
    deptId: cls.deptId,
    deptCode: cls.deptCode,
    year: cls.year,
    section: cls.section,
    deptName: getDepartment(cls.deptId)?.name ?? cls.deptName,
    label: `${cls.deptCode} · Year ${cls.year} · Section ${cls.section}`,
    room: cls.room,
    classTeacher: cls.classTeacher,
    strength: Number(cls.strength),
    attendance: classAttendance(cls.id).percent,
  }));

  const mine = classes.find((cls) => cls.id === student.classId);

  return (
    <>
      <PageHeader
        title="Time Table"
        subtitle={`${mine?.label ?? student.classId} · ${session.term}`}
        breadcrumbs={[{ label: "Home", href: "/student" }, { label: "Time Table" }]}
      />

      <TimetableBoard
        classes={classes}
        baseSubjects={SUBJECTS}
        initialClassId={student.classId}
        lockClass
        academicTerm={session.term}
      />

      <div className="mt-4">
        <SectionCard title="How to read this time table" description="Notes for students">
          <ul className="list-disc space-y-2 pl-4 text-sm leading-6 text-muted">
            <li>Theory periods are of 55 minutes each; practical sessions run for two consecutive periods in the lab.</li>
            <li>Saturday has only three periods — the remaining day is used for sports and club activities.</li>
            <li>Lab batches are displayed on the notice board of the respective programme.</li>
            <li>Any change in the schedule is published through the notices module.</li>
          </ul>
        </SectionCard>
      </div>
    </>
  );
}
