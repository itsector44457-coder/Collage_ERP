import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { NoticeFeed } from "@/components/records/notices-manager";
import { cn } from "@/components/ui";
import { DEMO_ACCOUNTS, ROLE_LABEL } from "@/lib/auth";
import { CLASSES, DEPARTMENTS, FACULTY, INSTITUTION, NOTICES, STUDENTS, SUBJECTS } from "@/lib/data";
import { number } from "@/lib/format";

const PROGRAMME_COPY: Record<string, string> = {
  gd: "Typography, branding, packaging and print production. Build visual systems that carry an idea across every medium.",
  av: "Storyboarding, 3D, motion graphics and VFX. Create characters, idents and worlds for film, games and advertising.",
  ux: "Research, wireframes, design systems and prototypes. Shape digital products that people actually enjoy using.",
  mp: "Cameras, sound, editing and colour grading. Tell stories for screen, social media and broadcast.",
};

const PROGRAMME_ACCENT: Record<string, string> = {
  gd: "bg-violet-100 text-violet-800 border-violet-200",
  av: "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200",
  ux: "bg-sky-100 text-sky-800 border-sky-200",
  mp: "bg-amber-100 text-amber-800 border-amber-200",
};

const PROGRAMME_SEATS: Record<string, number> = { gd: 120, av: 60, ux: 60, mp: 60 };

const WHY_US = [
  "Studio-based semesters built around live briefs, not only theory lectures",
  "Weekly critique with practising designers, animators and art directors",
  "Adobe Creative Cloud, Blender and Figma licences for every student",
  "Portfolio review, internship placement and an annual degree show",
];

const FACILITIES = [
  { title: "Design studios", detail: "Drafting tables, pin-up walls and daylight drafting bays for each section." },
  { title: "Creative labs", detail: "Mac and Windows workstations with Adobe CC, Figma, Blender and Maya." },
  { title: "Animation & VFX suite", detail: "Render farm, motion capture space and compositing bays." },
  { title: "Sound studio", detail: "Acoustically treated recording booth with mixing desk and foley kit." },
  { title: "Edit suites", detail: "Colour-graded editing rooms with green screen and broadcast monitoring." },
  { title: "Exhibition gallery", detail: "Permanent student gallery plus the annual Canvas degree show." },
  { title: "Design library", detail: "Over 6,000 titles on typography, film, theory and visual culture." },
  { title: "Auditorium", detail: "220-seat screening room for guest lectures, juries and film festivals." },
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

const NAV_LINKS = [
  { href: "#about", label: "About" },
  { href: "#programmes", label: "Programmes" },
  { href: "#facilities", label: "Facilities" },
  { href: "#work", label: "Student work" },
  { href: "#notices", label: "Notices" },
  { href: "#contact", label: "Contact" },
];

const WALKTHROUGH = [
  {
    role: "Principal",
    title: "Institute-wide dashboard",
    detail:
      "Fee demand vs collection, attendance trends, low-attendance cases and every programme in one view — with marksheets, receipts and the full Excel export.",
  },
  {
    role: "Faculty",
    title: "Attendance and marks entry",
    detail:
      "Mark a period in seconds, enter internal marks with automatic grades, and download a personal time-table PDF.",
  },
  {
    role: "Student",
    title: "Results, fees and documents",
    detail:
      "Semester results, fee payment with instant receipt, hall ticket, ID card and bonafide certificate — all downloadable.",
  },
];

function Seal({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-navy bg-white text-navy",
        className,
      )}
    >
      <span className="absolute inset-[3px] rounded-full border border-navy/35" />
      <span className="flex flex-col items-center leading-none">
        <span className="text-[13px] font-black tracking-tight">ESG</span>
        <span className="mt-1 text-[4.5px] font-semibold uppercase tracking-[0.16em]">Bhopal</span>
      </span>
    </span>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  light = false,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  light?: boolean;
  align?: "left" | "center";
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      <p
        className={cn(
          "text-[11px] font-semibold uppercase tracking-[0.18em]",
          light ? "text-amber-300" : "text-navy-light",
        )}
      >
        {eyebrow}
      </p>
      <h2
        className={cn(
          "mt-2 font-serif text-3xl leading-tight sm:text-4xl",
          light ? "text-white" : "text-navy",
        )}
      >
        {title}
      </h2>
      {description ? (
        <p className={cn("mt-3 text-sm leading-6 sm:text-[15px]", light ? "text-white/75" : "text-muted")}>
          {description}
        </p>
      ) : null}
    </div>
  );
}

export const metadata: Metadata = {
  title: "ES Graphics Institute, Bhopal · Design, Animation & Digital Media",
  description:
    "ES Graphics Institute, Bhopal — a design institute offering graphic design, animation and VFX, UI/UX and multimedia production, with a role-based ERP for students, faculty and the principal.",
};

export default function HomePage() {
  const students = STUDENTS.length;
  const faculty = FACULTY.length;
  const sections = CLASSES.length;
  const programmes = DEPARTMENTS.length;
  const subjects = SUBJECTS.length;

  const stats = [
    { label: "Students", value: students },
    { label: "Faculty", value: faculty },
    { label: "Programmes", value: programmes },
    { label: "Sections", value: sections },
  ];

  return (
    <div className="bg-white">
      <div className="brand-strip h-1 w-full" aria-hidden />

      {/* utility strip */}
      <div className="bg-navy-dark text-white/75">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-1.5 text-[11px] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="truncate">
            {INSTITUTION.address} · <span className="text-white/60">{INSTITUTION.affiliation}</span>
          </p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{INSTITUTION.phone}</span>
            <span className="hidden text-white/40 sm:inline">|</span>
            <span>{INSTITUTION.email}</span>
            <Link href="/login" className="font-semibold text-amber-300 hover:text-amber-200">
              ERP portal login →
            </Link>
          </p>
        </div>
      </div>

      {/* header */}
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <Seal />
            <span className="min-w-0">
              <span className="block truncate font-serif text-lg font-semibold leading-tight text-navy sm:text-xl">
                {INSTITUTION.name}
              </span>
              <span className="block truncate text-[10.5px] uppercase tracking-[0.14em] text-muted sm:text-[11px]">
                {INSTITUTION.tagline}
              </span>
            </span>
          </Link>

          <nav className="ml-auto hidden items-center gap-5 text-[13px] font-medium text-ink/75 lg:flex">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="hover:text-navy">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-3">
            <Link
              href="/login"
              className="rounded bg-navy px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-dark sm:text-sm"
            >
              <span className="hidden sm:inline">Portal login</span>
              <span className="sm:hidden">Login</span>
            </Link>
            <details className="relative lg:hidden">
              <summary className="cursor-pointer list-none rounded border border-line px-2.5 py-2 text-xs font-semibold text-navy [&::-webkit-details-marker]:hidden">
                Menu
              </summary>
              <div className="absolute right-0 z-50 mt-2 w-52 rounded-lg border border-line bg-white p-1.5 shadow-lg">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="block rounded px-3 py-2 text-sm text-ink hover:bg-page"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </details>
          </div>
        </div>
      </header>

      {/* hero */}
      <section className="border-b border-line bg-page">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-start lg:py-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded border border-amber-300/70 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-800">
              Academic year {INSTITUTION.academicYear} · {INSTITUTION.term}
            </p>
            <h1 className="mt-5 font-serif text-4xl leading-[1.1] text-navy sm:text-5xl">
              One campus for the next generation of designers.
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-7 text-muted">
              {INSTITUTION.name} is a design institute in Bhopal offering graphic design, animation
              and VFX, UI/UX and multimedia production. Admissions, attendance, time tables, fees,
              examinations and results are managed online from a single role-based ERP.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="rounded bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-dark"
              >
                Open demo portal
              </Link>
              <a
                href="#programmes"
                className="rounded border border-navy/25 bg-white px-5 py-2.5 text-sm font-semibold text-navy hover:bg-page"
              >
                Explore programmes
              </a>
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded border border-line bg-white px-4 py-3">
                  <dt className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                    {stat.label}
                  </dt>
                  <dd className="mt-1 font-serif text-2xl leading-none text-navy">
                    {number(stat.value)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* demo sign-in card */}
          <div className="rounded-lg border border-line bg-white shadow-sm">
            <div className="border-b border-line bg-page px-4 py-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                Demo sign-in
              </p>
            </div>
            <ul className="divide-y divide-line">
              {(["admin", "staff", "student"] as const).map((role) => {
                const account = DEMO_ACCOUNTS.find((item) => item.role === role);
                return (
                  <li key={role} className="px-4 py-3">
                    <p className="text-sm font-semibold text-ink">{ROLE_LABEL[role]}</p>
                    <p className="mt-0.5 text-[11.5px] text-muted">
                      {role === "admin" && "Institute-wide dashboard, staff, fees, exams, exports"}
                      {role === "staff" && "Attendance, marks entry, class time table"}
                      {role === "student" && "Results, attendance, fee payment, notices"}
                    </p>
                    {account ? (
                      <p className="mt-1 truncate font-mono text-[11px] text-navy">{account.email}</p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-line px-4 py-3">
              <p className="text-[11.5px] text-muted">
                Password for all demo accounts:{" "}
                <span className="font-mono text-[11.5px] font-semibold text-ink">demo123</span>
              </p>
              <Link
                href="/login"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-navy hover:text-navy-dark"
              >
                Go to login →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* walkthrough */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-14">
        <SectionHeading
          eyebrow="For the review meeting"
          title="Presenting to the Principal — 3-minute walkthrough"
          description="Sign in with the demo accounts (password demo123) and follow this order. Every screen is live and editable."
        />
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {WALKTHROUGH.map((step, index) => (
            <div key={step.role} className="rounded-lg border border-line bg-white p-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-navy text-sm font-bold text-white">
                {index + 1}
              </span>
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-light">
                {step.role}
              </p>
              <h3 className="mt-1 font-serif text-lg text-navy">{step.title}</h3>
              <p className="mt-2 text-[13px] leading-6 text-muted">{step.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* about */}
      <section id="about" className="scroll-mt-24 border-y border-line bg-page">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading
              eyebrow="About the institute"
              title="Design education built around the studio"
              description={`Established in 2009, ${INSTITUTION.name} runs a four-year design programme shaped by professional practice. Studios, labs and critique rooms are timetabled like a working design office, and every semester ends with a jury.`}
            />
            <ul className="mt-6 space-y-3">
              {WHY_US.map((point) => (
                <li key={point} className="flex gap-3 text-[13.5px] leading-6 text-ink/80">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy/10 text-navy">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm">
              <p>
                <span className="block font-serif text-xl text-navy">2009</span>
                <span className="text-[11px] uppercase tracking-[0.12em] text-muted">Established</span>
              </p>
              <p>
                <span className="block font-serif text-xl text-navy">{number(students)}</span>
                <span className="text-[11px] uppercase tracking-[0.12em] text-muted">Students on roll</span>
              </p>
              <p>
                <span className="block font-serif text-xl text-navy">{number(subjects)}</span>
                <span className="text-[11px] uppercase tracking-[0.12em] text-muted">Subjects taught</span>
              </p>
              <p>
                <span className="block font-serif text-xl text-navy">4 yrs</span>
                <span className="text-[11px] uppercase tracking-[0.12em] text-muted">Per programme</span>
              </p>
            </div>
          </div>
          <figure className="overflow-hidden rounded-lg border border-line bg-white shadow-sm">
            <Image
              src="/images/hero-studio.webp"
              alt="Students working at drafting tables in the design studio"
              width={1280}
              height={720}
              priority
              className="h-auto w-full object-cover"
            />
            <figcaption className="border-t border-line px-4 py-3 text-xs text-muted">
              Design studio · {CLASSES[0]?.room ?? "GD-STU-301"} · daylight drafting bays for every section
            </figcaption>
          </figure>
        </div>
      </section>

      {/* programmes */}
      <section id="programmes" className="scroll-mt-24 mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="Programmes"
          title="Four programmes. One design campus."
          description="Each programme runs for four years across eight semesters, with a common foundation year in drawing, colour, typography and design history."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {DEPARTMENTS.map((dept) => {
            const deptSubjects = SUBJECTS.filter((subject) => subject.deptId === dept.id).length;
            return (
              <article key={dept.id} className="flex flex-col rounded-lg border border-line bg-white p-5">
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={cn(
                      "rounded border px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.12em]",
                      PROGRAMME_ACCENT[dept.id] ?? "bg-page text-navy border-line",
                    )}
                  >
                    {dept.code}
                  </span>
                  <span className="text-[11px] text-muted">Since {dept.established}</span>
                </div>
                <h3 className="mt-3 font-serif text-xl text-navy">{dept.name}</h3>
                <p className="mt-2 flex-1 text-[13px] leading-6 text-muted">
                  {PROGRAMME_COPY[dept.id] ?? ""}
                </p>
                <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-3 text-center">
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.1em] text-muted">Duration</dt>
                    <dd className="text-[12.5px] font-semibold text-ink">4 years</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.1em] text-muted">Seats</dt>
                    <dd className="text-[12.5px] font-semibold text-ink">
                      {number(PROGRAMME_SEATS[dept.id] ?? dept.intake)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.1em] text-muted">Subjects</dt>
                    <dd className="text-[12.5px] font-semibold text-ink">{deptSubjects}</dd>
                  </div>
                </dl>
                <p className="mt-3 text-[11.5px] text-muted">Head of programme · {dept.hod}</p>
              </article>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col gap-3 rounded-lg border border-amber-300/70 bg-amber-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-serif text-lg text-amber-900">Admissions open for Autumn 2027</p>
            <p className="text-[12.5px] text-amber-800">
              Entrance portfolio review · {INSTITUTION.phone} · {INSTITUTION.email}
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex w-fit items-center rounded bg-navy px-4 py-2 text-xs font-semibold text-white hover:bg-navy-dark"
          >
            Admission query via ERP portal
          </Link>
        </div>
      </section>

      {/* facilities */}
      <section id="facilities" className="scroll-mt-24 border-y border-line bg-page">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <SectionHeading
            eyebrow="Campus & facilities"
            title="Studios, labs and rooms timetabled for practice"
            description="Every section has an allotted studio, and laboratory time is protected in the weekly time table."
          />
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {FACILITIES.map((facility) => (
              <div key={facility.title} className="rounded-lg border border-line bg-white p-4">
                <h3 className="text-[13px] font-semibold text-navy">{facility.title}</h3>
                <p className="mt-1.5 text-[12px] leading-5 text-muted">{facility.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* student work */}
      <section id="work" className="scroll-mt-24 mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="Student work"
          title="Work from the studios"
          description="Selected outcomes from third and fourth year studio briefs, shown at the annual Canvas degree show."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {WORK.map((work) => (
            <figure key={work.src} className="overflow-hidden rounded-lg border border-line bg-white">
              <Image
                src={work.src}
                alt={work.alt}
                width={work.width}
                height={work.height}
                className="aspect-[4/3] w-full object-cover"
              />
              <figcaption className="px-4 py-3">
                <p className="text-[13px] font-semibold text-ink">{work.title}</p>
                <p className="mt-0.5 text-[11px] text-muted">{work.meta}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* placements */}
      <section className="bg-navy text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-300">
              Placements &amp; internships
            </p>
            <h2 className="mt-2 font-serif text-3xl leading-tight">
              Studio practice that leads to work
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">
              Final-year students take a six-week industry internship and present their portfolio to
              visiting studios during the Canvas degree show. Placement cell support continues for a
              year after graduation.
            </p>
            <p className="mt-4 text-[12.5px] text-white/60">
              Roles offered: graphic designer · motion designer · UI designer · video editor · art
              director · packaging designer
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              { label: "Placement rate", value: "94%" },
              { label: "Studio partners", value: "40+" },
              { label: "Average package", value: "₹4.2 L" },
            ].map((item) => (
              <div key={item.label} className="rounded border border-white/15 bg-white/5 px-4 py-3">
                <dt className="text-[10px] uppercase tracking-[0.14em] text-white/55">{item.label}</dt>
                <dd className="mt-1 font-serif text-2xl leading-none text-white">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* notices */}
      <section id="notices" className="scroll-mt-24 border-y border-line bg-page">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <SectionHeading
              eyebrow="Notice board"
              title="Latest circulars"
              description="Notices published by the institute office appear here and on the student portal. Open a role to read the full circular."
            />
            <div className="mt-6 rounded-lg border border-line bg-white p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                Office hours
              </p>
              <p className="mt-1 text-[13px] leading-6 text-ink/80">
                Monday to Saturday · 09:30 to 17:00
                <br />
                Academic office, ground floor · {INSTITUTION.phone}
              </p>
            </div>
          </div>
          <div className="rounded-lg border border-line bg-white p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-serif text-lg text-navy">Published notices</h3>
              <Link href="/login" className="text-xs font-semibold text-navy hover:text-navy-dark">
                View all →
              </Link>
            </div>
            <NoticeFeed base={NOTICES} limit={4} compact />
          </div>
        </div>
      </section>

      {/* contact */}
      <section id="contact" className="scroll-mt-24 mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading eyebrow="Contact" title="Visit the campus" />
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          <div className="rounded-lg border border-line bg-white p-5">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Address</h3>
            <p className="mt-2 text-[13.5px] leading-6 text-ink/80">{INSTITUTION.address}</p>
            <p className="mt-2 text-[12px] text-muted">{INSTITUTION.affiliation}</p>
          </div>
          <div className="rounded-lg border border-line bg-white p-5">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              Admissions office
            </h3>
            <p className="mt-2 text-[13.5px] leading-6 text-ink/80">
              {INSTITUTION.phone}
              <br />
              {INSTITUTION.email}
            </p>
            <p className="mt-2 text-[12px] text-muted">Principal · {INSTITUTION.principal}</p>
          </div>
          <div className="overflow-hidden rounded-lg border border-line bg-navy p-5 text-white">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">
              How to reach
            </h3>
            <p className="mt-2 text-[13px] leading-6 text-white/80">
              Zone-II, Maharana Pratap Nagar — 10 minutes from Habibganj railway station and 25
              minutes from Bhopal airport.
            </p>
            <Link
              href="/login"
              className="mt-4 inline-flex rounded bg-white px-3 py-1.5 text-[11.5px] font-semibold text-navy hover:bg-page"
            >
              Sign in to the portal
            </Link>
          </div>
        </div>
      </section>

      {/* footer */}
      <footer className="bg-navy-dark text-white/70">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <Seal className="h-11 w-11 border-white/70 bg-white/95 text-navy" />
              <p className="font-serif text-base leading-tight text-white">{INSTITUTION.name}</p>
            </div>
            <p className="mt-3 text-[12px] leading-6">
              {INSTITUTION.address}
              <br />
              {INSTITUTION.phone}
              <br />
              {INSTITUTION.email}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">
              Programmes
            </p>
            <ul className="mt-3 space-y-2 text-[12.5px]">
              {DEPARTMENTS.map((dept) => (
                <li key={dept.id}>
                  <a href="#programmes" className="hover:text-white">
                    {dept.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">
              Institute
            </p>
            <ul className="mt-3 space-y-2 text-[12.5px]">
              <li>
                <a href="#about" className="hover:text-white">
                  About the institute
                </a>
              </li>
              <li>
                <a href="#facilities" className="hover:text-white">
                  Campus & facilities
                </a>
              </li>
              <li>
                <a href="#notices" className="hover:text-white">
                  Notice board
                </a>
              </li>
              <li>
                <a href="#work" className="hover:text-white">
                  Student work & placements
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-white">
                  Contact & admissions
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">
              ERP portal
            </p>
            <ul className="mt-3 space-y-2 text-[12.5px]">
              <li>
                <Link href="/login" className="hover:text-white">
                  Principal / Faculty / Student login
                </Link>
              </li>
              <li>
                <a href="#notices" className="hover:text-white">
                  Exam & fee circulars
                </a>
              </li>
              <li>
                <Link href="/login" className="hover:text-white">
                  Download marksheet & receipts
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white">
                  Master data export
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-[11px] sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>© 2026 {INSTITUTION.name}, Bhopal. All rights reserved.</p>
            <p className="text-white/45">
              Demo build for institutional review · data resets with the browser
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
