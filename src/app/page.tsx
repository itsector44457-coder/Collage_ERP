import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { NoticeFeed } from "@/components/records/notices-manager";
import { SectionHeading, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { cn } from "@/components/ui";
import { DEMO_ACCOUNTS, ROLE_LABEL } from "@/lib/auth";
import { CLASSES, DEPARTMENTS, FACULTY, INSTITUTION, NOTICES, STUDENTS, SUBJECTS } from "@/lib/data";
import { number } from "@/lib/format";

export const metadata: Metadata = {
  title: "ES Graphics Institute, Bhopal · Design, Animation & Digital Media",
  description:
    "A design campus in Bhopal for graphic design, animation and VFX, UI/UX and multimedia production — with a role-based ERP for students, faculty and the principal.",
};

const PROGRAMME_COPY: Record<string, string> = {
  gd: "Typography, branding, packaging and print production. Build visual systems that carry an idea across every medium.",
  av: "Storyboarding, 3D, motion graphics and VFX. Create characters, idents and worlds for film, games and advertising.",
  ux: "Research, wireframes, design systems and prototypes. Shape digital products that people actually enjoy using.",
  mp: "Cameras, sound, editing and colour grading. Tell stories for screen, social media and broadcast.",
};

const PROGRAMME_GRAD: Record<string, string> = {
  gd: "from-violet-600 to-fuchsia-500",
  av: "from-fuchsia-600 to-rose-500",
  ux: "from-sky-600 to-cyan-500",
  mp: "from-amber-500 to-orange-500",
};

const PROGRAMME_SEATS: Record<string, number> = { gd: 120, av: 60, ux: 60, mp: 60 };

const WHY_US = [
  "Studio-based semesters built around live briefs, not only theory lectures",
  "Weekly critique with practising designers, animators and art directors",
  "Adobe Creative Cloud, Blender and Figma licences for every student",
  "Portfolio review, internship placement and an annual degree show",
];

const FACILITIES = [
  { icon: "studio", title: "Design studios", detail: "Drafting tables, pin-up walls and daylight bays for each section." },
  { icon: "lab", title: "Creative labs", detail: "Mac and Windows workstations with Adobe CC, Figma, Blender and Maya." },
  { icon: "vfx", title: "Animation & VFX", detail: "Render farm, motion capture space and compositing bays." },
  { icon: "sound", title: "Sound studio", detail: "Treated recording booth with mixing desk and foley kit." },
  { icon: "edit", title: "Edit suites", detail: "Colour-graded rooms with green screen and broadcast monitoring." },
  { icon: "gallery", title: "Exhibition gallery", detail: "Permanent student gallery plus the annual Canvas show." },
  { icon: "library", title: "Design library", detail: "6,000+ titles on typography, film, theory and visual culture." },
  { icon: "mic", title: "Auditorium", detail: "220-seat screening room for lectures, juries and festivals." },
];

const GALLERY_PREVIEW = [
  {
    src: "/images/gallery-editorial.webp",
    width: 1200,
    height: 800,
    title: "Quarterly magazine spread",
    meta: "Editorial · Year 2",
    alt: "Editorial magazine spread with a duotone photograph",
  },
  {
    src: "/images/gallery-character.webp",
    width: 1024,
    height: 1024,
    title: "Roku, the studio mascot",
    meta: "3D character · Year 3",
    alt: "3D render of a violet and cream robot mascot",
  },
  {
    src: "/images/gallery-packaging.webp",
    width: 1024,
    height: 1024,
    title: "Bean & Bloom packaging",
    meta: "Packaging · Year 3",
    alt: "Product photograph of minimal chocolate packaging",
  },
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

function FacilityIcon({ name }: { name: string }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (name) {
    case "studio":
      return (
        <svg {...common} aria-hidden>
          <path d="M12 19l7-7 3 3-7 7-3-3z" />
          <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
          <path d="M2 2l7.6 7.6" />
          <circle cx="11" cy="11" r="2" />
        </svg>
      );
    case "lab":
      return (
        <svg {...common} aria-hidden>
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      );
    case "vfx":
      return (
        <svg {...common} aria-hidden>
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <path d="M3.3 7L12 12l8.7-5M12 22V12" />
        </svg>
      );
    case "sound":
      return (
        <svg {...common} aria-hidden>
          <path d="M3 12h2l2-6 3 14 3-11 2 3h6" />
        </svg>
      );
    case "edit":
      return (
        <svg {...common} aria-hidden>
          <rect x="2" y="3" width="20" height="18" rx="2" />
          <path d="M7 3v18M17 3v18M2 9h5M2 15h5M17 9h5M17 15h5" />
        </svg>
      );
    case "gallery":
      return (
        <svg {...common} aria-hidden>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="M21 15l-5-5L5 21" />
        </svg>
      );
    case "library":
      return (
        <svg {...common} aria-hidden>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      );
    default:
      return (
        <svg {...common} aria-hidden>
          <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" />
          <path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4M8 22h8" />
        </svg>
      );
  }
}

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
      <SiteHeader active="Home" />

      {/* hero */}
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#fbf9ff_0%,#f3edff_55%,#ffffff_100%)]">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-violet-300/40 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute right-0 top-24 h-72 w-72 rounded-full bg-fuchsia-300/30 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-amber-200/30 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 lg:pb-20 lg:pt-16">
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <Link
                href="/admissions"
                className="inline-flex items-center gap-2 rounded-full border border-amber-300/70 bg-white/80 px-3 py-1.5 text-[11px] font-semibold text-amber-800 shadow-sm backdrop-blur transition hover:border-amber-400"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Admissions open · Autumn 2027
                <span aria-hidden>→</span>
              </Link>

              <h1 className="mt-6 font-serif text-[2.6rem] leading-[1.04] tracking-tight text-navy sm:text-5xl lg:text-6xl">
                A design campus
                <br />
                <span className="bg-gradient-to-r from-navy-light via-fuchsia-600 to-amber-500 bg-clip-text text-transparent">
                  built like a studio.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-[15px] leading-7 text-muted">
                {INSTITUTION.name} teaches graphic design, animation and VFX, UI/UX and multimedia
                production in Bhopal. Studios, juries, attendance, fees and results all run through
                one role-based ERP.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/login"
                  className="rounded-full bg-navy px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-navy/20 transition hover:bg-navy-dark"
                >
                  Open demo portal
                </Link>
                <a
                  href="#programmes"
                  className="rounded-full border border-navy/20 bg-white/80 px-6 py-3 text-sm font-semibold text-navy backdrop-blur transition hover:border-navy/40"
                >
                  Explore programmes
                </a>
              </div>

              <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-muted">
                {["4-year studio programmes", "Barkatullah University affiliated", "Portfolio-first juries"].map(
                  (point) => (
                    <li key={point} className="flex items-center gap-1.5">
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4">
                          <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      {point}
                    </li>
                  ),
                )}
              </ul>
            </div>

            <div>
              <div className="overflow-hidden rounded-[2rem] border border-white/70 bg-white shadow-2xl shadow-navy/10 ring-1 ring-line">
                <Image
                  src="/images/hero-studio.webp"
                  alt="Students working at drafting tables in the design studio"
                  width={1280}
                  height={720}
                  priority
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div>
                    <p className="text-[12.5px] font-semibold text-ink">Inside the studio</p>
                    <p className="text-[11px] text-muted">
                      {CLASSES[0]?.room ?? "GD-STU-301"} · daylight drafting bays
                    </p>
                  </div>
                  <span className="rounded-full bg-navy/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-navy">
                    {INSTITUTION.academicYear}
                  </span>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-line bg-white/90 p-4 shadow-xl shadow-navy/5 backdrop-blur">
                <div className="flex items-center justify-between">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                    Demo sign-in
                  </p>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                    Live data
                  </span>
                </div>
                <ul className="mt-2.5 space-y-1.5">
                  {(["admin", "staff", "student"] as const).map((role) => {
                    const account = DEMO_ACCOUNTS.find((item) => item.role === role);
                    return (
                      <li
                        key={role}
                        className="flex items-center justify-between gap-2 rounded-xl bg-page/80 px-3 py-1.5"
                      >
                        <span className="text-[12px] font-semibold text-ink">{ROLE_LABEL[role]}</span>
                        <span className="truncate font-mono text-[10px] text-muted">
                          {account?.email ?? ""}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-2.5 flex items-center justify-between text-[11px]">
                  <span className="text-muted">
                    Password <span className="font-mono font-semibold text-ink">demo123</span>
                  </span>
                  <Link href="/login" className="font-semibold text-navy hover:text-navy-dark">
                    Go to login →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <dl className="relative z-10 mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line shadow-lg shadow-navy/5 sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-white px-5 py-4">
                <dt className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                  {stat.label}
                </dt>
                <dd className="mt-1 font-serif text-3xl leading-none text-navy">
                  {number(stat.value)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* programmes */}
      <section id="programmes" className="scroll-mt-24 mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Programmes"
            title="Four studios, one design campus"
            description="Four years across eight semesters, starting with a common foundation in drawing, colour, typography and design history."
          />
          <Link
            href="/admissions"
            className="rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold text-navy shadow-sm transition hover:border-navy/30"
          >
            Admissions 2027 →
          </Link>
        </div>

        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DEPARTMENTS.map((dept) => {
            const deptSubjects = SUBJECTS.filter((subject) => subject.deptId === dept.id).length;
            return (
              <article
                key={dept.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-navy/10"
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r",
                    PROGRAMME_GRAD[dept.id] ?? "from-navy to-navy-light",
                  )}
                />
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-page px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-navy">
                    {dept.code}
                  </span>
                  <span className="text-[10.5px] text-muted">Since {dept.established}</span>
                </div>
                <h3 className="mt-3 font-serif text-xl leading-snug text-navy">{dept.name}</h3>
                <p className="mt-2 flex-1 text-[12.5px] leading-6 text-muted">
                  {PROGRAMME_COPY[dept.id] ?? ""}
                </p>
                <p className="mt-4 text-[11px] text-muted">
                  4 years · {number(PROGRAMME_SEATS[dept.id] ?? dept.intake)} seats · {deptSubjects}{" "}
                  subjects
                </p>
                <p className="mt-3 truncate border-t border-line pt-3 text-[11px] text-muted">
                  Head · <span className="font-medium text-ink">{dept.hod}</span>
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* about */}
      <section id="about" className="scroll-mt-24 border-y border-line bg-[linear-gradient(180deg,#fbf9ff,#f5f1fd)]">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-20">
          <div>
            <SectionHeading
              eyebrow="About the institute"
              title="Design education built around the studio"
              description={`Established in 2009, ${INSTITUTION.name} runs every semester like a working design office — a studio brief, a critique cycle and a jury at the end.`}
            />
            <ul className="mt-6 space-y-3">
              {WHY_US.map((point) => (
                <li key={point} className="flex gap-3 text-[13.5px] leading-6 text-ink/80">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-navy-light to-fuchsia-600 text-white">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/faculty"
                className="rounded-full bg-navy px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-navy-dark"
              >
                Meet the faculty
              </Link>
              <Link
                href="/gallery"
                className="rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold text-navy shadow-sm transition hover:border-navy/30"
              >
                Browse student work
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-[2rem] border border-white/70 bg-white shadow-xl shadow-navy/10 ring-1 ring-line">
              <Image
                src="/images/gallery-editorial.webp"
                alt="Studio critique in progress with printed layouts on the table"
                width={1200}
                height={800}
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:absolute sm:-bottom-8 sm:-left-6 sm:mt-0 sm:w-64 sm:grid-cols-1">
              <div className="rounded-2xl border border-line bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
                <p className="font-serif text-2xl leading-none text-navy">{number(subjects)}</p>
                <p className="mt-1 text-[10.5px] uppercase tracking-[0.12em] text-muted">
                  Subjects taught
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
                <p className="font-serif text-2xl leading-none text-navy">8</p>
                <p className="mt-1 text-[10.5px] uppercase tracking-[0.12em] text-muted">
                  Studios & labs
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* facilities */}
      <section id="facilities" className="scroll-mt-24 mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <SectionHeading
          eyebrow="Campus & facilities"
          title="Rooms timetabled for making"
          description="Every section gets an allotted studio and protected lab time in the weekly time table."
        />
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FACILITIES.map((facility) => (
            <div
              key={facility.title}
              className="rounded-2xl border border-line bg-gradient-to-b from-white to-page/60 p-4 shadow-sm transition hover:shadow-md"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-navy to-navy-light text-white shadow-sm">
                <FacilityIcon name={facility.icon} />
              </span>
              <h3 className="mt-3 text-[13px] font-semibold text-navy">{facility.title}</h3>
              <p className="mt-1 text-[11.5px] leading-5 text-muted">{facility.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* gallery preview */}
      <section id="work" className="scroll-mt-24 border-y border-line bg-page">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Student work"
              title="Straight from the studios"
              description="Selected outcomes from the third and fourth year briefs, shown at Canvas — the annual degree show."
            />
            <Link
              href="/gallery"
              className="rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold text-navy shadow-sm transition hover:border-navy/30"
            >
              Open gallery →
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3 sm:grid-rows-2">
            <figure className="group relative overflow-hidden rounded-[2rem] border border-line bg-white shadow-sm sm:col-span-2 sm:row-span-2">
              <Image
                src={GALLERY_PREVIEW[0].src}
                alt={GALLERY_PREVIEW[0].alt}
                width={GALLERY_PREVIEW[0].width}
                height={GALLERY_PREVIEW[0].height}
                sizes="(min-width: 640px) 60vw, 100vw"
                className="h-60 w-full object-cover transition duration-500 group-hover:scale-[1.02] sm:h-full"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-dark/85 via-navy-dark/40 to-transparent p-5 pt-10 text-white">
                <p className="text-sm font-semibold">{GALLERY_PREVIEW[0].title}</p>
                <p className="text-[11px] text-white/70">{GALLERY_PREVIEW[0].meta}</p>
              </figcaption>
            </figure>

            {GALLERY_PREVIEW.slice(1).map((item) => (
              <figure
                key={item.src}
                className="group relative overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-sm"
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  sizes="(min-width: 640px) 33vw, 100vw"
                  className="h-48 w-full object-cover transition duration-500 group-hover:scale-[1.03] sm:h-full"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-dark/85 via-navy-dark/30 to-transparent p-3 pt-8 text-white">
                  <p className="text-[12.5px] font-semibold">{item.title}</p>
                  <p className="text-[10.5px] text-white/70">{item.meta}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* placements */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(120deg,#2b0f5e_0%,#4c1d95_45%,#7c3aed_100%)] px-6 py-10 text-white shadow-2xl shadow-navy/20 sm:px-10">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-fuchsia-500/30 blur-3xl"
          />
          <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-amber-200">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                Placements & internships
              </p>
              <h2 className="mt-4 font-serif text-3xl leading-tight sm:text-4xl">
                Studio practice that leads to work
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-white/70">
                Final-year students take a six-week industry internship and present their portfolio to
                visiting studios at Canvas. Placement support continues for a year after graduation.
              </p>
              <p className="mt-4 text-[12px] text-white/50">
                Roles offered: graphic designer · motion designer · UI designer · video editor · art
                director · packaging designer
              </p>
            </div>
            <dl className="grid grid-cols-3 gap-3">
              {[
                { label: "Placement rate", value: "94%" },
                { label: "Studio partners", value: "40+" },
                { label: "Average package", value: "₹4.2 L" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur"
                >
                  <dt className="text-[9.5px] uppercase tracking-[0.12em] text-white/55">
                    {item.label}
                  </dt>
                  <dd className="mt-1 font-serif text-2xl leading-none text-white">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* walkthrough */}
      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <SectionHeading
            eyebrow="For the review meeting"
            title="Presenting to the Principal — 3-minute walkthrough"
            description="Sign in with the demo accounts (password demo123) and follow this order. Every screen is live and editable."
          />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {WALKTHROUGH.map((step, index) => (
              <div
                key={step.role}
                className="rounded-2xl border border-line bg-gradient-to-b from-white to-page/70 p-5 shadow-sm"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-navy to-navy-light text-sm font-bold text-white shadow-sm">
                  {index + 1}
                </span>
                <p className="mt-3 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-navy-light">
                  {step.role}
                </p>
                <h3 className="mt-1 font-serif text-lg text-navy">{step.title}</h3>
                <p className="mt-2 text-[12.5px] leading-6 text-muted">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* notices */}
      <section id="notices" className="scroll-mt-24 bg-page">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:py-20">
          <div>
            <SectionHeading
              eyebrow="Notice board"
              title="Latest circulars"
              description="Notices published by the institute office appear here and on the student portal."
            />
            <div className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-sm">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                Office hours
              </p>
              <p className="mt-2 text-[13px] leading-6 text-ink/80">
                Monday to Saturday · 09:30 to 17:00
                <br />
                Academic office, ground floor · {INSTITUTION.phone}
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif text-lg text-navy">Published notices</h3>
              <Link
                href="/login"
                className="rounded-full border border-line px-3 py-1 text-[11px] font-semibold text-navy transition hover:border-navy/30"
              >
                View all →
              </Link>
            </div>
            <NoticeFeed base={NOTICES} limit={4} compact />
          </div>
        </div>
      </section>

      {/* admissions CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-col gap-5 rounded-[2rem] border border-line bg-[linear-gradient(120deg,#fff7ed,#fdf2f8)] px-6 py-8 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-amber-700">
              Admissions open · Autumn 2027
            </p>
            <h2 className="mt-2 font-serif text-2xl leading-tight text-navy sm:text-3xl">
              Come build a portfolio with us.
            </h2>
            <p className="mt-1 text-[12.5px] text-muted">
              Portfolio review · {INSTITUTION.phone} · {INSTITUTION.email}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admissions"
              className="rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-navy/20 transition hover:bg-navy-dark"
            >
              Apply & enquire
            </Link>
            <Link
              href="/faculty"
              className="rounded-full border border-navy/20 bg-white px-5 py-2.5 text-sm font-semibold text-navy transition hover:border-navy/40"
            >
              Meet the faculty
            </Link>
          </div>
        </div>
      </section>

      {/* contact */}
      <section id="contact" className="scroll-mt-24 border-t border-line bg-page">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <SectionHeading eyebrow="Contact" title="Visit the campus" />
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
              <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                Address
              </h3>
              <p className="mt-2 text-[13.5px] leading-6 text-ink/80">{INSTITUTION.address}</p>
              <p className="mt-2 text-[12px] text-muted">{INSTITUTION.affiliation}</p>
            </div>
            <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
              <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                Admissions office
              </h3>
              <p className="mt-2 text-[13.5px] leading-6 text-ink/80">
                {INSTITUTION.phone}
                <br />
                {INSTITUTION.email}
              </p>
              <p className="mt-2 text-[12px] text-muted">Principal · {INSTITUTION.principal}</p>
            </div>
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-dark to-navy-light p-5 text-white shadow-lg">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-fuchsia-500/30 blur-2xl"
              />
              <h3 className="relative text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/60">
                How to reach
              </h3>
              <p className="relative mt-2 text-[13px] leading-6 text-white/80">
                Zone-II, Maharana Pratap Nagar — 10 minutes from Habibganj railway station and 25
                minutes from Bhopal airport.
              </p>
              <Link
                href="/login"
                className="relative mt-4 inline-flex rounded-full bg-white px-4 py-2 text-[11.5px] font-semibold text-navy transition hover:bg-page"
              >
                Sign in to the portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
