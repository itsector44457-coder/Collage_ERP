import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SectionHeading, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { PUBLIC_COURSES } from "@/lib/courses";
import { DEPARTMENTS, FACULTY, INSTITUTION, NOTICES, STUDENTS, SUBJECTS, TOTAL_FEE } from "@/lib/data";
import { inr } from "@/lib/format";

export const metadata: Metadata = {
  title: "Grafix Institute, Guna · BCA, PGDCA & DCA",
  description:
    "Grafix Institute, Guna (M.P.) — computer education since 2006. BCA, PGDCA and DCA programmes affiliated to Makhanlal Chaturvedi National University, Bhopal (AISHE C-31304). Admissions open for 2026–27.",
};

const QUICK_ACTIONS = [
  { label: "Apply Online", detail: "Admission form 2026–27", href: "/admissions", tone: "brand" },
  { label: "Courses & Fees", detail: "BCA · PGDCA · DCA", href: "/courses", tone: "gold" },
  { label: "Fee Structure", detail: `All-inclusive ${inr(TOTAL_FEE)}`, href: "/courses#fees", tone: "outline" },
  { label: "Talk to a Counsellor", detail: INSTITUTION.phone, href: "/contact", tone: "outline" },
] as const;

const FACILITIES = [
  {
    image: "/images/lab-computers.jpg",
    title: "Computer Labs",
    detail: "Air-conditioned labs with 40 machines each — one student per system.",
    alt: "Students working at desktop computers in the institute lab",
  },
  {
    image: "/images/classroom.jpg",
    title: "Smart Classrooms",
    detail: "Projector classrooms for theory lectures and university exam revision.",
    alt: "Teacher explaining a lesson to students in a classroom",
  },
  {
    image: "/images/library.jpg",
    title: "Library & Reading Room",
    detail: "Computer science, mathematics and competitive-exam collection.",
    alt: "Students reading at tables in the institute library",
  },
  {
    image: "/images/project-work.jpg",
    title: "Project Lab",
    detail: "Final-semester projects guided by a faculty mentor.",
    alt: "Student typing code on a computer during a project lab",
  },
];

const NEWS = [
  {
    image: "/images/admission-office.jpg",
    alt: "Counsellor explaining course details to a student and parent",
    tag: "Admissions",
    date: "Open now",
    title: "Admissions open for the 2026–27 session",
    body: "BCA, PGDCA and DCA seats are open. Walk in with your documents or send an online enquiry; the counsellor will call you back the same day.",
    href: "/admissions",
  },
  {
    image: "/images/certificate-day.jpg",
    alt: "Student receiving a certificate on stage at the institute",
    tag: "Events",
    date: "December 2026",
    title: "Certificate distribution for the 2026 batches",
    body: "DCA and PGDCA students received their certificates at the annual ceremony, with prizes for the best projects of the year.",
    href: "/gallery",
  },
  {
    image: "/images/project-work.jpg",
    alt: "Student working on a final semester project",
    tag: "Academics",
    date: "Project work",
    title: "Final-semester projects presented to faculty",
    body: "BCA final-year students demonstrated billing software, a school management portal and a Python data dashboard to the project panel.",
    href: "/courses",
  },
];

export default function HomePage() {
  const activeNotices = [...NOTICES]
    .sort((a, b) => (a.pinned === b.pinned ? b.date.localeCompare(a.date) : a.pinned ? -1 : 1))
    .slice(0, 5);

  const stats = [
    { label: "Established", value: "2006" },
    { label: "Programmes", value: String(DEPARTMENTS.length) },
    { label: "Faculty", value: String(FACULTY.length) },
    { label: "Students", value: String(STUDENTS.length) },
  ];

  return (
    <div className="bg-white">
      <SiteHeader active="Home" />

      {/* hero */}
      <section className="border-b border-line bg-cream">
        <div className="mx-auto grid max-w-[1180px] gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-12">
          <div>
            <p className="inline-flex items-center gap-2 rounded-sm border border-brand/20 bg-white px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.16em] text-brand">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              Admissions Open · Session 2026–27
            </p>
            <h1 className="mt-4 font-serif text-[30px] leading-[1.12] font-bold tracking-tight text-brand sm:text-[42px]">
              Empowering the future of computer education in Guna
            </h1>
            <p className="mt-4 max-w-xl text-[13.5px] leading-7 text-ink/75">
              Grafix Institute has been teaching computer applications in Guna since 2006. Choose
              the three-year <strong>BCA</strong>, the one-year <strong>PGDCA</strong> for graduates
              or the six-month <strong>DCA</strong> — all affiliated to Makhanlal Chaturvedi
              National University, Bhopal.
            </p>
            <ul className="mt-5 grid gap-2 text-[12.5px] text-ink/80 sm:grid-cols-2">
              {[
                "Affiliated to MCU, Bhopal (AISHE C-31304)",
                "Merit-based admission, no entrance test",
                `One all-inclusive fee of ${inr(TOTAL_FEE)}`,
                "Morning batches from 7:30 AM",
              ].map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <span className="mt-0.5 text-gold">✔</span>
                  {point}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/admissions"
                className="rounded-sm bg-brand px-6 py-3 text-[12.5px] font-bold uppercase tracking-wide text-white shadow-sm transition hover:bg-brand-dark"
              >
                Apply for Admission
              </Link>
              <Link
                href="/courses"
                className="rounded-sm border border-brand/30 bg-white px-6 py-3 text-[12.5px] font-bold uppercase tracking-wide text-brand transition hover:border-brand hover:bg-cream"
              >
                Explore Courses
              </Link>
            </div>
            <p className="mt-4 text-[11.5px] text-muted">
              Counselling: {INSTITUTION.contactPersons.map((p) => `${p.name} ${p.phone}`).join(" · ")}
            </p>
          </div>

          <div className="relative mb-6 lg:mb-0">
            <div className="overflow-hidden rounded-sm border-4 border-white bg-white shadow-xl shadow-brand/10 ring-1 ring-line">
              <Image
                src="/images/campus-front.jpg"
                alt="Grafix Institute building in Guna with students walking towards the entrance"
                width={1200}
                height={800}
                priority
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 left-4 right-4 grid grid-cols-3 divide-x divide-line rounded-sm border border-line bg-white shadow-lg sm:left-6 sm:right-auto sm:w-[320px]">
              {[
                { label: "Programmes", value: "3" },
                { label: "Course fee", value: inr(TOTAL_FEE) },
                { label: "Since", value: "2006" },
              ].map((item) => (
                <div key={item.label} className="px-2 py-2.5 text-center">
                  <p className="font-serif text-base leading-none font-bold text-brand">{item.value}</p>
                  <p className="mt-1 text-[9.5px] uppercase tracking-[0.1em] text-muted">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* quick actions */}
        <div className="mx-auto max-w-[1180px] px-4 pb-8 sm:px-6">
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {QUICK_ACTIONS.map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className={
                  action.tone === "brand"
                    ? "rounded-sm bg-brand px-4 py-3 text-white shadow-sm transition hover:bg-brand-dark"
                    : action.tone === "gold"
                      ? "rounded-sm bg-gold px-4 py-3 text-brand-dark shadow-sm transition hover:bg-amber-300"
                      : "rounded-sm border border-line bg-white px-4 py-3 text-brand shadow-sm transition hover:border-brand/40"
                }
              >
                <p className="text-[12.5px] font-bold uppercase tracking-wide">{action.label}</p>
                <p
                  className={
                    action.tone === "outline"
                      ? "mt-0.5 text-[11.5px] text-muted"
                      : "mt-0.5 text-[11.5px] opacity-80"
                  }
                >
                  {action.detail}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* main grid: content + sidebar */}
      <section className="mx-auto grid max-w-[1180px] gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-10">
          {/* about */}
          <div id="about" className="scroll-mt-24">
            <SectionHeading eyebrow="About the institute" title="A computer institute built for Guna" />
            <div className="mt-4 space-y-3 text-[13px] leading-7 text-ink/80">
              <p>
                Grafix Institute is a computer education centre in Patrakar Colony, Guna, teaching
                since 2006. The institute is affiliated to{" "}
                <strong>{INSTITUTION.university}</strong> and is listed on the AISHE portal with code{" "}
                <strong>{INSTITUTION.aishe}</strong>.
              </p>
              <p>
                Classes are small, every theory paper is paired with a supervised lab period, and
                batches run in the morning, afternoon and evening so students can study alongside
                work or college. Internal assessments, university examination forms and results are
                all handled on campus.
              </p>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <figure className="overflow-hidden rounded-sm border border-line bg-white">
                <Image
                  src="/images/lab-computers.jpg"
                  alt="Students attending a practical class in the computer lab"
                  width={1000}
                  height={700}
                  className="aspect-[4/3] w-full object-cover"
                />
                <figcaption className="px-3 py-2 text-[11.5px] text-muted">
                  Practical class in the main computer lab
                </figcaption>
              </figure>
              <div className="rounded-sm border border-line bg-cream p-4">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-brand-light">
                  From the Director&apos;s desk
                </p>
                <p className="mt-2 text-[12.5px] leading-6 text-ink/80">
                  “Our aim is simple — every student who walks in should leave with a computer
                  skill they can earn from. We keep the fee transparent, the labs open and the
                  teaching practical.”
                </p>
                <p className="mt-3 text-[12px] font-semibold text-brand">Kapil Jain</p>
                <p className="text-[11px] text-muted">Director, Grafix Institute</p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-sm border border-line bg-white px-3 py-3 text-center">
                  <p className="font-serif text-xl leading-none font-bold text-brand">{stat.value}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.1em] text-muted">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* programmes */}
          <div id="programmes" className="scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <SectionHeading
                eyebrow="Programmes offered"
                title="Three courses, one campus"
                description="Degree, postgraduate diploma and short diploma — all with the same all-inclusive fee."
              />
              <Link href="/courses" className="text-[12px] font-semibold text-brand hover:underline">
                View course details →
              </Link>
            </div>

            <div className="mt-4 divide-y divide-line overflow-hidden rounded-sm border border-line bg-white">
              {PUBLIC_COURSES.map((course) => (
                <article key={course.slug} className="grid gap-3 p-4 sm:grid-cols-[80px_1fr_auto] sm:items-center">
                  <div className="flex h-16 w-16 flex-col items-center justify-center rounded-sm bg-brand text-white">
                    <span className="text-[13px] font-bold tracking-wide">{course.code}</span>
                    <span className="text-[9px] uppercase tracking-wide text-gold">Course</span>
                  </div>
                  <div>
                    <h3 className="font-serif text-base leading-snug font-bold text-brand">
                      {course.name}
                    </h3>
                    <p className="mt-1 text-[11.5px] text-muted">
                      {course.duration} · Eligibility: {course.eligibility}
                    </p>
                    <p className="mt-1 text-[11.5px] text-ink/70">
                      Careers: {course.careers.slice(0, 3).join(" · ")}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                    <p className="font-serif text-lg font-bold text-brand">{course.fees}</p>
                    <Link
                      href={`/courses#${course.slug}`}
                      className="rounded-sm border border-brand/25 px-3 py-1.5 text-[11px] font-semibold text-brand transition hover:bg-cream"
                    >
                      Details
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* facilities */}
          <div id="facilities" className="scroll-mt-24">
            <SectionHeading
              eyebrow="Campus & facilities"
              title="Labs, library and classrooms"
              description="Everything a computer student needs on one campus in Patrakar Colony."
            />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {FACILITIES.map((facility) => (
                <figure
                  key={facility.title}
                  className="overflow-hidden rounded-sm border border-line bg-white shadow-sm"
                >
                  <Image
                    src={facility.image}
                    alt={facility.alt}
                    width={900}
                    height={600}
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <figcaption className="px-3 py-2.5">
                    <p className="text-[12.5px] font-semibold text-brand">{facility.title}</p>
                    <p className="mt-0.5 text-[11.5px] leading-5 text-muted">{facility.detail}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          {/* news & events */}
          <div>
            <SectionHeading eyebrow="News & events" title="What is happening on campus" />
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {NEWS.map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group overflow-hidden rounded-sm border border-line bg-white transition hover:border-brand/30 hover:shadow-md"
                >
                  <Image
                    src={item.image}
                    alt={item.alt}
                    width={800}
                    height={500}
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <div className="p-3">
                    <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-brand-light">
                      {item.tag}
                      <span className="text-muted/60">· {item.date}</span>
                    </p>
                    <h3 className="mt-1.5 text-[13px] leading-5 font-semibold text-ink group-hover:text-brand">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[11.5px] leading-5 text-muted">{item.body}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* sidebar */}
        <aside className="space-y-5">
          <div id="notice-board" className="scroll-mt-24 overflow-hidden rounded-sm border border-line bg-white">
            <h2 className="flex items-center justify-between bg-brand px-3 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-white">
              Notice Board
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            </h2>
            <ul className="divide-y divide-line">
              {activeNotices.map((notice) => (
                <li key={notice.id} className="px-3 py-2.5">
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-brand-light">
                    <span className="text-gold">◆</span>
                    {notice.category}
                  </p>
                  <p className="mt-1 text-[12px] leading-5 text-ink/85">{notice.title}</p>
                  <p className="mt-0.5 text-[10.5px] text-muted">{notice.date}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="overflow-hidden rounded-sm border border-line bg-white">
            <h2 className="bg-cream-dark px-3 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-brand">
              Quick Links
            </h2>
            <ul className="divide-y divide-line text-[12.5px]">
              {[
                { href: "/courses", label: "Courses & Eligibility" },
                { href: "/courses#fees", label: "Fee Structure" },
                { href: "/admissions", label: "Admission Form" },
                { href: "/faculty", label: "Faculty Directory" },
                { href: "/gallery", label: "Photo Gallery" },
                { href: "/login", label: "Student / Faculty ERP" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="flex items-center justify-between px-3 py-2 text-ink/80 hover:bg-cream hover:text-brand">
                    {link.label}
                    <span aria-hidden className="text-gold">›</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="overflow-hidden rounded-sm border border-gold/50 bg-gold-soft">
            <h2 className="bg-brand px-3 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-white">
              Admission Helpdesk
            </h2>
            <div className="px-3 py-3 text-[12px] leading-6 text-ink/80">
              <p>Speak to a counsellor before you decide:</p>
              <ul className="mt-2 space-y-1.5">
                {INSTITUTION.contactPersons.map((person) => (
                  <li key={person.phone} className="flex items-center justify-between gap-2">
                    <span>
                      <span className="font-semibold text-brand">{person.name}</span>
                      <span className="block text-[10.5px] text-muted">{person.role}</span>
                    </span>
                    <a
                      href={`tel:${person.phone.replace(/\s/g, "")}`}
                      className="font-semibold text-brand hover:underline"
                    >
                      {person.phone}
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href={`https://wa.me/${INSTITUTION.whatsapp.replace(/[^0-9]/g, "")}`}
                className="mt-3 flex items-center justify-center gap-1.5 rounded-sm bg-[#1f9d55] px-3 py-2 text-[11.5px] font-bold text-white hover:bg-[#178045]"
              >
                WhatsApp us
              </a>
              <p className="mt-2 text-center text-[10.5px] text-muted">{INSTITUTION.hours}</p>
            </div>
          </div>

          <div className="rounded-sm border border-line bg-white p-3">
            <h2 className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-brand">
              {SUBJECTS.length}+ subjects taught
            </h2>
            <p className="mt-1.5 text-[11.5px] leading-5 text-muted">
              Programming, databases, web development, Tally with GST, MS Office and project work
              across all three programmes.
            </p>
            <p className="mt-2 text-[11px] text-muted">
              Campus: Patrakar Colony, AB Road, Guna — opposite Maruti showroom.
            </p>
          </div>
        </aside>
      </section>

      {/* stats band */}
      <section className="bg-brand">
        <div className="mx-auto grid max-w-[1180px] gap-4 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {[
            { value: "2006", label: "Teaching since" },
            { value: inr(TOTAL_FEE), label: "All-inclusive course fee" },
            { value: "7:30 AM", label: "First batch starts" },
            { value: "4.6 / 5", label: "Google rating · 103 reviews" },
          ].map((item) => (
            <div key={item.label} className="text-center">
              <p className="font-serif text-2xl leading-none font-bold text-white">{item.value}</p>
              <p className="mt-1.5 text-[10.5px] uppercase tracking-[0.12em] text-white/60">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* fee + counselling CTA */}
      <section className="border-y border-line bg-cream">
        <div className="mx-auto grid max-w-[1180px] gap-6 px-4 py-9 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <SectionHeading
              eyebrow="Fee structure"
              title={`One fee of ${inr(TOTAL_FEE)} — nothing hidden`}
              description="Tuition, computer lab, library and internet, university examination fee, activity fee and the refundable caution deposit are all included."
            />
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/courses#fees"
                className="rounded-sm bg-brand px-5 py-2.5 text-[12px] font-bold uppercase tracking-wide text-white hover:bg-brand-dark"
              >
                See full breakdown
              </Link>
              <Link
                href="/admissions"
                className="rounded-sm border border-brand/30 bg-white px-5 py-2.5 text-[12px] font-bold uppercase tracking-wide text-brand hover:border-brand"
              >
                Apply for 2026–27
              </Link>
            </div>
          </div>
          <div className="rounded-sm border border-line bg-white p-4">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-brand-light">
              Still confused about which course?
            </p>
            <p className="mt-2 text-[12.5px] leading-6 text-ink/80">
              Our counsellors will help you pick between BCA, PGDCA and DCA based on your marks,
              your time and your career goal — free of cost.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                href="/contact"
                className="rounded-sm bg-gold px-3.5 py-2 text-[11.5px] font-bold text-brand-dark hover:bg-amber-300"
              >
                Get free counselling
              </Link>
              <a
                href={`tel:${INSTITUTION.altPhone.replace(/\s/g, "")}`}
                className="rounded-sm border border-line px-3.5 py-2 text-[11.5px] font-semibold text-brand hover:border-brand/40"
              >
                {INSTITUTION.altPhone}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* gallery strip */}
      <section className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionHeading
            eyebrow="Campus life"
            title="Photo gallery"
            description="Classrooms, labs, library and the annual certificate ceremony."
          />
          <Link href="/gallery" className="text-[12px] font-semibold text-brand hover:underline">
            View full gallery →
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { src: "/images/campus-front.jpg", alt: "Grafix Institute building in Guna" },
            { src: "/images/lab-computers.jpg", alt: "Computer lab practical session" },
            { src: "/images/library.jpg", alt: "Library reading room" },
            { src: "/images/certificate-day.jpg", alt: "Certificate distribution ceremony" },
          ].map((photo) => (
            <Link
              key={photo.src}
              href="/gallery"
              className="overflow-hidden rounded-sm border border-line bg-white"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                width={600}
                height={450}
                className="aspect-[4/3] w-full object-cover transition duration-300 hover:scale-105"
              />
            </Link>
          ))}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
