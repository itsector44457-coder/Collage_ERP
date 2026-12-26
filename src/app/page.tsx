import Link from "next/link";
import { DEPARTMENT_SUMMARY_MODULES } from "@/lib/content";
import {
  DEPARTMENTS,
  getDashboardStats,
  INSTITUTION,
  NOTICES,
} from "@/lib/data";
import { compactInr, number, prettyDate } from "@/lib/format";

export default function HomePage() {
  const stats = getDashboardStats();
  const latestNotices = NOTICES.filter((n) => n.audience !== "Faculty").slice(0, 3);

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <div className="tricolour h-1.5 w-full" aria-hidden />

      <header className="bg-navy text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <span
            aria-hidden
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-white/70 bg-white font-serif text-xs font-bold text-navy"
            style={{ outline: "2px solid rgba(224,122,31,0.9)", outlineOffset: "2px" }}
          >
            GCET
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-serif text-sm font-semibold sm:text-lg">{INSTITUTION.name}</p>
            <p className="text-[11px] text-white/75 sm:text-xs">
              {INSTITUTION.address} · Affiliated to {INSTITUTION.affiliation}
            </p>
          </div>
          <nav aria-label="Primary" className="flex items-center gap-2 text-xs font-semibold">
            <a href="#modules" className="hidden rounded px-2 py-1.5 hover:bg-white/10 sm:block">
              Modules
            </a>
            <a href="#departments" className="hidden rounded px-2 py-1.5 hover:bg-white/10 sm:block">
              Departments
            </a>
            <a href="#notices" className="hidden rounded px-2 py-1.5 hover:bg-white/10 md:block">
              Notices
            </a>
            <Link
              href="/login"
              className="rounded bg-white px-3 py-1.5 text-navy hover:bg-white/90"
            >
              Portal Login
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-line bg-surface">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-5 lg:py-14">
            <div className="lg:col-span-3">
              <p className="inline-flex items-center gap-2 rounded border border-saffron/40 bg-saffron/10 px-2 py-1 text-[11px] font-semibold tracking-wide text-saffron uppercase">
                Academic Year {INSTITUTION.academicYear} · {INSTITUTION.term}
              </p>
              <h1 className="page-title mt-3 text-3xl leading-tight font-bold text-navy sm:text-4xl">
                One portal for the entire campus
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted sm:text-base">
                Admissions, students, faculty, branches and sections, classrooms, time tables,
                attendance, fees, examinations and results — managed online from a single,
                role-based College ERP.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  href="/login"
                  className="rounded bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy-dark"
                >
                  Open Demo Portal
                </Link>
                <a
                  href="#modules"
                  className="rounded border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-page"
                >
                  View all modules
                </a>
              </div>
              <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Students", value: number(stats.totalStudents) },
                  { label: "Faculty", value: number(stats.totalFaculty) },
                  { label: "Departments", value: number(stats.departments) },
                  { label: "Sections", value: number(stats.totalClasses) },
                ].map((item) => (
                  <div key={item.label} className="rounded border border-line bg-page px-3 py-2">
                    <dt className="text-[11px] font-semibold tracking-wide text-muted uppercase">
                      {item.label}
                    </dt>
                    <dd className="page-title text-xl font-bold text-ink">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <aside className="lg:col-span-2">
              <div className="rounded-md border border-line">
                <div className="border-b border-line bg-page px-4 py-2.5">
                  <h2 className="text-xs font-semibold tracking-wide text-navy uppercase">
                    Demo sign-in
                  </h2>
                </div>
                <div className="divide-y divide-line">
                  {[
                    { role: "Principal", desc: "Institute-wide dashboard, staff, fees, exams", email: "principal@gcetbhopal.ac.in" },
                    { role: "Faculty", desc: "Attendance, marks entry, class timetable", email: "faculty demo account" },
                    { role: "Student", desc: "Attendance, results, fee payment, notices", email: "student demo account" },
                  ].map((item) => (
                    <div key={item.role} className="px-4 py-3">
                      <p className="text-sm font-semibold text-ink">{item.role}</p>
                      <p className="text-xs text-muted">{item.desc}</p>
                    </div>
                  ))}
                </div>
                <div className="border-t border-line bg-page px-4 py-3">
                  <p className="text-xs text-muted">
                    Password for all demo accounts:{" "}
                    <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink">
                      demo123
                    </code>
                  </p>
                  <Link
                    href="/login"
                    className="mt-2 inline-block text-xs font-semibold text-navy hover:underline"
                  >
                    Go to login →
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* Walkthrough */}
        <section id="walkthrough" className="border-b border-line bg-page">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
            <div className="mb-4 border-b border-line pb-3">
              <h2 className="page-title text-2xl font-bold text-navy">
                Presenting to the Principal — 3-minute walkthrough
              </h2>
              <p className="mt-1 text-sm text-muted">
                Sign in with the demo accounts (password <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[11px]">demo123</code>) and follow this order.
              </p>
            </div>
            <ol className="grid gap-4 md:grid-cols-3">
              {[
                {
                  step: "1",
                  role: "Principal / Administration",
                  email: "principal@gcetbhopal.ac.in",
                  points: [
                    "Institute dashboard: enrolment, fees collected, attendance trend",
                    "Departments, branches and all 48 sections",
                    "Student register, faculty directory, fee ledger",
                    "Examination schedule and hall-ticket eligibility",
                  ],
                },
                {
                  step: "2",
                  role: "Faculty",
                  email: "amit.khare@gcetbhopal.ac.in",
                  points: [
                    "Today's periods and allotted sections",
                    "Mark attendance for a section and submit",
                    "Enter internal marks subject-wise",
                    "View own students with attendance and dues",
                  ],
                },
                {
                  step: "3",
                  role: "Student",
                  email: "shreya.patel50@student.gcetbhopal.ac.in",
                  points: [
                    "Attendance and the periods faculty just submitted",
                    "Semester results and grade sheets",
                    "Pay pending fees and download receipts",
                    "Time table, notices and full profile",
                  ],
                },
              ].map((card) => (
                <li key={card.step} className="rounded-md border border-line bg-surface p-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
                      {card.step}
                    </span>
                    <p className="text-sm font-semibold text-ink">{card.role}</p>
                  </div>
                  <p className="mt-2 font-mono text-[11px] break-all text-navy">{card.email}</p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-6 text-muted">
                    {card.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Modules */}
        <section id="modules" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="mb-4 border-b border-line pb-3">
            <h2 className="page-title text-2xl font-bold text-navy">ERP Modules</h2>
            <p className="mt-1 text-sm text-muted">
              Every academic and administrative process of the college, digitised end to end.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DEPARTMENT_SUMMARY_MODULES.map((module) => (
              <article key={module.title} className="rounded-md border border-line bg-surface p-4">
                <h3 className="text-sm font-semibold text-ink">{module.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted">{module.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Departments */}
        <section id="departments" className="border-t border-line bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
            <div className="mb-4 border-b border-line pb-3">
              <h2 className="page-title text-2xl font-bold text-navy">Departments & Intake</h2>
              <p className="mt-1 text-sm text-muted">
                Each branch runs four years with two sections per year — managed centrally.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-line bg-page text-xs tracking-wide text-navy uppercase">
                    <th className="px-3 py-2.5 text-left font-semibold">Department</th>
                    <th className="px-3 py-2.5 text-left font-semibold">Code</th>
                    <th className="px-3 py-2.5 text-left font-semibold">Head of Department</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Sanctioned Intake</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Established</th>
                  </tr>
                </thead>
                <tbody>
                  {DEPARTMENTS.map((dept) => (
                    <tr key={dept.id} className="border-b border-line/70 last:border-0">
                      <td className="px-3 py-2.5 font-medium text-ink">{dept.name}</td>
                      <td className="px-3 py-2.5 font-mono text-xs text-muted">{dept.code}</td>
                      <td className="px-3 py-2.5 text-ink">{dept.hod}</td>
                      <td className="px-3 py-2.5 text-right text-ink">{dept.intake}</td>
                      <td className="px-3 py-2.5 text-right text-muted">{dept.established}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Notices + fee snapshot */}
        <section id="notices" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="mb-3 flex items-end justify-between border-b border-line pb-3">
                <h2 className="page-title text-2xl font-bold text-navy">Latest Notices</h2>
                <Link href="/login" className="text-xs font-semibold text-navy hover:underline">
                  View all →
                </Link>
              </div>
              <ul className="space-y-3">
                {latestNotices.map((notice) => (
                  <li key={notice.id} className="rounded-md border border-line bg-surface p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded border border-line bg-page px-1.5 py-0.5 text-[11px] font-semibold text-navy">
                        {notice.category}
                      </span>
                      <span className="text-xs text-muted">{prettyDate(notice.date)}</span>
                      {notice.pinned ? (
                        <span className="rounded bg-saffron/10 px-1.5 py-0.5 text-[11px] font-semibold text-saffron">
                          Pinned
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm font-semibold text-ink">{notice.title}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-muted">{notice.body}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="rounded-md border border-line bg-surface">
                <div className="border-b border-line bg-page px-4 py-2.5">
                  <h2 className="text-xs font-semibold tracking-wide text-navy uppercase">
                    Fee collection — live snapshot
                  </h2>
                </div>
                <div className="space-y-3 px-4 py-4 text-sm">
                  <div className="flex items-baseline justify-between">
                    <span className="text-muted">Total billed</span>
                    <span className="font-semibold text-ink">{compactInr(stats.billed)}</span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-muted">Collected</span>
                    <span className="font-semibold text-emerald-700">{compactInr(stats.collected)}</span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-muted">Outstanding</span>
                    <span className="font-semibold text-rose-700">{compactInr(stats.pending)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-line">
                    <div className="h-full bg-navy" style={{ width: `${stats.collectionRate}%` }} />
                  </div>
                  <p className="text-xs text-muted">
                    {stats.collectionRate}% of the semester demand collected from{" "}
                    {number(stats.totalStudents)} students.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-navy-dark text-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-sm sm:px-6 md:grid-cols-3">
          <div>
            <p className="font-serif text-base font-semibold">{INSTITUTION.name}</p>
            <p className="mt-1 text-xs leading-5 text-white/70">{INSTITUTION.address}</p>
            <p className="mt-1 text-xs text-white/70">
              Phone: {INSTITUTION.phone} · {INSTITUTION.email}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide text-white/60 uppercase">Quick links</p>
            <ul className="mt-2 space-y-1 text-xs text-white/80">
              <li><Link href="/login" className="hover:underline">Student / Faculty login</Link></li>
              <li><a href="#modules" className="hover:underline">ERP modules</a></li>
              <li><a href="#departments" className="hover:underline">Departments</a></li>
              <li><a href="#notices" className="hover:underline">Notices</a></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide text-white/60 uppercase">Disclaimer</p>
            <p className="mt-2 text-xs leading-5 text-white/70">
              This is a demonstration ERP built for presentation purposes. All names, records
              and figures are sample data and do not represent any real institution or
              government body.
            </p>
          </div>
        </div>
        <div className="border-t border-white/10 px-4 py-3 text-center text-[11px] text-white/60">
          © 2026 College ERP Demo · Built with Next.js
        </div>
      </footer>
    </div>
  );
}
