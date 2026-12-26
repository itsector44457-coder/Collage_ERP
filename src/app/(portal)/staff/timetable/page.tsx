import { FacultyScheduleBoard } from "@/components/faculty-schedule-board";
import { PageHeader } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { CLASSES, classAttendance, FACULTY, getDepartment, getFaculty, INSTITUTION, SUBJECTS } from "@/lib/data";

export default async function StaffTimetablePage() {
  const session = await requireRole("staff");
  const faculty = getFaculty(session.id) ?? FACULTY[0];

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

  return (
    <>
      <PageHeader
        title="My Time Table"
        subtitle={`${faculty.name} · ${faculty.designation} · ${INSTITUTION.term} ${INSTITUTION.academicYear}`}
        breadcrumbs={[{ label: "Home", href: "/staff" }, { label: "My Time Table" }]}
      />

      <FacultyScheduleBoard
        classes={classes}
        baseSubjects={SUBJECTS}
        facultyId={faculty.id}
        facultyName={faculty.name}
        designation={faculty.designation}
        academicTerm={`${INSTITUTION.term} ${INSTITUTION.academicYear}`}
      />
    </>
  );
}
