import { MarksEntry } from "@/components/marks-entry";
import { InlineNote, PageHeader, SectionCard } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { CLASSES, getFaculty, STUDENTS, SUBJECTS } from "@/lib/data";

export default async function StaffResultsPage() {
  const session = await requireRole("staff");
  const faculty = getFaculty(session.id);

  const classes = CLASSES.map((cls) => ({
    id: cls.id,
    label: `${cls.deptCode} · Year ${cls.year} · Section ${cls.section}`,
    deptId: cls.deptId,
    year: cls.year,
  }));

  // Section and subject lists are narrowed inside the client component against the
  // faculty allotment, including subjects added on Courses & Subjects.
  const studentsByClass: Record<string, { id: string; name: string; roll: string }[]> = {};
  for (const cls of classes) {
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
            classes={classes}
            studentsByClass={studentsByClass}
            baseSubjects={SUBJECTS}
            facultyId={faculty?.id ?? ""}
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
