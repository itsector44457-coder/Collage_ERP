import Link from "next/link";
import { DataTable, PageHeader, Progress, SectionCard, StatCard } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import {
  CLASSES,
  classAttendance,
  facultyForDept,
  getDepartment,
  getFaculty,
  STUDENTS,
  subjectsForFaculty,
} from "@/lib/data";
import { number } from "@/lib/format";

export default async function StaffClassesPage() {
  const session = await requireRole("staff");
  const faculty = getFaculty(session.id);
  const subjects = faculty ? subjectsForFaculty(faculty.id) : [];

  const classes = CLASSES.filter((cls) =>
    subjects.some((subject) => subject.deptId === cls.deptId && subject.year === cls.year),
  );

  const students = STUDENTS.filter((student) =>
    classes.some((cls) => cls.id === student.classId),
  );

  return (
    <>
      <PageHeader
        title="My Classes"
        subtitle="Sections allotted to you this semester along with the subjects you teach in each."
        breadcrumbs={[{ label: "Home", href: "/staff" }, { label: "My Classes" }]}
      />

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Sections" value={number(classes.length)} hint="Distinct class groups" />
        <StatCard label="Students" value={number(students.length)} accent="saffron" hint="Across all sections" />
        <StatCard label="Subjects" value={number(subjects.length)} accent="green" hint="Allotted for the semester" />
      </div>

      <SectionCard
        title="Allotted sections"
        description="Room, class teacher and live attendance for each section."
        bodyClassName="px-0 py-0"
      >
        <DataTable
          columns={[
            { label: "Class" },
            { label: "Subjects you teach" },
            { label: "Class teacher" },
            { label: "Room" },
            { label: "Strength", align: "right" },
            { label: "Attendance" },
            { label: "Action", align: "right" },
          ]}
          rows={classes.map((cls) => {
            const stats = classAttendance(cls.id);
            const taught = subjects.filter(
              (subject) => subject.deptId === cls.deptId && subject.year === cls.year,
            );
            return [
              <div key={`${cls.id}-label`}>
                <p className="font-medium text-ink">
                  {cls.deptCode} · Year {cls.year} · Sec {cls.section}
                </p>
                <p className="font-mono text-[11px] text-muted">
                  {cls.deptCode}-{cls.year}0{cls.section === "A" ? "1" : "2"}
                </p>
              </div>,
              <ul key={`${cls.id}-subjects`} className="space-y-0.5 text-xs text-muted">
                {taught.map((subject) => (
                  <li key={subject.id}>
                    <span className="font-mono text-[11px]">{subject.code}</span> · {subject.name}
                  </li>
                ))}
              </ul>,
              cls.classTeacher,
              <span key={`${cls.id}-room`} className="font-mono text-xs">{cls.room}</span>,
              cls.strength,
              <div key={`${cls.id}-att`} className="w-24">
                <Progress
                  value={stats.percent}
                  tone={stats.percent >= 85 ? "success" : stats.percent >= 75 ? "warning" : "danger"}
                  showLabel
                />
              </div>,
              <Link
                key={`${cls.id}-mark`}
                href={`/staff/attendance?class=${cls.id}`}
                className="text-xs font-semibold text-navy hover:underline"
              >
                Mark attendance →
              </Link>,
            ];
          })}
        />
      </SectionCard>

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
