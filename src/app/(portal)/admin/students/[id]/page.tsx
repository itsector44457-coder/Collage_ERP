import { getLiveSession } from "@/lib/session-server";
import Link from "next/link";
import {
  BonafideButton,
  FeeReceiptButton,
  FeeStatementButton,
  HallTicketButton,
  IdCardButton,
  MarksheetButton,
  StudentReportButton,
} from "@/components/download-buttons";
import { PrintButton } from "@/components/print-button";
import { TimetableGrid } from "@/components/timetable-grid";
import {
  Badge,
  DataTable,
  KeyValue,
  PageHeader,
  Progress,
  SectionCard,
  StatCard,
  statusTone,
} from "@/components/ui";
import {
  classLabel,
  EXAMS,
  getClass,
  getFee,
  getResults,
  getStudent,
  getStudentAttendance,
  getTimetable,
  NOTICES,
  subjectsFor,
} from "@/lib/data";
import { attendanceTone, inr, number, prettyDate } from "@/lib/format";
import { AllottedRoom } from "@/components/allotted-room";

export default async function AdminStudentReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getLiveSession();
  const student = getStudent(id);

  if (!student) {
    return (
      <>
        <PageHeader
          title="Student report"
          subtitle="This record is stored in your browser, not in the sample register."
          breadcrumbs={[
            { label: "Home", href: "/admin" },
            { label: "Students", href: "/admin/students" },
            { label: "Report" },
          ]}
          actions={<PrintButton label="Print report" />}
        />
        <SectionCard title="Full report" description="Locally added student">
          <p className="text-sm leading-6 text-muted">
            The full academic report (attendance, fees, results and documents) is generated from the
            seeded institute register. Student <span className="font-mono">{id}</span> was added in
            this browser, so it has no seeded attendance, fee or result history yet — edit the record
            on the Students screen to keep its details up to date.
          </p>
          <p className="mt-3 text-sm">
            <Link href="/admin/students" className="font-semibold text-navy hover:underline">
              ← Back to the student register
            </Link>
          </p>
        </SectionCard>
      </>
    );
  }

  const cls = getClass(student.classId);
  const attendance = getStudentAttendance(student.id);
  const fee = getFee(student.id);
  const results = getResults(student.id);
  const timetable = getTimetable(student.classId);
  const cgpa =
    results.length === 0
      ? 0
      : Math.round((results.reduce((sum, row) => sum + row.sgpa, 0) / results.length) * 100) / 100;
  const creditsEarned =
    results.at(-1)?.subjects.reduce((sum, subject) => sum + subject.credits, 0) ?? 0;

  const identity = {
    name: student.name,
    roll: student.roll,
    programme: student.deptName,
    year: student.year,
    section: student.section,
    guardian: student.guardian,
    email: student.email,
    phone: student.phone,
    dob: prettyDate(student.dob),
    bloodGroup: student.bloodGroup,
    address: student.address,
    guardianPhone: student.guardianPhone,
    admissionYear: student.admissionYear,
    category: student.category,
    gender: student.gender as "Male" | "Female",
  };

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

  const pdfStudent = {
    name: student.name,
    roll: student.roll,
    programme: student.deptName,
    year: student.year,
    section: student.section,
    guardian: student.guardian,
  };
  const pdfFee = fee
    ? {
        total: fee.total,
        paid: fee.paid,
        due: fee.due,
        status: fee.status,
        dueDate: fee.dueDate,
        structure: [],
      }
    : null;

  const initials = student.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const report = {
    student: {
      ...pdfStudent,
      email: student.email,
      phone: student.phone,
      dob: prettyDate(student.dob),
      bloodGroup: student.bloodGroup,
      address: student.address,
      category: student.category,
      guardianPhone: student.guardianPhone,
      admissionYear: student.admissionYear,
      gender: student.gender as "Male" | "Female",
      status: student.status,
    },
    className: cls ? `${cls.deptCode} · Year ${cls.year} · Section ${cls.section}` : student.classId,
    classTeacher: cls?.classTeacher,
    studio: cls?.room,
    attendance,
    results,
    cgpa,
    fee: fee
      ? {
          total: fee.total,
          paid: fee.paid,
          due: fee.due,
          status: fee.status,
          dueDate: fee.dueDate,
          structure: [],
          transactions: fee.transactions,
        }
      : undefined,
  };

  const studentNotices = NOTICES.filter(
    (notice) => notice.audience === "All" || notice.audience === "Students",
  ).slice(0, 4);

  return (
    <>
      <PageHeader
        title={student.name}
        subtitle={`${student.roll} · ${student.deptCode} · Sem ${student.semester ?? 1} · Year ${student.year} · Section ${student.section} · ${classLabel(student.classId)}`}
        breadcrumbs={[
          { label: "Home", href: "/admin" },
          { label: "Students", href: "/admin/students" },
          { label: "Report" },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <PrintButton label="Print report" />
            <StudentReportButton report={report} />
            <IdCardButton student={identity} />
            <BonafideButton student={identity} />
            {pdfFee ? <FeeStatementButton student={pdfStudent} fee={pdfFee} /> : null}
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

      <div className="mb-5 flex flex-wrap items-center gap-4 rounded-md border border-line bg-surface px-4 py-4">
        <span
          aria-hidden
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-navy/20 bg-navy font-serif text-xl font-semibold text-white"
        >
          {initials}
        </span>
        <div className="min-w-0">
          <p className="font-serif text-lg leading-tight text-navy">{student.name}</p>
          <p className="mt-0.5 text-xs text-muted">
            {student.roll} · {student.deptName} · Year {student.year} · Section {student.section}
          </p>
          <p className="text-[11px] text-muted">
            Guardian {student.guardian} · {student.guardianPhone}
          </p>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Badge tone={statusTone(student.status)}>{student.status}</Badge>
          <Badge tone={attendanceTone(attendance.percent)}>{attendance.percent}% attendance</Badge>
          <Badge tone={pdfFee && pdfFee.due > 0 ? "warning" : "success"}>
            {pdfFee ? (pdfFee.due > 0 ? "Fee pending" : "Fee cleared") : "No fee record"}
          </Badge>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Attendance"
          value={`${attendance.percent}%`}
          footer={<Progress value={attendance.percent} tone={attendanceTone(attendance.percent)} />}
          hint={`${number(attendance.attended)} of ${number(attendance.held)} periods`}
        />
        <StatCard label="CGPA" value={cgpa.toFixed(2)} accent="green" hint="Across published semesters" />
        <StatCard
          label="Fee dues"
          value={pdfFee ? inr(pdfFee.due) : "—"}
          accent={pdfFee && pdfFee.due > 0 ? "danger" : "green"}
          hint={
            pdfFee
              ? pdfFee.due > 0
                ? `Pay before ${prettyDate(pdfFee.dueDate)}`
                : "Cleared"
              : "No fee record"
          }
        />
        <StatCard label="Credits" value={number(creditsEarned)} accent="saffron" hint="Current semester basket" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard title="Personal details" description="As recorded in the institute register">
          <KeyValue
            columns={2}
            items={[
              { label: "Full name", value: student.name },
              { label: "Roll number", value: <span className="font-mono text-xs">{student.roll}</span> },
              { label: "Date of birth", value: prettyDate(student.dob) },
              { label: "Gender", value: student.gender },
              { label: "Category", value: student.category },
              { label: "Blood group", value: student.bloodGroup },
              { label: "Mobile", value: student.phone },
              { label: "Email", value: <span className="break-all">{student.email}</span> },
              { label: "Address", value: student.address },
            ]}
          />
        </SectionCard>

        <SectionCard title="Guardian & admission" description="For correspondence and verification">
          <KeyValue
            columns={2}
            items={[
              { label: "Guardian", value: student.guardian },
              { label: "Guardian phone", value: student.guardianPhone },
              { label: "Programme", value: student.deptName },
              { label: "Academic year", value: `${session.label} (${session.term})` },
              { label: "Semester / year", value: `Sem ${student.semester ?? 1} · Year ${student.year} · Sec ${student.section}` },
              { label: "Class", value: cls ? `${cls.deptCode}-${cls.year}0${cls.section === "A" ? "1" : "2"}` : student.classId },
              { label: "Class teacher", value: cls?.classTeacher ?? "—" },
              { label: "Lab", value: <AllottedRoom classId={cls?.id} fallback={cls?.room ?? "—"} /> },
              { label: "Admission year", value: String(student.admissionYear) },
              { label: "Status", value: <Badge tone={statusTone(student.status)}>{student.status}</Badge> },
            ]}
          />
        </SectionCard>
      </div>

      <div className="mt-5">
        <SectionCard
          title="Attendance report"
          description="Subject-wise register for the current semester"
          bodyClassName="px-0 py-0"
        >
          <DataTable
            columns={[
              { label: "Code" },
              { label: "Subject" },
              { label: "Held", align: "right" },
              { label: "Attended", align: "right" },
              { label: "Percent", align: "right" },
              { label: "Status", align: "right" },
            ]}
            rows={attendance.subjects.map((row) => {
              const percent = row.held === 0 ? 0 : Math.round((row.attended / row.held) * 1000) / 10;
              return [
                <span key={`${row.code}-code`} className="font-mono text-xs">
                  {row.code}
                </span>,
                row.name,
                row.held,
                row.attended,
                `${percent}%`,
                <span
                  key={`${row.code}-status`}
                  className={percent >= 75 ? "text-emerald-700" : "text-rose-700"}
                >
                  {percent >= 75 ? "Eligible" : "Shortage"}
                </span>,
              ];
            })}
            footer={
              <span>
                Overall {attendance.percent}% · minimum required 75% ·{" "}
                {attendance.percent >= 75 ? "eligible for examinations" : "shortage — guardian informed"}
              </span>
            }
          />
        </SectionCard>
      </div>

      <div className="mt-5 space-y-4">
        {results.length === 0 ? (
          <SectionCard title="Results" description="No semester has been published yet">
            <p className="text-sm text-muted">Marks will appear here once the examination cell publishes results.</p>
          </SectionCard>
        ) : (
          results.map((semester) => (
            <SectionCard
              key={semester.semester}
              title={`Semester ${semester.semester} · grade sheet`}
              description={`SGPA ${semester.sgpa.toFixed(2)} · ${semester.subjects.length} papers`}
              bodyClassName="px-0 py-0"
            >
              <DataTable
                columns={[
                  { label: "Code" },
                  { label: "Paper" },
                  { label: "Credits", align: "center" },
                  { label: "Marks", align: "right" },
                  { label: "Grade", align: "center" },
                ]}
                rows={semester.subjects.map((paper) => [
                  <span key={`${paper.code}-code`} className="font-mono text-xs">
                    {paper.code}
                  </span>,
                  paper.name,
                  paper.credits,
                  paper.marks,
                  <span key={`${paper.code}-grade`} className="font-semibold text-navy">
                    {paper.grade}
                  </span>,
                ])}
                footer={
                  <span className="flex flex-wrap items-center gap-3">
                    Semester {semester.semester} · SGPA {semester.sgpa.toFixed(2)}
                    <MarksheetButton student={pdfStudent} semester={semester} cgpa={cgpa} />
                  </span>
                }
              />
            </SectionCard>
          ))
        )}
      </div>

      <div className="mt-5">
        <SectionCard
          title="Fee account"
          description={fee ? `Status ${fee.status} · due ${prettyDate(fee.dueDate)}` : "No fee record"}
          bodyClassName="px-0 py-0"
        >
          {fee ? (
            <>
              <div className="grid grid-cols-2 gap-px border-b border-line bg-line sm:grid-cols-4">
                {[
                  ["Demand", inr(fee.total)],
                  ["Paid", inr(fee.paid)],
                  ["Balance", inr(fee.due)],
                  ["Status", fee.status],
                ].map(([label, value]) => (
                  <div key={label} className="bg-surface px-4 py-3">
                    <p className="text-[10.5px] font-semibold tracking-wide text-muted uppercase">{label}</p>
                    <p className="mt-0.5 text-sm font-semibold text-ink">{value}</p>
                  </div>
                ))}
              </div>
              <DataTable
                columns={[
                  { label: "Date" },
                  { label: "Mode" },
                  { label: "Reference" },
                  { label: "Amount", align: "right" },
                  { label: "Receipt", align: "right" },
                ]}
                rows={fee.transactions.map((transaction) => [
                  prettyDate(transaction.date),
                  transaction.mode,
                  <span key={`${transaction.ref}-ref`} className="font-mono text-xs">
                    {transaction.ref}
                  </span>,
                  inr(transaction.amount),
                  <FeeReceiptButton
                    key={`${transaction.ref}-receipt`}
                    student={pdfStudent}
                    fee={{
                      total: fee.total,
                      paid: fee.paid,
                      due: fee.due,
                      status: fee.status,
                      dueDate: fee.dueDate,
                      structure: [],
                    }}
                    transaction={transaction}
                  />,
                ])}
                empty="No payment has been recorded against this account."
                footer={<span>{fee.transactions.length} receipts issued</span>}
              />
            </>
          ) : (
            <p className="px-4 py-4 text-sm text-muted">
              Fees are not recorded for this student in the current semester.
            </p>
          )}
        </SectionCard>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
        <SectionCard
          title="Time table"
          description={cls ? `Class teacher ${cls.classTeacher} · Room ${cls.room}` : "Class time table"}
          bodyClassName="px-3 py-3 sm:px-4"
        >
          <TimetableGrid rows={timetable} />
        </SectionCard>

        <SectionCard title="Circulars" description="Notices for students">
          <ul className="space-y-3 text-sm">
            {studentNotices.map((notice) => (
              <li key={notice.id} className="border-b border-line/60 pb-2.5 last:border-0">
                <p className="font-medium text-ink">{notice.title}</p>
                <p className="mt-0.5 text-[11px] text-muted">
                  {prettyDate(notice.date)} · {notice.category}
                </p>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm">
        <Link href="/admin/students" className="font-semibold text-navy hover:underline">
          ← Back to the student register
        </Link>
        <span className="text-xs text-muted">
          Report generated from the live demo register · {session.label}
        </span>
      </div>
    </>
  );
}
