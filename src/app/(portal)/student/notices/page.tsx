import { NoticeFeed } from "@/components/records/notices-manager";
import { PageHeader } from "@/components/ui";
import { currentStudent } from "@/lib/current-student";
import { NOTICES } from "@/lib/data";

export default async function StudentNoticesPage() {
  const { student } = await currentStudent();

  return (
    <>
      <PageHeader
        title="Notices & Circulars"
        subtitle={`${student.deptCode} · Year ${student.year} · Section ${student.section} — announcements from the Principal's office and the programmes.`}
        breadcrumbs={[{ label: "Home", href: "/student" }, { label: "Notices" }]}
      />

      <NoticeFeed base={NOTICES} forStudents />

      <div className="mt-5 rounded-md border border-line bg-surface px-4 py-3 text-sm text-muted">
        <p className="font-semibold text-ink">Stay informed</p>
        <p className="mt-1 leading-6">
          Official circulars are published here and on the notice board outside the Principal&apos;s
          office. Examination and fee notices are also sent as SMS alerts to the guardian&apos;s
          registered mobile number.
        </p>
      </div>
    </>
  );
}
