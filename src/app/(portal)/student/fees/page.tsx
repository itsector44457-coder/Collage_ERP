import { PageHeader } from "@/components/ui";
import { StudentFeesView } from "@/components/student-fees-view";
import { requireRole } from "@/lib/auth";
import { currentStudent } from "@/lib/current-student";
import { getFee, INSTITUTION } from "@/lib/data";
import { prettyDate } from "@/lib/format";

export default async function StudentFeesPage() {
  await requireRole("student");
  const { student } = await currentStudent();
  const fee = getFee(student.id);

  if (!fee) {
    return (
      <PageHeader
        title="Fees"
        subtitle="No fee record found for this student."
        breadcrumbs={[{ label: "Home", href: "/student" }, { label: "Fees" }]}
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Fees & Payments"
        subtitle={`${INSTITUTION.term} · Due date ${prettyDate(fee.dueDate)} · receipts and balance update instantly`}
        breadcrumbs={[{ label: "Home", href: "/student" }, { label: "Fees" }]}
      />
      <StudentFeesView student={student} base={fee} />
    </>
  );
}
