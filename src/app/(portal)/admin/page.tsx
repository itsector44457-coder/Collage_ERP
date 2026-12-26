import { getLiveSession } from "@/lib/session-server";
import Link from "next/link";
import { MasterDataButton } from "@/components/master-export";
import { LocalEditsBanner } from "@/components/records/local-edits";
import { SessionBanner } from "@/components/session-banner";
import { DonutChart, HBars, TrendChart } from "@/components/charts";
import { NoticeFeed } from "@/components/records/notices-manager";
import {
  Badge,
  DataTable,
  PageHeader,
  Progress,
  SectionCard,
  StatCard,
} from "@/components/ui";
import {
  classLabel,
  departmentSummary,
  FEES,
  getDashboardStats,
  INSTITUTION,
  lowAttendanceStudents,
  NOTICES,
  WEEKLY_ATTENDANCE,
} from "@/lib/data";
import { attendanceTone, compactInr, number } from "@/lib/format";

export default async function AdminDashboard() {
  const session = await getLiveSession();
  const stats = getDashboardStats();
  const departments = departmentSummary();
  const defaulters = lowAttendanceStudents(6);

  const feeStatus = {
    Paid: FEES.filter((f) => f.status === "Paid").length,
    Partial: FEES.filter((f) => f.status === "Partial").length,
    Pending: FEES.filter((f) => f.status === "Pending").length,
    Overdue: FEES.filter((f) => f.status === "Overdue").length,
  };


  return (
    <>
      <PageHeader
        title="Director's Dashboard"
        subtitle={`${INSTITUTION.name} · Academic Year ${session.label} · ${session.term}`}
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Dashboard" }]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/fees"
              className="rounded border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-navy hover:bg-page"
            >
              Fee report
            </Link>
            <MasterDataButton />
          </div>
        }
      />

      <LocalEditsBanner />
      <SessionBanner />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Students"
          value={number(stats.totalStudents)}
          hint={`${number(stats.activeStudents)} active · ${number(stats.totalStudents - stats.activeStudents)} detained / alumni`}
          accent="navy"
          footer={<Progress value={97} />}
        />
        <StatCard
          label="Faculty & Staff"
          value={number(stats.totalFaculty)}
          hint={`${stats.departments} departments · ${stats.totalSubjects} subjects`}
          accent="saffron"
        />
        <StatCard
          label="Fees Collected"
          value={compactInr(stats.collected)}
          hint={`${stats.collectionRate}% of ${compactInr(stats.billed)} billed`}
          accent="green"
          footer={<Progress value={stats.collectionRate} tone="success" />}
        />
        <StatCard
          label="Average Attendance"
          value={`${stats.attendanceAvg}%`}
          hint={`${stats.defaulters} students with dues · ${stats.pendingStudents} pending payments`}
          accent="navy"
          footer={<Progress value={stats.attendanceAvg} tone={stats.attendanceAvg >= 85 ? "success" : "warning"} />}
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <SectionCard
            title="Attendance trend — current week"
            description="Institute-wide average attendance recorded by faculty, period-wise."
          >
            <TrendChart points={WEEKLY_ATTENDANCE.map((day) => ({ label: day.day, value: day.percent }))} />
            <p className="mt-3 text-xs text-muted">
              Saturday shows a drop because only three periods are held. Students below 75% are
              listed separately for the class teacher&apos;s follow-up.
            </p>
          </SectionCard>

          <SectionCard
            title="Department-wise summary"
            description="Enrolment, faculty strength, attendance and fee position of each programme."
            action={
              <Link href="/admin/departments" className="text-xs font-semibold text-navy hover:underline">
                Manage departments →
              </Link>
            }
            bodyClassName="px-0 py-0"
          >
            <DataTable
              columns={[
                { label: "Department" },
                { label: "Students", align: "right" },
                { label: "Faculty", align: "right" },
                { label: "Attendance" },
                { label: "Collected", align: "right" },
                { label: "Outstanding", align: "right" },
              ]}
              rows={departments.map((row) => [
                <div key={row.dept.id}>
                  <p className="font-medium text-ink">{row.dept.shortName}</p>
                  <p className="font-mono text-[11px] text-muted">{row.dept.code}</p>
                </div>,
                number(row.students),
                number(row.faculty),
                <div key={`${row.dept.id}-att`} className="w-24">
                  <Progress
                    value={row.attendance}
                    tone={row.attendance >= 85 ? "success" : row.attendance >= 75 ? "warning" : "danger"}
                    showLabel
                  />
                </div>,
                compactInr(row.collected),
                <span key={`${row.dept.id}-due`} className={row.due > 0 ? "text-rose-700" : "text-emerald-700"}>
                  {compactInr(row.due)}
                </span>,
              ])}
            />
          </SectionCard>

          <SectionCard
            title="Students below 75% attendance"
            description="Statutory minimum as per the university ordinance; parents are informed by the class teacher."
            action={
              <Link href="/admin/attendance" className="text-xs font-semibold text-navy hover:underline">
                Full attendance report →
              </Link>
            }
            bodyClassName="px-0 py-0"
          >
            <DataTable
              columns={[
                { label: "Roll No." },
                { label: "Student" },
                { label: "Class" },
                { label: "Attendance", align: "right" },
                { label: "Status", align: "right" },
              ]}
              rows={defaulters.map((row) => [
                <span key={row.student.id} className="font-mono text-xs">{row.student.roll}</span>,
                <Link
                  key={`${row.student.id}-name`}
                  href={`/admin/students/${row.student.id}`}
                  className="font-medium text-navy hover:underline"
                >
                  {row.student.name}
                </Link>,
                classLabel(row.student.classId),
                `${row.percent}%`,
                <Badge key={`${row.student.id}-badge`} tone={attendanceTone(row.percent)}>
                  {row.percent < 60 ? "Detention risk" : "Shortage"}
                </Badge>,
              ])}
            />
          </SectionCard>
        </div>

        <div className="space-y-5">
          <SectionCard title="Fee status" description="Semester demand position">
            <DonutChart
              centerLabel="students"
              centerValue={number(FEES.length)}
              segments={[
                { label: "Paid", value: feeStatus.Paid, tone: "emerald" },
                { label: "Partially paid", value: feeStatus.Partial, tone: "amber" },
                { label: "Pending", value: feeStatus.Pending, tone: "sky" },
                { label: "Overdue", value: feeStatus.Overdue, tone: "rose" },
              ]}
            />
            <div className="mt-4 space-y-2 border-t border-line pt-3 text-xs text-muted">
              <div className="flex items-center justify-between">
                <span>Demand</span>
                <span className="font-semibold text-ink">{compactInr(FEES.reduce((sum, f) => sum + f.total, 0))}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Collected</span>
                <span className="font-semibold text-emerald-700">{compactInr(FEES.reduce((sum, f) => sum + f.paid, 0))}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Outstanding</span>
                <span className="font-semibold text-rose-700">{compactInr(FEES.reduce((sum, f) => sum + f.due, 0))}</span>
              </div>
              <Link href="/admin/fees" className="inline-flex font-semibold text-navy hover:underline">
                Open fee defaulters list →
              </Link>
            </div>
          </SectionCard>

          <SectionCard title="Attendance by programme" description="Average of every section in the programme">
            <HBars
              suffix="%"
              items={departments.map((row) => ({
                label: row.dept.shortName,
                value: Math.round(row.attendance),
                caption: `${number(row.students)} students`,
                tone: row.attendance >= 85 ? "emerald" : row.attendance >= 75 ? "amber" : "rose",
              }))}
            />
          </SectionCard>

          <SectionCard
            title="Notices & circulars"
            action={
              <Link href="/admin/notices" className="text-xs font-semibold text-navy hover:underline">
                All →
              </Link>
            }
          >
            <NoticeFeed base={NOTICES} limit={4} compact />
          </SectionCard>

          <SectionCard title="Quick actions">
            <div className="grid grid-cols-2 gap-2 text-sm">
              {[
                { label: "Students", href: "/admin/students" },
                { label: "Faculty", href: "/admin/staff" },
                { label: "Time table", href: "/admin/timetable" },
                { label: "Attendance", href: "/admin/attendance" },
                { label: "Fees", href: "/admin/fees" },
                { label: "Examinations", href: "/admin/exams" },
              ].map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="rounded border border-line px-2 py-2 text-center text-xs font-semibold text-navy hover:bg-page"
                >
                  {action.label}
                </Link>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    </>
  );
}
