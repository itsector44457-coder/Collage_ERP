import Link from "next/link";
import {
  Badge,
  DataTable,
  PageHeader,
  Progress,
  SectionCard,
  StatCard,
  statusTone,
} from "@/components/ui";
import { currentStudent } from "@/lib/current-student";
import {
  classLabel,
  EXAMS,
  getFee,
  getResults,
  getStudentAttendance,
  getTimetable,
  NOTICES,
} from "@/lib/data";
import { attendanceTone, inr, prettyDate } from "@/lib/format";

export default async function StudentDashboard() {
  const { student } = await currentStudent();
  const attendance = getStudentAttendance(student.id);
  const fee = getFee(student.id);
  const results = getResults(student.id);
  const cgpa =
    results.length === 0
      ? 0
      : Math.round((results.reduce((sum, r) => sum + r.sgpa, 0) / results.length) * 100) / 100;

  const timetable = getTimetable(student.classId);
  const weekday = new Date().getDay();
  const dayIndex = weekday === 0 ? 6 : weekday - 1;
  const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const todayRows =
    dayIndex < 6
      ? timetable
          .filter((row) => !row.isBreak)
          .map((row) => ({ time: row.time, label: row.label, cell: row.cells[dayIndex] }))
          .filter((row) => row.cell)
      : [];

  const nextExam = EXAMS.filter(
    (exam) =>
      exam.deptId === student.deptId && exam.year === student.year && exam.status !== "Completed",
  ).sort((a, b) => a.startDate.localeCompare(b.startDate))[0];

  const notices = NOTICES.filter((notice) => notice.audience !== "Faculty").slice(0, 3);

  return (
    <>
      <PageHeader
        title={`Welcome, ${student.name.split(" ")[0]}`}
        subtitle={`${student.roll} · ${classLabel(student.classId)} · ${student.email}`}
        breadcrumbs={[{ label: "Home", href: "/student" }, { label: "Dashboard" }]}
        actions={
          <Link
            href="/student/fees"
            className="rounded bg-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-dark"
          >
            Pay fees
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Attendance"
          value={`${attendance.percent}%`}
          hint={`${attendance.attended} of ${attendance.held} periods`}
          footer={<Progress value={attendance.percent} tone={attendanceTone(attendance.percent)} />}
        />
        <StatCard
          label="Fee status"
          value={fee && fee.due > 0 ? inr(fee.due) : "Paid"}
          hint={fee ? `Due date ${prettyDate(fee.dueDate)}` : undefined}
          accent={fee && fee.due > 0 ? "saffron" : "green"}
        />
        <StatCard label="Current CGPA" value={cgpa.toFixed(2)} hint={`SGPA ${results.at(-1)?.sgpa.toFixed(2) ?? "—"} last semester`} accent="green" />
        <StatCard
          label="Next examination"
          value={nextExam ? prettyDate(nextExam.startDate) : "—"}
          hint={nextExam ? `${nextExam.type} · ${nextExam.deptCode}` : "Schedule awaited"}
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <SectionCard
            title={`Today's classes — ${dayIndex < 6 ? dayNames[dayIndex] : "Sunday"}`}
            description="As per your section time table."
            action={
              <Link href="/student/timetable" className="text-xs font-semibold text-navy hover:underline">
                Full time table →
              </Link>
            }
            bodyClassName="px-0 py-0"
          >
            {todayRows.length > 0 ? (
              <DataTable
                columns={[
                  { label: "Period" },
                  { label: "Time" },
                  { label: "Subject" },
                  { label: "Faculty" },
                  { label: "Room" },
                ]}
                rows={todayRows.map((row) => [
                  row.label,
                  <span key={`${row.label}-time`} className="font-mono text-xs text-muted">{row.time}</span>,
                  <div key={`${row.label}-subject`}>
                    <p className="font-medium text-ink">{row.cell?.subject}</p>
                    <p className="font-mono text-[11px] text-muted">{row.cell?.code}</p>
                  </div>,
                  row.cell?.faculty,
                  <span key={`${row.label}-room`} className="font-mono text-xs">{row.cell?.room}</span>,
                ])}
              />
            ) : (
              <p className="px-4 py-6 text-center text-sm text-muted">
                No classes scheduled today. Enjoy the break.
              </p>
            )}
          </SectionCard>

          <SectionCard
            title="Subject-wise attendance"
            description="Minimum 75% attendance per subject is required for the examination."
            action={
              <Link href="/student/attendance" className="text-xs font-semibold text-navy hover:underline">
                Details →
              </Link>
            }
            bodyClassName="px-0 py-0"
          >
            <DataTable
              columns={[
                { label: "Code" },
                { label: "Subject" },
                { label: "Held", align: "right" },
                { label: "Attended", align: "right" },
                { label: "Percentage" },
              ]}
              rows={attendance.subjects.map((subject) => {
                const percent = Math.round((subject.attended / subject.held) * 1000) / 10;
                return [
                  <span key={`${subject.code}-code`} className="font-mono text-xs">{subject.code}</span>,
                  subject.name,
                  subject.held,
                  subject.attended,
                  <div key={`${subject.code}-bar`} className="w-28">
                    <Progress value={percent} tone={attendanceTone(percent)} showLabel />
                  </div>,
                ];
              })}
            />
          </SectionCard>
        </div>

        <div className="space-y-5">
          <SectionCard title="Fee account" description="Semester demand position">
            {fee ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted">Status</span>
                  <Badge tone={statusTone(fee.status)}>{fee.status}</Badge>
                </div>
                <dl className="mt-3 space-y-1.5 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-muted">Demand</dt>
                    <dd className="text-ink">{inr(fee.total)}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-muted">Paid</dt>
                    <dd className="text-emerald-700">{inr(fee.paid)}</dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-line pt-1.5">
                    <dt className="text-muted">Outstanding</dt>
                    <dd className={fee.due > 0 ? "font-semibold text-rose-700" : "text-emerald-700"}>
                      {inr(fee.due)}
                    </dd>
                  </div>
                </dl>
                <Link
                  href="/student/fees"
                  className="mt-3 block rounded border border-line px-3 py-2 text-center text-xs font-semibold text-navy hover:bg-page"
                >
                  {fee.due > 0 ? "Pay now" : "View receipts"}
                </Link>
              </>
            ) : null}
          </SectionCard>

          <SectionCard
            title="Notices"
            action={
              <Link href="/student/notices" className="text-xs font-semibold text-navy hover:underline">
                All →
              </Link>
            }
          >
            <ul className="divide-y divide-line text-sm">
              {notices.map((notice) => (
                <li key={notice.id} className="py-2 first:pt-0 last:pb-0">
                  <p className="font-medium text-ink">{notice.title}</p>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {prettyDate(notice.date)} · {notice.category}
                  </p>
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard title="My class">
            <dl className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted">Class</dt>
                <dd className="text-ink">{classLabel(student.classId)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">Roll number</dt>
                <dd className="font-mono text-xs text-ink">{student.roll}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">Guardian</dt>
                <dd className="text-ink">{student.guardian}</dd>
              </div>
            </dl>
            <Link
              href="/student/profile"
              className="mt-3 block rounded border border-line px-3 py-2 text-center text-xs font-semibold text-navy hover:bg-page"
            >
              View profile
            </Link>
          </SectionCard>
        </div>
      </div>
    </>
  );
}
