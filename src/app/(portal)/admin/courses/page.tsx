import { FilterBar } from "@/components/filter-bar";
import { DataTable, PageHeader, SectionCard, StatCard } from "@/components/ui";
import { DEPARTMENTS, getDepartment, SUBJECTS } from "@/lib/data";
import { number } from "@/lib/format";
import { first, type SearchParams } from "@/lib/query";

export default async function AdminCoursesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = first(params.q).trim().toLowerCase();
  const dept = first(params.dept);
  const year = first(params.year);

  const filtered = SUBJECTS.filter((subject) => {
    if (q && !`${subject.name} ${subject.code} ${subject.facultyName}`.toLowerCase().includes(q)) {
      return false;
    }
    if (dept && subject.deptId !== dept) return false;
    if (year && String(subject.year) !== year) return false;
    return true;
  });

  const totalCredits = filtered.reduce((sum, s) => sum + s.credits, 0);

  return (
    <>
      <PageHeader
        title="Courses & Subjects"
        subtitle="Year-wise subject basket for every programme with credit distribution and faculty allotment."
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Courses & Subjects" }]}
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Subjects listed" value={number(filtered.length)} hint={`${SUBJECTS.length} in the full curriculum`} />
        <StatCard label="Credits offered" value={number(totalCredits)} accent="saffron" hint="Sum of credits in current view" />
        <StatCard label="Programmes" value={number(DEPARTMENTS.length)} accent="green" hint="All programmes covered" />
      </div>

      <FilterBar
        defaults={params}
        fields={[
          { name: "q", label: "Search", kind: "text", placeholder: "Subject name, code or faculty" },
          {
            name: "dept",
            label: "Programme",
            kind: "select",
            options: [
              { value: "", label: "All programmes" },
              ...DEPARTMENTS.map((d) => ({ value: d.id, label: `${d.code} — ${d.shortName}` })),
            ],
          },
          {
            name: "year",
            label: "Year",
            kind: "select",
            options: [
              { value: "", label: "All years" },
              { value: "1", label: "1st Year" },
              { value: "2", label: "2nd Year" },
              { value: "3", label: "3rd Year" },
              { value: "4", label: "4th Year" },
            ],
          },
        ]}
      />

      <SectionCard
        title="Subject register"
        description="Credit values follow the institute scheme; faculty allotment is managed by the programme head."
        bodyClassName="px-0 py-0"
      >
        <DataTable
          columns={[
            { label: "Code" },
            { label: "Subject" },
            { label: "Programme" },
            { label: "Year", align: "center" },
            { label: "Credits", align: "center" },
            { label: "Faculty allotted" },
          ]}
          rows={filtered.map((subject) => [
            <span key={`${subject.id}-code`} className="font-mono text-xs whitespace-nowrap">
              {subject.code}
            </span>,
            <span key={`${subject.id}-name`} className="font-medium text-ink">
              {subject.name}
            </span>,
            getDepartment(subject.deptId)?.shortName ?? subject.deptId,
            { 1: "1st", 2: "2nd", 3: "3rd", 4: "4th" }[subject.year] ?? subject.year,
            subject.credits,
            <span key={`${subject.id}-fac`} className="text-muted">
              {subject.facultyName}
            </span>,
          ])}
          empty="No subject matches the selected filters."
        />
      </SectionCard>
    </>
  );
}
