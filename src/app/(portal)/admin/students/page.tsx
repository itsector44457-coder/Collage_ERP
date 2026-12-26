import { StudentsManager, type StudentRow } from "@/components/records/students-manager";
import { PageHeader, SectionCard } from "@/components/ui";
import { DEPARTMENTS, FEES, getStudentAttendance, STUDENTS } from "@/lib/data";

export default function AdminStudentsPage() {
  const base: StudentRow[] = STUDENTS.map((student) => ({
    ...student,
    attendance: getStudentAttendance(student.id).percent,
    feeStatus: FEES.find((fee) => fee.studentId === student.id)?.status,
  }));

  const departments = DEPARTMENTS.map((dept) => ({
    id: dept.id,
    code: dept.code,
    name: dept.name,
    semesters: dept.semesters,
  }));

  return (
    <>
      <PageHeader
        title="Students"
        subtitle="Complete student register. Add a new admission, edit any record or remove a student — no database needed for the demo."
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Students" }]}
        actions={
          <span className="rounded border border-line bg-surface px-3 py-1.5 text-xs text-muted">
            Sample data: {STUDENTS.length} students
          </span>
        }
      />

      <StudentsManager base={base} departments={departments} />

      <div className="mt-5">
        <SectionCard title="How editing works" description="Simple on purpose">
          <ul className="list-disc space-y-1.5 pl-4 text-sm leading-6 text-muted">
            <li>
              <strong className="text-ink">Add student</strong> — opens a form; the new roll number
              appears in the table immediately with a <strong className="text-ink">New</strong> badge.
            </li>
            <li>
              <strong className="text-ink">Edit</strong> — change name, programme, year, section,
              contact or status and save.
            </li>
            <li>
              <strong className="text-ink">Delete</strong> — removes the student from the list after a
              confirmation.
            </li>
            <li>
              Everything is stored in this browser only, so the original sample data is never
              damaged. Use &ldquo;Reset local data&rdquo; on the dashboard to start fresh.
            </li>
          </ul>
        </SectionCard>
      </div>
    </>
  );
}
