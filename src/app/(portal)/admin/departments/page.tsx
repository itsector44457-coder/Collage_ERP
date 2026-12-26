import { ProgrammesManager } from "@/components/records/programmes-manager";
import { PageHeader } from "@/components/ui";
import { FACULTY, SUBJECTS } from "@/lib/data";
import { getLiveSession } from "@/lib/session-server";

export default async function AdminDepartmentsPage() {
  const session = await getLiveSession();

  return (
    <>
      <PageHeader
        title="Programmes & Sections"
        subtitle={`Add or edit a programme and its subjects — sections, fee demand, time table and promotion follow automatically. ${session.term}`}
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Programmes & Sections" }]}
      />

      <ProgrammesManager
        baseSubjects={SUBJECTS}
        faculty={FACULTY.map((member) => ({
          id: member.id,
          name: member.name,
          deptId: member.deptId,
        }))}
      />
    </>
  );
}
