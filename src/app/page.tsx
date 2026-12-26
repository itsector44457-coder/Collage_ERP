import Image from "next/image";
import Link from "next/link";
import { BrandMark } from "@/components/brand";
import { NoticeFeed } from "@/components/records/notices-manager";
import { DEMO_ACCOUNTS, ROLE_LABEL } from "@/lib/auth";
import { DEPARTMENTS, INSTITUTION, NOTICES, SUBJECTS } from "@/lib/data";
import { number } from "@/lib/format";

const PROGRAMME_THEME: Record<string, string> = {
  gd: "from-violet-600 to-fuchsia-500",
  av: "from-fuchsia-600 to-rose-500",
  ux: "from-sky-600 to-cyan-500",
  mp: "from-amber-500 to-orange-500",
};

const PROGRAMME_COPY: Record<string, string> = {
  gd: "Typography, branding, packaging and print. Learn to build visual systems that sell ideas.",
  av: "Storyboarding, 3D, motion and VFX. Build characters and worlds for film, games and ads.",
  ux: "Research, wireframes, design systems and prototypes. Design products people actually enjoy.",
  mp: "Cameras, sound, editing and colour. Tell stories for screen, social and broadcast.",
};

const FEATURES = [
  {
    title: "Studio-based learning",
    detail: "Every semester is built around a live studio brief, not just theory lectures — like a real design practice.",
  },
  {
    title: "Industry mentors",
    detail: "Working designers and studio leads review your work in weekly critique sessions and end-semester juries.",
  },
  {
    title: "Portfolio-first",
    detail: "You graduate with 6+ finished projects, a printed portfolio and a personal website.",
  },
  {
    title: "Creative software campus",
    detail: "Adobe Creative Cloud, Blender, Figma and Premiere Pro licences are issued to every enrolled student.",
  },
  {
    title: "Internship network",
    detail: "Partner studios across Mumbai, Bengaluru and Delhi take our students for winter and summer internships.",
  },
  {
    title: "Exhibition every year",
    detail: "Canvas — the annual student show — puts your work in front of recruiters, alumni and the press.",
  },
];

const FACILITIES = [
  "Design studios with drafting tables",
  "Mac & Windows creative labs",
  "Animation + VFX suite",
  "Sound recording studio",
  "Video edit suites & green screen",
  "Exhibition gallery",
  "Central design library",
  "Auditorium & screening room",
];

const WORK = [
  {
    src: "/images/work-1.webp",
    alt: "Abstract geometric poster artwork",
    title: "Geometric poster series",
    meta: "Graphic Design · Year 3",
    width: 832,
    height: 1248,
  },
  {
    src: "/images/work-2.webp",
    alt: "3D render of glossy abstract ribbons",
    title: "Motion ident for a music app",
    meta: "Animation & VFX · Year 4",
    width: 1000,
    height: 1000,
  },
  {
    src: "/images/work-3.webp",
    alt: "UI design concept with floating phone frames",
    title: "Booking app design system",
    meta: "UI/UX Design · Year 3",
    width: 1000,
    height: 667,
  },
];

export default function HomePage() {
  const totalSubjects = SUBJECTS.length;
  const studentCount = 1200;
  const graduatePlacement = 94;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* ---------------------------------------------------------------- */}
      {/* Header                                                           */}
      {/* ---------------------------------------------------------------- */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <BrandMark className="h-10 w-10 text-sm" />
            <span className="leading-tight">
              <span className="block text-sm font-extrabold tracking-tight text-zinc-900">
                ES Graphics Institute
              </span>
              <span className="block text-[11px] text-zinc-500">
                {INSTITUTION.tagline}
              </span>
            </span>
          </Link>

          <nav aria-label="Primary" className="ml-auto hidden items-center gap-1 text-sm md:flex">
            {[
              ["Programmes", "#programmes"],
              ["Student work", "#work"],
              ["Campus", "#campus"],
              ["Notices", "#notices"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="rounded-full px-3 py-1.5 text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
              >
                {label}
              </a>
            ))}
          </nav>

          <Link
            href="/login"
            className="ml-auto rounded-full bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-700 md:ml-2"
          >
            Portal Login
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* -------------------------------------------------------------- */}
        {/* Hero                                                           */}
        {/* -------------------------------------------------------------- */}
        <section className="relative overflow-hidden bg-gradient-to-br from-violet-50 via-white to-amber-50">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-fuchsia-300/30 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute top-40 -left-20 h-72 w-72 rounded-full bg-violet-300/30 blur-3xl"
          />

          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-16">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-3 py-1 text-[11px] font-semibold tracking-wide text-violet-700 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Admissions open · {INSTITUTION.academicYear}
              </p>

              <h1 className="mt-4 text-4xl leading-[1.05] font-black tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl">
                Where imagination
                <span className="block bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-500 bg-clip-text text-transparent">
                  becomes a career.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-base leading-7 text-zinc-600">
                {INSTITUTION.name} is a design, animation and digital media campus in{" "}
                {INSTITUTION.city}. Four programmes, studio-based learning and an industry
                faculty — everything is managed through one college ERP.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                <Link
                  href="/login"
                  className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/20 transition hover:opacity-95"
                >
                  Open demo portal
                </Link>
                <a
                  href="#programmes"
                  className="rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50"
                >
                  Explore programmes
                </a>
              </div>

              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-zinc-600">
                {[
                  "Studio-based curriculum",
                  "Adobe creative campus",
                  `${graduatePlacement}% placement`,
                  "18 years of design education",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden>
                      <path
                        d="M4 10.5l4 4 8-9"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-emerald-600"
                      />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative">
              <div className="overflow-hidden rounded-3xl border border-white/60 shadow-2xl shadow-violet-900/20">
                <Image
                  src="/images/hero-studio.webp"
                  alt="Students working in the ES Graphics Institute design studio"
                  width={1280}
                  height={720}
                  priority
                  className="h-auto w-full"
                />
              </div>

              <div className="absolute -top-4 -left-3 hidden rounded-2xl border border-zinc-200 bg-white/95 px-3.5 py-2 shadow-lg sm:block">
                <p className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase">
                  Programmes
                </p>
                <p className="text-lg font-black text-zinc-900">4 design degrees</p>
              </div>

              <div className="absolute -right-3 -bottom-5 hidden rounded-2xl border border-zinc-200 bg-white/95 px-3.5 py-2 shadow-lg sm:block">
                <p className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase">
                  Campus
                </p>
                <p className="text-lg font-black text-zinc-900">{number(studentCount)}+ students</p>
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* Stats band                                                     */}
        {/* -------------------------------------------------------------- */}
        <section className="bg-zinc-900 text-white">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4">
            {[
              { value: `${number(studentCount)}+`, label: "Students on campus" },
              { value: `${DEPARTMENTS.length}`, label: "Design programmes" },
              { value: `${number(totalSubjects)}`, label: "Subjects offered" },
              { value: `${graduatePlacement}%`, label: "Placement record" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="bg-gradient-to-r from-violet-300 to-amber-300 bg-clip-text text-3xl font-black text-transparent">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs tracking-wide text-zinc-400 uppercase">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* Programmes                                                     */}
        {/* -------------------------------------------------------------- */}
        <section id="programmes" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-violet-600 uppercase">
              Programmes
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-zinc-900 sm:text-4xl">
              Four ways to build a creative career
            </h2>
            <p className="mt-3 text-base leading-7 text-zinc-600">
              Each programme is four years, two sections per year, with a studio brief every
              semester and a final portfolio jury.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DEPARTMENTS.map((dept) => (
              <article
                key={dept.id}
                className="group flex flex-col rounded-2xl border border-zinc-200 bg-white p-5 transition hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-900/5"
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${PROGRAMME_THEME[dept.id] ?? "from-zinc-600 to-zinc-400"} text-sm font-black text-white`}
                >
                  {dept.code}
                </span>
                <h3 className="mt-4 text-base font-bold text-zinc-900">{dept.shortName}</h3>
                <p className="mt-1 flex-1 text-sm leading-6 text-zinc-600">
                  {PROGRAMME_COPY[dept.id]}
                </p>
                <ul className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                  {SUBJECTS.filter((s) => s.deptId === dept.id && s.year === 1)
                    .slice(0, 2)
                    .map((subject) => (
                      <li
                        key={subject.id}
                        className="rounded-full bg-zinc-100 px-2 py-0.5 text-zinc-600"
                      >
                        {subject.name}
                      </li>
                    ))}
                </ul>
                <p className="mt-4 border-t border-zinc-100 pt-3 text-xs font-medium text-zinc-500">
                  4 years · {dept.intake} seats · {dept.hod}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* Why ES Graphics                                                */}
        {/* -------------------------------------------------------------- */}
        <section className="border-y border-zinc-200 bg-zinc-50">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-xl">
                <p className="text-xs font-bold tracking-[0.2em] text-fuchsia-600 uppercase">
                  Why ES Graphics
                </p>
                <h2 className="mt-2 text-3xl font-black tracking-tight text-zinc-900">
                  Built like a design studio, not a classroom
                </h2>
              </div>
              <Link
                href="/login"
                className="text-sm font-semibold text-violet-700 hover:underline"
              >
                See it inside the portal →
              </Link>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature, index) => (
                <article
                  key={feature.title}
                  className="rounded-2xl border border-zinc-200 bg-white p-5"
                >
                  <span className="font-mono text-xs font-bold text-violet-500">
                    0{index + 1}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-zinc-900">{feature.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-zinc-600">{feature.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* Student work                                                   */}
        {/* -------------------------------------------------------------- */}
        <section id="work" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-amber-600 uppercase">
              Student work
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-zinc-900">
              Made in our studios
            </h2>
            <p className="mt-3 text-base leading-7 text-zinc-600">
              Posters, motion idents and product interfaces — a small selection from last
              semester&apos;s juries.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {WORK.map((work) => (
              <figure
                key={work.src}
                className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100"
              >
                <Image
                  src={work.src}
                  alt={work.alt}
                  width={work.width}
                  height={work.height}
                  sizes="(min-width: 640px) 33vw, 100vw"
                  className="h-64 w-full object-cover transition duration-500 group-hover:scale-[1.03] sm:h-80"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-zinc-900/85 via-zinc-900/30 to-transparent px-4 pt-10 pb-3 text-white">
                  <p className="text-sm font-semibold">{work.title}</p>
                  <p className="text-[11px] text-white/75">{work.meta}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* Campus                                                         */}
        {/* -------------------------------------------------------------- */}
        <section id="campus" className="border-y border-zinc-200 bg-gradient-to-br from-violet-900 via-violet-800 to-fuchsia-900 text-white">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-amber-300 uppercase">
                Campus
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight">
                A campus that feels like a studio
              </h2>
              <p className="mt-3 text-sm leading-7 text-white/75">
                {INSTITUTION.address}. The campus sits in the middle of {INSTITUTION.city}, ten
                minutes from the railway station, with studios, labs and the exhibition gallery
                open until 8 PM during project weeks.
              </p>
              <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-[11px] tracking-wide text-white/60 uppercase">Affiliation</dt>
                  <dd className="mt-0.5 font-medium">{INSTITUTION.affiliation}</dd>
                </div>
                <div>
                  <dt className="text-[11px] tracking-wide text-white/60 uppercase">Academic year</dt>
                  <dd className="mt-0.5 font-medium">
                    {INSTITUTION.academicYear} · {INSTITUTION.term}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] tracking-wide text-white/60 uppercase">Phone</dt>
                  <dd className="mt-0.5 font-medium">{INSTITUTION.phone}</dd>
                </div>
                <div>
                  <dt className="text-[11px] tracking-wide text-white/60 uppercase">Email</dt>
                  <dd className="mt-0.5 font-medium break-all">{INSTITUTION.email}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur">
              <h3 className="text-sm font-semibold tracking-wide text-white/80 uppercase">
                Facilities
              </h3>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {FACILITIES.map((facility) => (
                  <li key={facility} className="flex items-start gap-2 text-sm text-white/85">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" />
                    {facility}
                  </li>
                ))}
              </ul>
              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-center">
                {[
                  ["12", "Studios"],
                  ["18", "Faculty"],
                  ["6", "Labs"],
                ].map(([value, label]) => (
                  <div key={label}>
                    <p className="text-xl font-black text-amber-300">{value}</p>
                    <p className="text-[11px] text-white/60 uppercase">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* Notices + demo access                                          */}
        {/* -------------------------------------------------------------- */}
        <section id="notices" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <div className="flex items-end justify-between border-b border-zinc-200 pb-3">
                <h2 className="text-2xl font-black tracking-tight text-zinc-900">
                  Latest notices
                </h2>
                <Link href="/login" className="text-xs font-semibold text-violet-700 hover:underline">
                  View all →
                </Link>
              </div>
              <div className="mt-3 rounded-2xl border border-zinc-200 bg-white p-5">
                <NoticeFeed base={NOTICES} limit={4} compact />
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
                <h2 className="text-xs font-bold tracking-[0.15em] text-zinc-500 uppercase">
                  Demo access
                </h2>
                <p className="mt-2 text-sm text-zinc-600">
                  Password for every account:{" "}
                  <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs text-zinc-900 ring-1 ring-zinc-200">
                    demo123
                  </code>
                </p>
                <ul className="mt-4 space-y-3">
                  {DEMO_ACCOUNTS.map((account) => (
                    <li key={account.role} className="rounded-xl border border-zinc-200 bg-white p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-zinc-900">
                          {ROLE_LABEL[account.role]}
                        </p>
                        <Link
                          href="/login"
                          className="rounded-full bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-zinc-700"
                        >
                          Login
                        </Link>
                      </div>
                      <p className="mt-1 font-mono text-[11px] break-all text-violet-700">
                        {account.email}
                      </p>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[11px] leading-5 text-zinc-500">
                  The Principal account can add and edit students, faculty and notices — try it
                  during the demo.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* CTA                                                            */}
        {/* -------------------------------------------------------------- */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 px-6 py-10 text-white sm:px-10">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-16 -right-10 h-56 w-56 rounded-full bg-white/20 blur-2xl"
            />
            <div className="relative flex flex-wrap items-center justify-between gap-6">
              <div>
                <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
                  Come see the studios for yourself
                </h2>
                <p className="mt-2 max-w-xl text-sm text-white/85">
                  Open house every Saturday, 11 AM. Or open the demo portal right now and walk
                  through the Principal, faculty and student logins.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/login"
                  className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-violet-700 hover:bg-white/90"
                >
                  Open portal
                </Link>
                <a
                  href={`mailto:${INSTITUTION.email}`}
                  className="rounded-full border border-white/60 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                >
                  Book a visit
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ---------------------------------------------------------------- */}
      {/* Footer                                                           */}
      {/* ---------------------------------------------------------------- */}
      <footer className="border-t border-zinc-200 bg-zinc-950 text-zinc-300">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <BrandMark className="h-9 w-9 text-xs" />
              <p className="text-sm font-bold text-white">{INSTITUTION.name}</p>
            </div>
            <p className="mt-3 max-w-sm text-xs leading-6 text-zinc-400">
              {INSTITUTION.address}
              <br />
              {INSTITUTION.phone} · {INSTITUTION.email}
            </p>
          </div>

          <div>
            <p className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase">
              Campus
            </p>
            <ul className="mt-2 space-y-1 text-xs text-zinc-400">
              <li><a href="#programmes" className="hover:text-white">Programmes</a></li>
              <li><a href="#work" className="hover:text-white">Student work</a></li>
              <li><a href="#campus" className="hover:text-white">Facilities</a></li>
              <li><a href="#notices" className="hover:text-white">Notices</a></li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase">
              Portal
            </p>
            <ul className="mt-2 space-y-1 text-xs text-zinc-400">
              <li><Link href="/login" className="hover:text-white">Student login</Link></li>
              <li><Link href="/login" className="hover:text-white">Faculty login</Link></li>
              <li><Link href="/login" className="hover:text-white">Principal login</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 px-4 py-4 text-center text-[11px] text-zinc-500">
          © 2026 {INSTITUTION.name} · Demo college ERP · Sample data only, not a real institution
        </div>
      </footer>
    </div>
  );
}
