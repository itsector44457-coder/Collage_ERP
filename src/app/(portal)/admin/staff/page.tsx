import { FilterBar } from "@/components/filter-bar";
import {
  Badge,
  DataTable,
  PageHeader,
  SectionCard,
  statusTone,
} from "@/components/ui";
import { DEPARTMENTS, FACULTY, getDepartment, subjectsForFaculty } from "@/lib/data";
import { first, type SearchParams } from "@/lib/query";

export default async function AdminStaffPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = first(params.q).trim().toLowerCase();
  const dept = first(params.dept);
  const designation = first(params.designation);

  const filtered = FACULTY.filter((faculty) => {
    if (q && !`${faculty.name} ${faculty.email}`.toLowerCase().includes(q)) return false;
    if (dept && faculty.deptId !== dept) return false;
    if (designation && faculty.designation !== designation) return false;
    return true;
  });

  const designations = Array.from(new Set(FACULTY.map((f) => f.designation)));

  return (
    <>
      <PageHeader
        title="Faculty & Staff"
        subtitle="Department-wise teaching staff with qualifications, allotted subjects and current duty status."
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Faculty & Staff" }]}
      />

      <FilterBar
        defaults={params}
        fields={[
          { name: "q", label: "Search", kind: "text", placeholder: "Name or email" },
          {
            name: "dept",
            label: "Department",
            kind: "select",
            options: [
              { value: "", label: "All departments" },
              ...DEPARTMENTS.map((d) => ({ value: d.id, label: `${d.code} — ${d.shortName}` })),
            ],
          },
          {
            name: "designation",
            label: "Designation",
            kind: "select",
            options: [
              { value: "", label: "All designations" },
              ...designations.map((d) => ({ value: d, label: d })),
            ],
          },
        ]}
      />

      <SectionCard
        title={`Staff directory (${filtered.length})`}
        description="Subject allotment is derived from the current semester time table."
        bodyClassName="px-0 py-0"
      >
        <DataTable
          columns={[
            { label: "Faculty" },
            { label: "Department" },
            { label: "Designation" },
            { label: "Subjects allotted", align: "center" },
            { label: "Experience", align: "right" },
            { label: "Contact" },
            { label: "Status" },
          ]}
          rows={filtered.map((faculty) => {
            const department = getDepartment(faculty.deptId);
            const subjects = subjectsForFaculty(faculty.id);
            return [
              <div key={`${faculty.id}-name`}>
                <p className="font-medium text-ink">{faculty.name}</p>
                <p className="text-[11px] text-muted">{faculty.qualification}</p>
              </div>,
              <div key={`${faculty.id}-dept`}>
                <p className="text-ink">{department?.shortName ?? faculty.deptId}</p>
                <p className="font-mono text-[11px] text-muted">{department?.code}</p>
              </div>,
              faculty.designation,
              <span key={`${faculty.id}-sub`} className="font-semibold text-ink">
                {subjects.length}
              </span>,
              `${faculty.experience} yrs`,
              <div key={`${faculty.id}-contact`} className="text-xs">
                <p className="break-all text-ink">{faculty.email}</p>
                <p className="text-muted">{faculty.phone}</p>
              </div>,
              <Badge key={`${faculty.id}-status`} tone={statusTone(faculty.status)}>
                {faculty.status}
              </Badge>,
            ];
          })}
          empty="No faculty member matches the selected filters."
        />
      </SectionCard>
    </>
  );
}
