import { MarksEntry } from "@/components/marks-entry";
import { InlineNote, PageHeader, SectionCard } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { CLASSES, getFaculty, STUDENTS, subjectsForFaculty } from "@/lib/data";

export default async function StaffResultsPage() {
  const session = await requireRole("staff");
  const faculty = getFaculty(session.id);
  const subjects = faculty ? subjectsForFaculty(faculty.id) : [];

  const classes = CLASSES.filter((cls) =>
    subjects.some((subject) => subject.deptId === cls.deptId && subject.year === cls.year),
  );

  const classOptions = classes.map((cls) => ({
    id: cls.id,
    label: `${cls.deptCode} · Year ${cls.year} · Section ${cls.section}`,
  }));

  const subjectsByClass: Record<string, { code: string; name: string }[]> = {};
  const studentsByClass: Record<string, { id: string; name: string; roll: string }[]> = {};

  for (const cls of classes) {
    subjectsByClass[cls.id] = subjects
      .filter((subject) => subject.deptId === cls.deptId && subject.year === cls.year)
      .map((subject) => ({ code: subject.code, name: subject.name }));

    studentsByClass[cls.id] = STUDENTS.filter((student) => student.classId === cls.id)
      .sort((a, b) => a.roll.localeCompare(b.roll))
      .map((student) => ({ id: student.id, name: student.name, roll: student.roll }));
  }

  return (
    <>
      <PageHeader
        title="Marks Entry"
        subtitle="Internal assessment and end semester marks entry for the subjects allotted to you."
        breadcrumbs={[{ label: "Home", href: "/staff" }, { label: "Marks Entry" }]}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MarksEntry
            classOptions={classOptions}
            subjectsByClass={subjectsByClass}
            studentsByClass={studentsByClass}
          />
        </div>

        <div className="space-y-5">
          <SectionCard title="Grading scheme" description="As per institute assessment scheme">
            <ul className="space-y-1.5 text-sm">
              {[
                ["O (Outstanding)", "90 – 100"],
                ["A+ (Excellent)", "80 – 89"],
                ["A (Very Good)", "70 – 79"],
                ["B+ (Good)", "60 – 69"],
                ["B (Above Average)", "50 – 59"],
                ["C (Average)", "40 – 49"],
                ["F (Fail)", "Below 40"],
              ].map(([label, range]) => (
                <li key={label} className="flex items-center justify-between border-b border-line/60 pb-1.5 last:border-0">
                  <span className="text-ink">{label}</span>
                  <span className="font-mono text-xs text-muted">{range}</span>
                </li>
              ))}
            </ul>
          </SectionCard>

          <InlineNote>
            Marks are saved locally in this demo build so that you can demonstrate the workflow.
            In production, entry is audited with the faculty ID and locked by the examination
            cell after the due date.
          </InlineNote>
        </div>
      </div>
    </>
  );
}
