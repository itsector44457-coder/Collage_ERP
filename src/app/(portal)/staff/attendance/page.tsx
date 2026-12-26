import { AttendanceMarker } from "@/components/attendance-marker";
import { PageHeader, SectionCard } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { CLASSES, getFaculty, STUDENTS, SUBJECTS, subjectsForFaculty } from "@/lib/data";

export default async function StaffAttendancePage() {
  const session = await requireRole("staff");
  const faculty = getFaculty(session.id);

  const classes = CLASSES.map((cls) => ({
    id: cls.id,
    label: `${cls.deptCode} · Year ${cls.year} · Section ${cls.section}`,
    deptId: cls.deptId,
    year: cls.year,
  }));

  const studentsByClass: Record<string, { id: string; name: string; roll: string }[]> = {};
  for (const cls of classes) {
    studentsByClass[cls.id] = STUDENTS.filter(
      (student) => student.classId === cls.id && student.status !== "Passed out",
    )
      .sort((a, b) => a.roll.localeCompare(b.roll))
      .map((student) => ({ id: student.id, name: student.name, roll: student.roll }));
  }

  // Curriculum allotment (seeded data) — locally added subjects are merged inside
  // the marker, which reads the same localStorage overlay as Courses & Subjects.
  const curriculum = faculty ? subjectsForFaculty(faculty.id) : [];
  const curriculumClasses = classes.filter((cls) =>
    curriculum.some((subject) => subject.deptId === cls.deptId && subject.year === cls.year),
  );

  return (
    <>
      <PageHeader
        title="Mark Attendance"
        subtitle="Select a section and date, mark each student present or absent, then submit. Submitted attendance is reflected in the student portal."
        breadcrumbs={[{ label: "Home", href: "/staff" }, { label: "Mark Attendance" }]}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AttendanceMarker
            classes={classes}
            studentsByClass={studentsByClass}
            baseSubjects={SUBJECTS}
            facultyId={faculty?.id ?? ""}
          />
        </div>

        <div className="space-y-5">
          <SectionCard title="Instructions" description="Attendance procedure">
            <ol className="list-decimal space-y-2 pl-4 text-sm leading-6 text-muted">
              <li>Choose the section and the date of the lecture.</li>
              <li>Students are present by default; mark the absentees.</li>
              <li>Submit to lock the register for that day.</li>
              <li>Use &ldquo;All present&rdquo; when the full class is present.</li>
            </ol>
          </SectionCard>

          <SectionCard title="Rules" description="University ordinance">
            <p className="text-sm leading-6 text-muted">
              A student must secure 75% attendance in every subject to be eligible for the end
              semester examination. Faculty must submit attendance on the same day; retroactive
              corrections require approval from the Head of Department.
            </p>
          </SectionCard>

          <SectionCard title="Sections in the curriculum" description="Seeded allotment">
            <ul className="space-y-1.5 text-sm">
              {curriculumClasses.map((cls) => (
                <li key={cls.id} className="flex items-center justify-between border-b border-line/60 pb-1.5 last:border-0">
                  <span className="text-ink">{cls.label}</span>
                  <span className="text-xs text-muted">
                    {studentsByClass[cls.id]?.length ?? 0} students
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] text-muted">
              Subjects added at the office on Courses &amp; Subjects also appear in the section
              selector above.
            </p>
          </SectionCard>
        </div>
      </div>
    </>
  );
}
