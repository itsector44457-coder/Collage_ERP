import { FilterBar } from "@/components/filter-bar";
import {
  Badge,
  DataTable,
  PageHeader,
  Progress,
  SectionCard,
  StatCard,
} from "@/components/ui";
import { CLASSES, classAttendance, departmentSummary, DEPARTMENTS, SUBJECTS } from "@/lib/data";
import { number } from "@/lib/format";
import { first, type SearchParams } from "@/lib/query";

export default async function AdminDepartmentsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const dept = first(params.dept);

  const summaries = departmentSummary();
  const classes = CLASSES.filter((cls) => (dept ? cls.deptId === dept : true));

  const totalSections = CLASSES.length;
  const totalIntake = DEPARTMENTS.reduce((sum, d) => sum + d.intake, 0);

  return (
    <>
      <PageHeader
        title="Programmes & Sections"
        subtitle="BCA runs three academic years; PGDCA runs one year and DCA one six-month semester — two sections per year. Lab allotment and class teachers are managed by the programme head."
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Programmes" }]}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Programmes" value={number(DEPARTMENTS.length)} hint="BCA · PGDCA · DCA" />
        <StatCard label="Sanctioned intake" value={number(totalIntake)} hint="Seats approved by the academic council" accent="saffron" />
        <StatCard label="Sections running" value={number(totalSections)} hint="Each programme × its years × 2 sections" accent="green" />
        <StatCard label="Subjects offered" value={number(SUBJECTS.length)} hint="Across all programmes and years" />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {summaries.map(({ dept: department, students, faculty, attendance, due }) => (
          <article key={department.id} className="rounded-md border border-line bg-surface">
            <div className="flex items-start justify-between gap-2 border-b border-line bg-page px-4 py-3">
              <div>
                <h2 className="text-sm font-semibold text-ink">{department.shortName}</h2>
                <p className="font-mono text-[11px] text-muted">{department.code}</p>
              </div>
              <Badge tone="navy">Est. {department.established}</Badge>
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 px-4 py-3 text-sm">
              <div>
                <dt className="text-[11px] tracking-wide text-muted uppercase">Students</dt>
                <dd className="font-semibold text-ink">{number(students)}</dd>
              </div>
              <div>
                <dt className="text-[11px] tracking-wide text-muted uppercase">Faculty</dt>
                <dd className="font-semibold text-ink">{number(faculty)}</dd>
              </div>
              <div>
                <dt className="text-[11px] tracking-wide text-muted uppercase">Intake</dt>
                <dd className="font-semibold text-ink">{department.intake}</dd>
              </div>
              <div>
                <dt className="text-[11px] tracking-wide text-muted uppercase">Sections</dt>
                <dd className="font-semibold text-ink">{department.years * 2}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[11px] tracking-wide text-muted uppercase">Attendance</dt>
                <dd className="mt-1">
                  <Progress value={attendance} tone={attendance >= 85 ? "success" : "warning"} showLabel />
                </dd>
              </div>
            </dl>
            <div className="border-t border-line px-4 py-2.5">
              <p className="text-xs text-muted">
                HOD: <span className="text-ink">{department.hod}</span> ·{" "}
                {department.years} {department.years === 1 ? "year" : "years"}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                Outstanding fees:{" "}
                <span className={due > 0 ? "font-semibold text-rose-700" : "text-emerald-700"}>
                  ₹{number(due)}
                </span>
              </p>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-6">
        <FilterBar
          defaults={params}
          fields={[
            {
              name: "dept",
              label: "Filter sections by programme",
              kind: "select",
              options: [
                { value: "", label: "All programmes" },
                ...DEPARTMENTS.map((d) => ({ value: d.id, label: `${d.code} — ${d.shortName}` })),
              ],
            },
          ]}
        />

        <SectionCard
          title={`Sections (${classes.length})`}
          description="Class teacher, allotted lab and live attendance for every section."
          bodyClassName="px-0 py-0"
        >
          <DataTable
            columns={[
              { label: "Class" },
              { label: "Programme" },
              { label: "Year" },
              { label: "Section", align: "center" },
              { label: "Class Teacher" },
              { label: "Lab" },
              { label: "Strength", align: "right" },
              { label: "Attendance" },
            ]}
            rows={classes.map((cls) => {
              const attendance = classAttendance(cls.id);
              return [
                <span key={`${cls.id}-label`} className="font-mono text-xs">
                  {cls.deptCode}-{cls.year}0{cls.section === "A" ? "1" : "2"}
                </span>,
                cls.deptName,
                { 1: "1st", 2: "2nd", 3: "3rd", 4: "4th" }[cls.year] ?? cls.year,
                cls.section,
                cls.classTeacher,
                <span key={`${cls.id}-room`} className="font-mono text-xs text-muted">
                  {cls.room}
                </span>,
                cls.strength,
                <div key={`${cls.id}-att`} className="w-24">
                  <Progress
                    value={attendance.percent}
                    tone={attendance.percent >= 85 ? "success" : attendance.percent >= 75 ? "warning" : "danger"}
                    showLabel
                  />
                </div>,
              ];
            })}
          />
        </SectionCard>
      </div>
    </>
  );
}
