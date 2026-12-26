import { FilterBar } from "@/components/filter-bar";
import {
  Badge,
  DataTable,
  PageHeader,
  Pagination,
  Progress,
  SectionCard,
  statusTone,
} from "@/components/ui";
import {
  DEPARTMENTS,
  FEES,
  getStudentAttendance,
  STUDENTS,
} from "@/lib/data";
import { attendanceTone } from "@/lib/format";
import { first, pageHref, pageNumber, paginate, type SearchParams } from "@/lib/query";

const PER_PAGE = 15;

export default async function AdminStudentsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = first(params.q).trim().toLowerCase();
  const dept = first(params.dept);
  const year = first(params.year);
  const section = first(params.section);
  const status = first(params.status);

  const filtered = STUDENTS.filter((student) => {
    if (q && !`${student.name} ${student.roll} ${student.email}`.toLowerCase().includes(q)) {
      return false;
    }
    if (dept && student.deptId !== dept) return false;
    if (year && String(student.year) !== year) return false;
    if (section && student.section !== section) return false;
    if (status && student.status !== status) return false;
    return true;
  }).sort((a, b) => a.roll.localeCompare(b.roll));

  const paged = paginate(filtered, pageNumber(params.page), PER_PAGE);

  return (
    <>
      <PageHeader
        title="Students"
        subtitle="Consolidated student register across all branches, years and sections. Search by name, roll number or email."
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Students" }]}
        actions={
          <span className="rounded border border-line bg-surface px-3 py-1.5 text-xs text-muted">
            {filtered.length} of {STUDENTS.length} records
          </span>
        }
      />

      <FilterBar
        defaults={params}
        fields={[
          { name: "q", label: "Search", kind: "text", placeholder: "Name, roll no. or email" },
          {
            name: "dept",
            label: "Branch",
            kind: "select",
            options: [
              { value: "", label: "All branches" },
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
          {
            name: "section",
            label: "Section",
            kind: "select",
            options: [
              { value: "", label: "All sections" },
              { value: "A", label: "Section A" },
              { value: "B", label: "Section B" },
            ],
          },
          {
            name: "status",
            label: "Status",
            kind: "select",
            options: [
              { value: "", label: "All statuses" },
              { value: "Active", label: "Active" },
              { value: "Detained", label: "Detained" },
            ],
          },
        ]}
      />

      <SectionCard
        title="Student register"
        description="Fee status and attendance are calculated live from accounts and attendance modules."
        bodyClassName="px-0 py-0"
      >
        <DataTable
          columns={[
            { label: "Roll No." },
            { label: "Student" },
            { label: "Branch / Year" },
            { label: "Guardian contact" },
            { label: "Attendance" },
            { label: "Fees" },
            { label: "Status" },
          ]}
          rows={paged.rows.map((student) => {
            const attendance = getStudentAttendance(student.id);
            const fee = FEES.find((f) => f.studentId === student.id);
            return [
              <span key={`${student.id}-roll`} className="font-mono text-xs whitespace-nowrap">
                {student.roll}
              </span>,
              <div key={`${student.id}-name`}>
                <p className="font-medium text-ink">{student.name}</p>
                <p className="text-[11px] break-all text-muted">{student.email}</p>
              </div>,
              <div key={`${student.id}-class`}>
                <p className="text-ink">{student.deptCode}</p>
                <p className="text-[11px] text-muted">
                  Year {student.year} · Sec {student.section}
                </p>
              </div>,
              <div key={`${student.id}-phone`} className="text-xs">
                <p className="text-ink">{student.guardian}</p>
                <p className="text-muted">{student.guardianPhone}</p>
              </div>,
              <div key={`${student.id}-att`} className="w-24">
                <Progress
                  value={attendance.percent}
                  tone={attendanceTone(attendance.percent)}
                  showLabel
                />
              </div>,
              fee ? (
                <Badge key={`${student.id}-fee`} tone={statusTone(fee.status)}>
                  {fee.status}
                </Badge>
              ) : (
                "—"
              ),
              <Badge key={`${student.id}-status`} tone={statusTone(student.status)}>
                {student.status}
              </Badge>,
            ];
          })}
          empty="No student matches the selected filters."
        />

        <div className="border-t border-line px-4 py-3 sm:px-5">
          <Pagination
            page={paged.page}
            totalPages={paged.totalPages}
            hrefFor={(page) => pageHref("/admin/students", params, page)}
          />
          <p className="text-xs text-muted">
            Records {paged.total === 0 ? 0 : (paged.page - 1) * PER_PAGE + 1}–
            {Math.min(paged.page * PER_PAGE, paged.total)} of {paged.total}
          </p>
        </div>
      </SectionCard>
    </>
  );
}
