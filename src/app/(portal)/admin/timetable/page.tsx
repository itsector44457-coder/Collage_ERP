import { getLiveSession } from "@/lib/session-server";
import { PageHeader } from "@/components/ui";
import { TimetableBoard } from "@/components/timetable-board";
import { CLASSES, classAttendance, getDepartment, SUBJECTS } from "@/lib/data";
import { first, type SearchParams } from "@/lib/query";

export default async function AdminTimetablePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const session = await getLiveSession();
  const deptId = first(params.dept, "bca");
  const year = Number(first(params.year, "1"));
  const section = first(params.section, "A");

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

  const initialClassId = `${deptId}-${year}-${section}`;

  return (
    <>
      <PageHeader
        title="Time Table"
        subtitle={`Weekly period-wise schedule · ${session.term}`}
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Time Table" }]}
      />

      <TimetableBoard
        classes={classes}
        baseSubjects={SUBJECTS}
        initialClassId={initialClassId}
        editable
        academicTerm={session.term}
      />
    </>
  );
}
