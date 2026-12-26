import Link from "next/link";
import {
  Badge,
  DataTable,
  PageHeader,
  Progress,
  SectionCard,
  StatCard,
} from "@/components/ui";
import { requireRole } from "@/lib/auth";
import {
  classAttendance,
  classLabel,
  FACULTY,
  facultySchedule,
  getFaculty,
  STUDENTS,
  SUBJECTS,
  subjectsForFaculty,
} from "@/lib/data";
import { number } from "@/lib/format";
import { CLASSES } from "@/lib/data";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default async function StaffDashboard() {
  const session = await requireRole("staff");
  const faculty = getFaculty(session.id) ?? FACULTY[0];
  const subjects = subjectsForFaculty(faculty.id);

  const assignedClasses = CLASSES.filter((cls) =>
    subjects.some((subject) => subject.deptId === cls.deptId && subject.year === cls.year),
  );
  const students = STUDENTS.filter((student) =>
    assignedClasses.some((cls) => cls.id === student.classId),
  );

  const schedule = facultySchedule(faculty.id);
  const weekday = new Date().getDay();
  const dayIndex = weekday === 0 ? 6 : weekday - 1;
  const today = schedule[dayIndex];
  const todaysPeriods = today?.rows.length ?? 0;

  const averageAttendance =
    students.length === 0
      ? 0
      : Math.round(
          (assignedClasses.reduce((sum, cls) => sum + classAttendance(cls.id).percent, 0) /
            assignedClasses.length) *
            10,
        ) / 10;

  return (
    <>
      <PageHeader
        title="Faculty Dashboard"
        subtitle={`${faculty.designation} · ${getDepartmentName(faculty.deptId)} · Employee ID ${faculty.id.toUpperCase()}`}
        breadcrumbs={[{ label: "Home", href: "/staff" }, { label: "Dashboard" }]}
        actions={
          <Link
            href="/staff/attendance"
            className="rounded bg-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-dark"
          >
            Mark attendance
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Classes allotted" value={number(assignedClasses.length)} hint={`${number(students.length)} students in total`} />
        <StatCard label="Subjects teaching" value={number(subjects.length)} accent="saffron" hint="Current semester" />
        <StatCard label="Today's periods" value={number(todaysPeriods)} accent="green" hint={DAY_NAMES[weekday]} />
        <StatCard
          label="Average attendance"
          value={`${averageAttendance}%`}
          hint="Across allotted sections"
          footer={<Progress value={averageAttendance} tone={averageAttendance >= 85 ? "success" : "warning"} />}
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <SectionCard
            title={`Today's time table — ${DAY_NAMES[weekday]}`}
            description="Periods allotted to you as per the published class time tables."
            action={
              <Link href="/staff/timetable" className="text-xs font-semibold text-navy hover:underline">
                Weekly view →
              </Link>
            }
            bodyClassName="px-0 py-0"
          >
            {today && today.rows.length > 0 ? (
              <DataTable
                columns={[
                  { label: "Period" },
                  { label: "Time" },
                  { label: "Class" },
                  { label: "Subject" },
                  { label: "Room" },
                ]}
                rows={today.rows.map((row) => [
                  row.slot,
                  <span key={`${row.slot}-time`} className="font-mono text-xs text-muted">{row.time}</span>,
                  row.className,
                  row.subject,
                  <span key={`${row.slot}-room`} className="font-mono text-xs">{row.room}</span>,
                ])}
              />
            ) : (
              <p className="px-4 py-6 text-center text-sm text-muted">
                No periods allotted today. Use the weekly view to check the full schedule.
              </p>
            )}
          </SectionCard>

          <SectionCard
            title="Subjects allotted"
            description="Subject-wise class groups you are handling this semester."
            action={
              <Link href="/staff/results" className="text-xs font-semibold text-navy hover:underline">
                Enter marks →
              </Link>
            }
            bodyClassName="px-0 py-0"
          >
            <DataTable
              columns={[
                { label: "Code" },
                { label: "Subject" },
                { label: "Branch" },
                { label: "Year", align: "center" },
                { label: "Credits", align: "center" },
              ]}
              rows={subjects.map((subject) => [
                <span key={`${subject.id}-code`} className="font-mono text-xs">{subject.code}</span>,
                subject.name,
                getDepartmentName(subject.deptId),
                subject.year,
                subject.credits,
              ])}
            />
          </SectionCard>
        </div>

        <div className="space-y-5">
          <SectionCard title="My sections" description="Attendance position">
            <ul className="space-y-3">
              {assignedClasses.slice(0, 6).map((cls) => {
                const stats = classAttendance(cls.id);
                return (
                  <li key={cls.id}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-ink">{classLabel(cls.id)}</span>
                      <span className="text-xs text-muted">{stats.percent}%</span>
                    </div>
                    <div className="mt-1">
                      <Progress
                        value={stats.percent}
                        tone={stats.percent >= 85 ? "success" : stats.percent >= 75 ? "warning" : "danger"}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
            <Link
              href="/staff/students"
              className="mt-3 inline-block text-xs font-semibold text-navy hover:underline"
            >
              View my students →
            </Link>
          </SectionCard>

          <SectionCard title="Quick actions">
            <div className="grid grid-cols-2 gap-2 text-sm">
              {[
                { label: "Classes", href: "/staff/classes" },
                { label: "Attendance", href: "/staff/attendance" },
                { label: "Time table", href: "/staff/timetable" },
                { label: "Marks entry", href: "/staff/results" },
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

          <SectionCard title="Duty status">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">Current status</span>
              <Badge tone={faculty.status === "Active" ? "success" : "warning"}>{faculty.status}</Badge>
            </div>
            <p className="mt-2 text-xs text-muted">
              {number(SUBJECTS.filter((s) => s.deptId === faculty.deptId).length)} subjects are
              offered by your department this semester.
            </p>
          </SectionCard>
        </div>
      </div>
    </>
  );
}

function getDepartmentName(deptId: string): string {
  return (
    {
      cse: "Computer Science & Engineering",
      it: "Information Technology",
      ece: "Electronics & Communication Engineering",
      me: "Mechanical Engineering",
      ce: "Civil Engineering",
      ee: "Electrical Engineering",
    }[deptId] ?? deptId
  );
}
