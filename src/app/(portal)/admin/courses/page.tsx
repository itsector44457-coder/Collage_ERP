import { PageHeader } from "@/components/ui";
import { SubjectsManager } from "@/components/records/subjects-manager";
import { FACULTY, SUBJECTS } from "@/lib/data";

export default function AdminCoursesPage() {
  return (
    <>
      <PageHeader
        title="Courses & Subjects"
        subtitle="Year-wise subject basket for every programme with credit distribution and faculty allotment."
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Courses & Subjects" }]}
      />

      <SubjectsManager
        base={SUBJECTS}
        faculty={FACULTY.map((member) => ({
          id: member.id,
          name: member.name,
          deptId: member.deptId,
        }))}
      />
    </>
  );
}
