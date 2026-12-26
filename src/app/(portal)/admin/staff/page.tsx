import { FacultyManager } from "@/components/records/faculty-manager";
import { PageHeader, SectionCard } from "@/components/ui";
import { DEPARTMENTS, FACULTY } from "@/lib/data";

export default function AdminStaffPage() {
  const departments = DEPARTMENTS.map((dept) => ({
    id: dept.id,
    code: dept.code,
    name: dept.name,
  }));

  return (
    <>
      <PageHeader
        title="Faculty & Staff"
        subtitle="Programme-wise teaching staff. Add a new faculty member, update designation or contact details, or remove a record."
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Faculty & Staff" }]}
        actions={
          <span className="rounded border border-line bg-surface px-3 py-1.5 text-xs text-muted">
            Sample data: {FACULTY.length} faculty
          </span>
        }
      />

      <FacultyManager base={FACULTY} departments={departments} />

      <div className="mt-5">
        <SectionCard title="How editing works" description="Simple on purpose">
          <ul className="list-disc space-y-1.5 pl-4 text-sm leading-6 text-muted">
            <li>Use <strong className="text-ink">Add faculty</strong> for a new joiner — name, programme and designation are required.</li>
            <li>Use <strong className="text-ink">Edit</strong> to update designation, qualification, experience or duty status.</li>
            <li>New and edited records are saved in this browser only.</li>
          </ul>
        </SectionCard>
      </div>
    </>
  );
}
