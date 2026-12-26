import { NoticeManager } from "@/components/records/notices-manager";
import { PageHeader, StatCard } from "@/components/ui";
import { NOTICES } from "@/lib/data";
import { number } from "@/lib/format";

export default function AdminNoticesPage() {
  return (
    <>
      <PageHeader
        title="Notices & Circulars"
        subtitle="Publish a circular to students, faculty or the whole campus. Edit or delete any notice — it updates the student portal instantly."
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Notices" }]}
      />

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Sample notices" value={number(NOTICES.length)} hint="Pre-loaded for the demo" />
        <StatCard
          label="Pinned"
          value={number(NOTICES.filter((notice) => notice.pinned).length)}
          accent="saffron"
          hint="Shown at the top of dashboards"
        />
        <StatCard
          label="For students"
          value={number(NOTICES.filter((notice) => notice.audience !== "Faculty").length)}
          accent="green"
          hint="Visible in the student portal"
        />
      </div>

      <NoticeManager base={NOTICES} />
    </>
  );
}
