import { PageHeader, SectionCard } from "@/components/ui";
import { StaffClasses } from "@/components/records/staff-classes";
import { requireRole } from "@/lib/auth";
import {
  CLASSES,
  classAttendance,
  facultyForDept,
  getDepartment,
  getFaculty,
  STUDENTS,
  SUBJECTS,
} from "@/lib/data";
import { number } from "@/lib/format";

export default async function StaffClassesPage() {
  const session = await requireRole("staff");
  const faculty = getFaculty(session.id);

  // Every section is handed to the client view, which narrows the list against the
  // faculty allotment — including subjects added on Courses & Subjects.
  const classes = CLASSES.map((cls) => {
    const stats = classAttendance(cls.id);
    return {
      id: cls.id,
      label: `${cls.deptCode} · Year ${cls.year} · Sec ${cls.section}`,
      deptId: cls.deptId,
      deptCode: cls.deptCode,
      year: cls.year,
      section: cls.section,
      classTeacher: cls.classTeacher,
      room: cls.room,
      strength: Number(cls.strength),
      students: STUDENTS.filter((student) => student.classId === cls.id).length,
      percent: stats.percent,
    };
  });

  return (
    <>
      <PageHeader
        title="My Classes"
        subtitle="Sections allotted to you this semester along with the subjects you teach in each."
        breadcrumbs={[{ label: "Home", href: "/staff" }, { label: "My Classes" }]}
      />

      <StaffClasses classes={classes} baseSubjects={SUBJECTS} facultyId={faculty?.id ?? ""} />

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <SectionCard title="Department" description="Your parent department">
          <dl className="space-y-2 text-sm">
            <div className="flex items-center justify-between border-b border-line pb-1.5">
              <dt className="text-muted">Department</dt>
              <dd className="text-ink">{getDepartment(faculty?.deptId ?? "")?.name ?? "—"}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-line pb-1.5">
              <dt className="text-muted">Head of Department</dt>
              <dd className="text-ink">{getDepartment(faculty?.deptId ?? "")?.hod ?? "—"}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">Faculty in department</dt>
              <dd className="text-ink">{number(facultyForDept(faculty?.deptId ?? "").length)}</dd>
            </div>
          </dl>
        </SectionCard>

        <SectionCard title="Faculty co-ordinators" description="Your department colleagues">
          <ul className="space-y-2 text-sm">
            {facultyForDept(faculty?.deptId ?? "").map((member) => (
              <li key={member.id} className="flex items-center justify-between border-b border-line/60 pb-1.5 last:border-0">
                <span className="text-ink">{member.name}</span>
                <span className="text-xs text-muted">{member.designation}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </>
  );
}
