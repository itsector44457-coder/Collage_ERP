import { FilterBar } from "@/components/filter-bar";
import {
  Badge,
  DataTable,
  PageHeader,
  Progress,
  SectionCard,
  StatCard,
} from "@/components/ui";
import {
  CLASSES,
  classAttendance,
  classLabel,
  DEPARTMENTS,
  getStudentAttendance,
  lowAttendanceStudents,
  STUDENTS,
  WEEKLY_ATTENDANCE,
} from "@/lib/data";
import { attendanceTone, number } from "@/lib/format";
import { first, type SearchParams } from "@/lib/query";

export default async function AdminAttendancePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const dept = first(params.dept);
  const year = first(params.year);

  const classes = CLASSES.filter((cls) => {
    if (dept && cls.deptId !== dept) return false;
    if (year && String(cls.year) !== year) return false;
    return true;
  });

  const below75 = STUDENTS.filter((s) => getStudentAttendance(s.id).percent < 75);
  const average =
    Math.round(
      (STUDENTS.reduce((sum, s) => sum + getStudentAttendance(s.id).percent, 0) / STUDENTS.length) * 10,
    ) / 10;

  const defaulters = lowAttendanceStudents(12);

  return (
    <>
      <PageHeader
        title="Attendance"
        subtitle="Period-wise attendance captured by faculty. Sections and students below the 75% university requirement are flagged automatically."
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Attendance" }]}
      />

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Institute average"
          value={`${average}%`}
          hint="Current semester, all programmes"
          footer={<Progress value={average} tone={average >= 85 ? "success" : "warning"} />}
        />
        <StatCard label="Students below 75%" value={number(below75.length)} accent="saffron" hint="Shortage cases to follow up" />
        <StatCard label="Sections tracked" value={number(CLASSES.length)} accent="green" hint="Attendance marked per period" />
        <StatCard label="Weekly best day" value="Wednesday" hint="92.6% average attendance" />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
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
            title={`Section-wise attendance (${classes.length})`}
            description="Average of all students in the section for the current semester."
            bodyClassName="px-0 py-0"
          >
            <DataTable
              columns={[
                { label: "Class" },
                { label: "Class teacher" },
                { label: "Strength", align: "right" },
                { label: "Average", align: "right" },
                { label: "Below 75%", align: "right" },
                { label: "Position" },
              ]}
              rows={classes.map((cls) => {
                const stats = classAttendance(cls.id);
                const shortage = STUDENTS.filter(
                  (s) => s.classId === cls.id && getStudentAttendance(s.id).percent < 75,
                ).length;
                return [
                  <div key={`${cls.id}-name`}>
                    <p className="font-medium text-ink">{cls.deptCode} · Year {cls.year} · {cls.section}</p>
                    <p className="font-mono text-[11px] text-muted">{cls.room}</p>
                  </div>,
                  cls.classTeacher,
                  cls.strength,
                  `${stats.percent}%`,
                  shortage > 0 ? (
                    <span key={`${cls.id}-short`} className="font-semibold text-rose-700">
                      {shortage}
                    </span>
                  ) : (
                    <span key={`${cls.id}-ok`} className="text-emerald-700">0</span>
                  ),
                  <div key={`${cls.id}-bar`} className="w-24">
                    <Progress value={stats.percent} tone={attendanceTone(stats.percent)} />
                  </div>,
                ];
              })}
            />
          </SectionCard>
        </div>

        <div className="space-y-5">
          <SectionCard title="Weekly trend" description="Institute average">
            <ul className="space-y-2">
              {WEEKLY_ATTENDANCE.map((day) => (
                <li key={day.day}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-ink">{day.day}</span>
                    <span className="text-muted">{day.percent}%</span>
                  </div>
                  <Progress
                    value={day.percent}
                    tone={day.percent >= 85 ? "success" : day.percent >= 80 ? "warning" : "danger"}
                  />
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard title="Policy note" description="Ordinance on attendance">
            <p className="text-sm leading-6 text-muted">
              A minimum of <strong className="text-ink">75% attendance</strong> in each subject is
              required to appear in the end semester examination. Students between 60% and 75%
              may apply for condonation with the Head of Department; below 60% the student is
              detained for the semester.
            </p>
          </SectionCard>
        </div>
      </div>

      <div className="mt-5">
        <SectionCard
          title="Low attendance cases"
          description="Sorted by severity. Guardian contact is available for the class teacher's intimation."
          bodyClassName="px-0 py-0"
        >
          <DataTable
            columns={[
              { label: "Roll No." },
              { label: "Student" },
              { label: "Class" },
              { label: "Guardian contact" },
              { label: "Attendance", align: "right" },
              { label: "Category" },
            ]}
            rows={defaulters.map(({ student, percent }) => [
              <span key={`${student.id}-roll`} className="font-mono text-xs">{student.roll}</span>,
              student.name,
              classLabel(student.classId),
              <div key={`${student.id}-guardian`} className="text-xs">
                <p className="text-ink">{student.guardian}</p>
                <p className="text-muted">{student.guardianPhone}</p>
              </div>,
              `${percent}%`,
              <Badge key={`${student.id}-tone`} tone={attendanceTone(percent)}>
                {percent < 60 ? "Detention risk" : "Shortage"}
              </Badge>,
            ])}
          />
        </SectionCard>
      </div>
    </>
  );
}
