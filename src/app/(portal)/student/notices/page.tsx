import { Badge, PageHeader, SectionCard } from "@/components/ui";
import { currentStudent } from "@/lib/current-student";
import { NOTICES } from "@/lib/data";
import { prettyDate } from "@/lib/format";

const CATEGORY_TONE = {
  Examination: "danger",
  Fee: "warning",
  Event: "success",
  Placement: "info",
  General: "neutral",
} as const;

export default async function StudentNoticesPage() {
  const { student } = await currentStudent();
  const notices = NOTICES.filter((notice) => notice.audience !== "Faculty");
  const pinned = notices.filter((notice) => notice.pinned);
  const rest = notices.filter((notice) => !notice.pinned);

  return (
    <>
      <PageHeader
        title="Notices & Circulars"
        subtitle={`${student.deptCode} · Year ${student.year} · Section ${student.section} — announcements from the Principal's office and departments.`}
        breadcrumbs={[{ label: "Home", href: "/student" }, { label: "Notices" }]}
      />

      {pinned.length > 0 ? (
        <div className="mb-5 space-y-3">
          {pinned.map((notice) => (
            <article
              key={notice.id}
              className="rounded-md border border-saffron/40 border-l-4 border-l-saffron bg-surface px-4 py-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="warning">Pinned</Badge>
                <Badge tone={CATEGORY_TONE[notice.category]}>{notice.category}</Badge>
                <span className="ml-auto text-[11px] text-muted">{prettyDate(notice.date)}</span>
              </div>
              <h2 className="mt-2 text-sm font-semibold text-ink">{notice.title}</h2>
              <p className="mt-1 text-sm leading-6 text-muted">{notice.body}</p>
            </article>
          ))}
        </div>
      ) : null}

      <SectionCard title="All notices" description="Newest first" bodyClassName="px-0 py-0">
        <ul className="divide-y divide-line">
          {rest.map((notice) => (
            <li key={notice.id} className="px-4 py-3 sm:px-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={CATEGORY_TONE[notice.category]}>{notice.category}</Badge>
                <span className="text-[11px] text-muted">{prettyDate(notice.date)}</span>
                <span className="ml-auto text-[11px] text-muted">Audience: {notice.audience}</span>
              </div>
              <h3 className="mt-1.5 text-sm font-semibold text-ink">{notice.title}</h3>
              <p className="mt-1 text-sm leading-6 text-muted">{notice.body}</p>
            </li>
          ))}
        </ul>
      </SectionCard>

      <div className="mt-5">
        <SectionCard title="Stay informed" description="Where notices are published">
          <p className="text-sm leading-6 text-muted">
            All official circulars are published here and on the notice board outside the
            Principal&apos;s office. Examination and fee notices are also sent as SMS alerts to the
            guardian&apos;s registered mobile number.
          </p>
        </SectionCard>
      </div>
    </>
  );
}
