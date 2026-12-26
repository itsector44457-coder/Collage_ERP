import { HallTicketButton, MarksheetButton } from "@/components/download-buttons";
import { PrintButton } from "@/components/print-button";
import {
  Badge,
  DataTable,
  PageHeader,
  SectionCard,
  StatCard,
} from "@/components/ui";
import { currentStudent } from "@/lib/current-student";
import {
  EXAMS,
  getClass,
  getFee,
  getResults,
  getStudentAttendance,
  INSTITUTION,
  subjectsFor,
} from "@/lib/data";

export default async function StudentResultsPage() {
  const { student } = await currentStudent();
  const results = getResults(student.id);
  const cgpa =
    results.length === 0
      ? 0
      : Math.round((results.reduce((sum, r) => sum + r.sgpa, 0) / results.length) * 100) / 100;
  const totalCredits = results.at(-1)?.subjects.reduce((sum, s) => sum + s.credits, 0) ?? 0;

  const cls = getClass(student.classId);
  const exam = EXAMS.find((item) => item.deptId === student.deptId && item.type === "End Semester");
  const papers = (() => {
    if (!exam) return [];
    const subjects = subjectsFor(student.deptId, student.year);
    const slots = ["09:30 – 12:30", "14:00 – 17:00"];
    const rows: { date: string; day: string; time: string; code: string; name: string; room: string }[] = [];
    const cursor = new Date(`${exam.startDate}T09:00:00`);
    while (rows.length < subjects.length) {
      if (cursor.getDay() !== 0) {
        const subject = subjects[rows.length];
        rows.push({
          date: cursor.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
          day: cursor.toLocaleDateString("en-IN", { weekday: "short" }),
          time: slots[rows.length % 2],
          code: subject.code,
          name: subject.name,
          room: cls?.room ?? "—",
        });
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    return rows;
  })();
  const seatNo = `EX-${(Number(student.roll.replace(/\D/g, "").slice(-3)) % 280) + 101}`;
  const attendance = getStudentAttendance(student.id);
  const fee = getFee(student.id);
  const identity = {
    name: student.name,
    roll: student.roll,
    programme: student.deptName,
    year: student.year,
    section: student.section,
    guardian: student.guardian,
    email: student.email,
    phone: student.phone,
    dob: new Date(student.dob).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    bloodGroup: student.bloodGroup,
    address: student.address,
  };

  return (
    <>
      <PageHeader
        title="Results"
        subtitle={`${student.name} · ${student.roll} · ${student.deptCode} Sem ${student.semester ?? 1} · Year ${student.year} · Section ${student.section}`}
        breadcrumbs={[{ label: "Home", href: "/student" }, { label: "Results" }]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <PrintButton label="Print grade sheet" />
            {results.length > 0 ? (
              <MarksheetButton
                cgpa={cgpa}
                student={{
                  name: student.name,
                  roll: student.roll,
                  programme: student.deptName,
                  year: student.year,
                  section: student.section,
                  guardian: student.guardian,
                }}
                semester={results[results.length - 1]}
              />
            ) : null}
            {exam && papers.length > 0 ? (
              <HallTicketButton
                student={identity}
                examTitle={exam.title}
                examType={exam.type}
                seatNo={seatNo}
                papers={papers}
                eligibility={`Eligibility: attendance ${attendance.percent}% · semester fee due ${
                  fee ? `Rs. ${fee.due.toLocaleString("en-IN")}` : "-"
                }`}
              />
            ) : null}
          </div>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="CGPA" value={cgpa.toFixed(2)} hint="Cumulative grade point average" accent="green" />
        <StatCard label="Latest SGPA" value={results.at(-1)?.sgpa.toFixed(2) ?? "—"} hint="Most recent semester" />
        <StatCard label="Semester" value={results.length} hint="Results published so far" accent="saffron" />
        <StatCard label="Credits earned" value={totalCredits} hint="Latest semester" />
      </div>

      <div className="space-y-5">
        {results.map((semester) => (
          <SectionCard
            key={semester.semester}
            title={`Semester ${semester.semester} — Grade Sheet`}
            description={`${INSTITUTION.term} · SGPA ${semester.sgpa.toFixed(2)}`}
            bodyClassName="px-0 py-0"
          >
            <DataTable
              columns={[
                { label: "Code" },
                { label: "Subject" },
                { label: "Credits", align: "center" },
                { label: "Marks", align: "right" },
                { label: "Grade", align: "center" },
                { label: "Result", align: "right" },
              ]}
              rows={semester.subjects.map((subject) => [
                <span key={`${subject.code}-code`} className="font-mono text-xs">{subject.code}</span>,
                subject.name,
                subject.credits,
                subject.marks,
                <span key={`${subject.code}-grade`} className="font-semibold text-navy">
                  {subject.grade}
                </span>,
                <Badge key={`${subject.code}-result`} tone={subject.marks >= 40 ? "success" : "danger"}>
                  {subject.marks >= 40 ? "Pass" : "Fail"}
                </Badge>,
              ])}
              footer={
                <span className="flex flex-wrap items-center gap-4">
                  <span>
                    SGPA: <strong className="text-ink">{semester.sgpa.toFixed(2)}</strong>
                  </span>
                  <span>
                    Total credits:{" "}
                    <strong className="text-ink">
                      {semester.subjects.reduce((sum, s) => sum + s.credits, 0)}
                    </strong>
                  </span>
                  <span>Result declared by the examination cell</span>
                </span>
              }
            />
          </SectionCard>
        ))}
      </div>

      <div className="mt-5">
        <SectionCard title="Grading scheme" description="As per institute grading scheme">
          <div className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["O", "90 – 100", "10 points"],
              ["A+", "80 – 89", "9 points"],
              ["A", "70 – 79", "8 points"],
              ["B+", "60 – 69", "7 points"],
              ["B", "50 – 59", "6 points"],
              ["C", "40 – 49", "5 points"],
              ["F", "Below 40", "Fail"],
            ].map(([grade, range, points]) => (
              <div key={grade} className="flex items-center justify-between rounded border border-line bg-page px-3 py-1.5">
                <span className="font-semibold text-ink">{grade}</span>
                <span className="text-xs text-muted">{range}</span>
                <span className="text-xs text-navy">{points}</span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </>
  );
}
