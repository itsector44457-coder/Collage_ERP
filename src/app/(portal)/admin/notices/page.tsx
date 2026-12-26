import { FilterBar } from "@/components/filter-bar";
import { Badge, PageHeader, SectionCard, StatCard } from "@/components/ui";
import { NOTICES } from "@/lib/data";
import { number, prettyDate } from "@/lib/format";
import { first, type SearchParams } from "@/lib/query";

const CATEGORY_TONE = {
  Examination: "danger",
  Fee: "warning",
  Event: "success",
  Placement: "info",
  General: "neutral",
} as const;

export default async function AdminNoticesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = first(params.q).trim().toLowerCase();
  const category = first(params.category);
  const audience = first(params.audience);

  const filtered = NOTICES.filter((notice) => {
    if (q && !`${notice.title} ${notice.body}`.toLowerCase().includes(q)) return false;
    if (category && notice.category !== category) return false;
    if (audience && notice.audience !== audience) return false;
    return true;
  });

  return (
    <>
      <PageHeader
        title="Notices & Circulars"
        subtitle="Official communication published by the Principal's office to students, faculty or the entire campus."
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Notices" }]}
      />

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Total notices" value={number(NOTICES.length)} hint="Published this semester" />
        <StatCard label="Pinned" value={number(NOTICES.filter((n) => n.pinned).length)} accent="saffron" hint="Shown on all dashboards" />
        <StatCard label="For students" value={number(NOTICES.filter((n) => n.audience !== "Faculty").length)} accent="green" hint="Visible in student portal" />
      </div>

      <FilterBar
        defaults={params}
        fields={[
          { name: "q", label: "Search", kind: "text", placeholder: "Title or content" },
          {
            name: "category",
            label: "Category",
            kind: "select",
            options: [
              { value: "", label: "All categories" },
              { value: "Examination", label: "Examination" },
              { value: "Fee", label: "Fee" },
              { value: "Placement", label: "Placement" },
              { value: "Event", label: "Event" },
              { value: "General", label: "General" },
            ],
          },
          {
            name: "audience",
            label: "Audience",
            kind: "select",
            options: [
              { value: "", label: "Everyone" },
              { value: "Students", label: "Students" },
              { value: "Faculty", label: "Faculty" },
              { value: "All", label: "All" },
            ],
          },
        ]}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {filtered.map((notice) => (
          <article key={notice.id} className="rounded-md border border-line bg-surface">
            <div className="flex flex-wrap items-center gap-2 border-b border-line bg-page px-4 py-2">
              <Badge tone={CATEGORY_TONE[notice.category]}>{notice.category}</Badge>
              <Badge tone="neutral">{notice.audience}</Badge>
              {notice.pinned ? <Badge tone="warning">Pinned</Badge> : null}
              <span className="ml-auto text-[11px] text-muted">{prettyDate(notice.date)}</span>
            </div>
            <div className="px-4 py-3">
              <h2 className="text-sm font-semibold text-ink">{notice.title}</h2>
              <p className="mt-1 text-sm leading-6 text-muted">{notice.body}</p>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="rounded border border-dashed border-line bg-surface px-4 py-8 text-center text-sm text-muted">
          No notice matches the selected filters.
        </p>
      ) : null}

      <div className="mt-5">
        <SectionCard title="Publishing a notice" description="How the Principal's office uses this module">
          <p className="text-sm leading-6 text-muted">
            Notices are drafted by the Principal&apos;s office, tagged with a category and audience,
            and published immediately to the relevant dashboards. Pinned notices appear at the top
            of every student and faculty dashboard until they are unpinned. In this demo the notice
            board is read-only; in the production deployment publishing is restricted to the
            Principal and Registrar accounts.
          </p>
        </SectionCard>
      </div>
    </>
  );
}
