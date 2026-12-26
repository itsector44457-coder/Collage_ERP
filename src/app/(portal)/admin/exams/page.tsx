import { getLiveSession } from "@/lib/session-server";
import { ExamPapersBoard } from "@/components/exam-papers-board";
import { FilterBar } from "@/components/filter-bar";
import { Badge, DataTable, PageHeader, SectionCard, StatCard, statusTone } from "@/components/ui";
import {
  DEPARTMENTS,
  EXAMS,
  FEES,
  getStudentAttendance,
  STUDENTS,
  SUBJECTS,
} from "@/lib/data";
import { number, prettyDate } from "@/lib/format";
import { first, type SearchParams } from "@/lib/query";

export default async function AdminExamsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const session = await getLiveSession();
  const dept = first(params.dept);
  const type = first(params.type);

  const filtered = EXAMS.filter((exam) => {
    if (dept && exam.deptId !== dept) return false;
    if (type && exam.type !== type) return false;
    return true;
  });

  const ongoing = EXAMS.filter((e) => e.status === "Ongoing").length;
  const completed = EXAMS.filter((e) => e.status === "Completed").length;
  const scheduled = EXAMS.filter((e) => e.status === "Scheduled").length;

  const shortAttendance = STUDENTS.filter((s) => getStudentAttendance(s.id).percent < 75).length;
  const feeDefaulters = FEES.filter((f) => f.due > 0).length;
  const eligible = STUDENTS.length - new Set([...FEES.filter((f) => f.due > 0).map((f) => f.studentId)]).size;

  return (
    <>
      <PageHeader
        title="Examinations & Results"
        subtitle={`Examination schedule for ${session.term}, conducted by the examination cell.`}
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Examinations" }]}
      />

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Ongoing examinations" value={number(ongoing)} hint="End semester theory papers" />
        <StatCard label="Completed" value={number(completed)} accent="green" hint="Mid semester examinations" />
        <StatCard label="Scheduled" value={number(scheduled)} accent="saffron" hint="Practical examination &amp; viva" />
        <StatCard label="Hall ticket eligible" value={number(eligible)} hint={`${shortAttendance} shortage · ${feeDefaulters} fee dues`} />
      </div>

      <FilterBar
        defaults={params}
        fields={[
          {
            name: "dept",
            label: "Programme",
            kind: "select",
            options: [
              { value: "", label: "All programmes" },
              ...DEPARTMENTS.map((d) => ({ value: d.id, label: d.code })),
            ],
          },
          {
            name: "type",
            label: "Examination type",
            kind: "select",
            options: [
              { value: "", label: "All types" },
              { value: "Mid Semester", label: "Mid Semester" },
              { value: "End Semester", label: "End Semester" },
              { value: "Practical / Viva", label: "Practical / Viva" },
            ],
          },
        ]}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionCard
            title={`Examination schedule (${filtered.length})`}
            description="Published by the examination cell; hall tickets are issued only to eligible students."
            bodyClassName="px-0 py-0"
          >
            <DataTable
              columns={[
                { label: "Examination" },
                { label: "Programme" },
                { label: "Year", align: "center" },
                { label: "From", align: "right" },
                { label: "To", align: "right" },
                { label: "Status" },
              ]}
              rows={filtered.map((exam) => [
                <div key={`${exam.id}-title`}>
                  <p className="font-medium text-ink">{exam.title}</p>
                  <p className="text-[11px] text-muted">{exam.type}</p>
                </div>,
                exam.deptCode,
                exam.year,
                prettyDate(exam.startDate),
                prettyDate(exam.endDate),
                <Badge key={`${exam.id}-status`} tone={statusTone(exam.status)}>
                  {exam.status}
                </Badge>,
              ])}
              empty="No examination matches the selected filters."
            />
          </SectionCard>

          <div className="mt-5">
            <ExamPapersBoard
              exams={filtered.map((exam) => ({
                id: exam.id,
                title: exam.title,
                type: exam.type,
                deptId: exam.deptId,
                deptCode: exam.deptCode,
                year: exam.year,
                startDate: exam.startDate,
                endDate: exam.endDate,
              }))}
              baseSubjects={SUBJECTS}
            />
          </div>
        </div>

        <div className="space-y-5">
          <SectionCard title="Eligibility for hall ticket">
            <ul className="space-y-2 text-sm">
              <li className="flex items-center justify-between border-b border-line pb-2">
                <span className="text-muted">Eligible students</span>
                <span className="font-semibold text-emerald-700">{number(eligible)}</span>
              </li>
              <li className="flex items-center justify-between border-b border-line pb-2">
                <span className="text-muted">Attendance shortage (&lt;75%)</span>
                <span className="font-semibold text-amber-700">{number(shortAttendance)}</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-muted">Pending fee dues</span>
                <span className="font-semibold text-rose-700">{number(feeDefaulters)}</span>
              </li>
            </ul>
            <p className="mt-3 text-xs text-muted">
              Hall tickets are withheld for students with attendance below 75% or outstanding
              fees, as per examination cell circular dated 22 December 2026.
            </p>
          </SectionCard>

          <SectionCard title="Result processing" description="End semester">
            <ol className="space-y-2 text-sm text-muted">
              <li>1. Marks entry by subject faculty — in progress</li>
              <li>2. Moderation by Head of Department — pending</li>
              <li>3. Result scrutiny by examination cell — pending</li>
              <li>4. Publication on the student portal — pending</li>
            </ol>
            <div className="mt-3 rounded border border-line bg-page px-3 py-2 text-xs text-muted">
              Grade sheets are generated automatically once marks are locked by the examination
              cell.
            </div>
          </SectionCard>
        </div>
      </div>
    </>
  );
}
