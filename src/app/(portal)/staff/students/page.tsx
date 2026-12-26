import { FilterBar } from "@/components/filter-bar";
import {
  Badge,
  DataTable,
  PageHeader,
  Progress,
  SectionCard,
} from "@/components/ui";
import { requireRole } from "@/lib/auth";
import {
  CLASSES,
  FEES,
  getFaculty,
  getStudentAttendance,
  STUDENTS,
  subjectsForFaculty,
} from "@/lib/data";
import { attendanceTone, number } from "@/lib/format";
import { first, type SearchParams } from "@/lib/query";

export default async function StaffStudentsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const session = await requireRole("staff");
  const faculty = getFaculty(session.id);
  const subjects = faculty ? subjectsForFaculty(faculty.id) : [];

  const classes = CLASSES.filter((cls) =>
    subjects.some((subject) => subject.deptId === cls.deptId && subject.year === cls.year),
  );

  const params = await searchParams;
  const classId = first(params.class);
  const q = first(params.q).trim().toLowerCase();

  const students = STUDENTS.filter((student) => {
    // Alumni stay in the register but are no longer on a class attendance list.
    if (student.status === "Passed out") return false;
    if (!classes.some((cls) => cls.id === student.classId)) return false;
    if (classId && student.classId !== classId) return false;
    if (q && !`${student.name} ${student.roll}`.toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => a.roll.localeCompare(b.roll));

  return (
    <>
      <PageHeader
        title="My Students"
        subtitle="Students of the sections allotted to you, with attendance and fee position."
        breadcrumbs={[{ label: "Home", href: "/staff" }, { label: "My Students" }]}
        actions={
          <span className="rounded border border-line bg-surface px-3 py-1.5 text-xs text-muted">
            {number(students.length)} students
          </span>
        }
      />

      <FilterBar
        defaults={params}
        fields={[
          { name: "q", label: "Search", kind: "text", placeholder: "Name or roll number" },
          {
            name: "class",
            label: "Section",
            kind: "select",
            options: [
              { value: "", label: "All my sections" },
              ...classes.map((cls) => ({
                value: cls.id,
                label: `${cls.deptCode} · Year ${cls.year} · Sec ${cls.section}`,
              })),
            ],
          },
        ]}
      />

      <SectionCard
        title="Student list"
        description="Guardian contact is shown for attendance follow-up."
        bodyClassName="px-0 py-0"
      >
        <DataTable
          columns={[
            { label: "Roll No." },
            { label: "Student" },
            { label: "Class" },
            { label: "Guardian" },
            { label: "Attendance" },
            { label: "Fees" },
          ]}
          rows={students.map((student) => {
            const attendance = getStudentAttendance(student.id);
            const fee = FEES.find((record) => record.studentId === student.id);
            return [
              <span key={`${student.id}-roll`} className="font-mono text-xs">{student.roll}</span>,
              <div key={`${student.id}-name`}>
                <p className="font-medium text-ink">{student.name}</p>
                <p className="text-[11px] text-muted">{student.phone}</p>
              </div>,
              `${student.deptCode} · ${student.year} · ${student.section}`,
              <div key={`${student.id}-guardian`} className="text-xs">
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
                <Badge key={`${student.id}-fee`} tone={fee.due > 0 ? "danger" : "success"}>
                  {fee.due > 0 ? `Due ₹${fee.due}` : "Paid"}
                </Badge>
              ) : (
                "—"
              ),
            ];
          })}
          empty="No student matches the selected filters."
        />
      </SectionCard>
    </>
  );
}
