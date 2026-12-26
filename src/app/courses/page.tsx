import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { PUBLIC_COURSES } from "@/lib/courses";
import { FEE_STRUCTURE, INSTITUTION, TOTAL_FEE } from "@/lib/data";
import { inr } from "@/lib/format";

export const metadata: Metadata = {
  title: "Courses & fees · Grafix Institute, Guna",
  description:
    "BCA (3 years), PGDCA (1 year) and DCA (6 months) at Grafix Institute, Guna — eligibility, subjects, career options and the all-inclusive Rs. 15,000 fee structure.",
};

export default function CoursesPage() {
  return (
    <div className="bg-white">
      <SiteHeader active="Courses" />

      <PageHero
        eyebrow="Courses"
        title="BCA · PGDCA · DCA"
        description="Three programmes, taught in the same computer labs, with one transparent all-inclusive fee. Choose the course that fits your last qualification and the time you can give."
      >
        <div className="mt-5 grid gap-2 sm:grid-cols-3">
          {PUBLIC_COURSES.map((course) => (
            <a
              key={course.slug}
              href={`#${course.slug}`}
              className="rounded-sm border border-line bg-white px-3 py-2 text-[12px] font-semibold text-brand hover:border-brand/40"
            >
              {course.code} — {course.duration}
            </a>
          ))}
        </div>
      </PageHero>

      <div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
          <div className="space-y-10">
            {PUBLIC_COURSES.map((course, index) => (
              <article
                key={course.slug}
                id={course.slug}
                className="scroll-mt-24 overflow-hidden rounded-sm border border-line bg-white shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-cream px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-sm bg-brand text-[12px] font-bold text-white">
                      {course.code}
                    </span>
                    <div>
                      <h2 className="font-serif text-lg leading-tight font-bold text-brand">
                        {course.name}
                      </h2>
                      <p className="text-[11px] uppercase tracking-[0.1em] text-muted">
                        {course.subtitle}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-serif text-xl leading-none font-bold text-brand">{course.fees}</p>
                    <p className="text-[10.5px] text-muted">all-inclusive</p>
                  </div>
                </div>

                <div className="grid gap-4 p-4 sm:grid-cols-3">
                  {[
                    { label: "Duration", value: course.duration },
                    { label: "Eligibility", value: course.eligibility },
                    { label: "Seats", value: `${course.seats} per session` },
                  ].map((item) => (
                    <div key={item.label} className="rounded-sm border border-line bg-page px-3 py-2">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-[12.5px] font-semibold text-ink">{item.value}</p>
                    </div>
                  ))}
                </div>

                <div className="grid gap-5 border-t border-line p-4 sm:grid-cols-2">
                  <div>
                    <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-light">
                      Course highlights
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-[12.5px] leading-6 text-ink/80">
                      {course.highlights.map((point) => (
                        <li key={point} className="flex gap-2">
                          <span className="text-gold">✔</span>
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-light">
                      Key subjects
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-[12.5px] leading-6 text-ink/80">
                      {course.subjects.map((subject) => (
                        <li key={subject} className="flex gap-2">
                          <span className="text-brand/40">•</span>
                          {subject}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="border-t border-line p-4">
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-light">
                    Career opportunities
                  </h3>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {course.careers.map((role) => (
                      <li
                        key={role}
                        className="rounded-sm border border-line bg-cream px-2.5 py-1 text-[11.5px] text-brand"
                      >
                        {role}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href="/admissions"
                      className="rounded-sm bg-brand px-4 py-2 text-[11.5px] font-bold uppercase tracking-wide text-white hover:bg-brand-dark"
                    >
                      Apply Now
                    </Link>
                    <Link
                      href="/contact"
                      className="rounded-sm border border-brand/30 px-4 py-2 text-[11.5px] font-bold uppercase tracking-wide text-brand hover:bg-cream"
                    >
                      Talk to Counsellor
                    </Link>
                    {index === 0 ? (
                      <a
                        href="#fees"
                        className="rounded-sm border border-line px-4 py-2 text-[11.5px] font-semibold text-muted hover:border-brand/30 hover:text-brand"
                      >
                        Fee structure
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}

            {/* fee structure */}
            <section id="fees" className="scroll-mt-24 rounded-sm border border-line bg-white">
              <div className="border-b border-line bg-cream px-4 py-3">
                <h2 className="font-serif text-lg font-bold text-brand">Fee structure</h2>
                <p className="text-[11.5px] text-muted">
                  One amount, collected once per course — no separate lab, exam or activity charges.
                </p>
              </div>
              <div className="grid gap-5 p-4 sm:grid-cols-[1.1fr_0.9fr]">
                <div>
                  <table className="w-full text-left text-[12.5px]">
                    <thead>
                      <tr className="border-b border-line text-[10.5px] uppercase tracking-[0.1em] text-muted">
                        <th className="py-2 font-semibold">Head</th>
                        <th className="py-2 text-right font-semibold">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {FEE_STRUCTURE.map((item) => (
                        <tr key={item.head}>
                          <td className="py-1.5 text-ink/80">{item.head}</td>
                          <td className="py-1.5 text-right text-ink">{inr(item.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-brand/20">
                        <td className="py-2 text-[13px] font-bold text-brand">Total course fee</td>
                        <td className="py-2 text-right text-[14px] font-bold text-brand">{inr(TOTAL_FEE)}</td>
                      </tr>
                    </tfoot>
                  </table>
                  <p className="mt-2 text-[11px] leading-5 text-muted">
                    Caution deposit of {inr(1000)} is refundable at the end of the course. Instalments
                    are available in two parts for BCA students.
                  </p>
                </div>
                <div className="rounded-sm border border-line bg-page p-3">
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-light">
                    Admission process
                  </h3>
                  <ol className="mt-2 space-y-2 text-[12px] leading-5 text-ink/80">
                    <li>
                      <span className="font-semibold text-brand">1.</span> Submit the online enquiry or
                      visit the office with your last mark sheet.
                    </li>
                    <li>
                      <span className="font-semibold text-brand">2.</span> Counselling — course,
                      batch timing and fee instalment are discussed.
                    </li>
                    <li>
                      <span className="font-semibold text-brand">3.</span> Document check: mark
                      sheet, TC, Aadhaar, category certificate (if applicable).
                    </li>
                    <li>
                      <span className="font-semibold text-brand">4.</span> Pay the fee at the counter
                      or online; receipt and roll number are issued the same day.
                    </li>
                    <li>
                      <span className="font-semibold text-brand">5.</span> Batch allotment — morning
                      7:30 AM, afternoon 11:00 AM or evening 4:00 PM.
                    </li>
                  </ol>
                </div>
              </div>
            </section>
          </div>

          {/* sidebar */}
          <aside className="space-y-4">
            <div className="overflow-hidden rounded-sm border border-line bg-white">
              <h2 className="bg-brand px-3 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-white">
                Course at a glance
              </h2>
              <ul className="divide-y divide-line text-[12px]">
                {PUBLIC_COURSES.map((course) => (
                  <li key={course.slug} className="px-3 py-2">
                    <p className="font-semibold text-brand">{course.code}</p>
                    <p className="text-muted">{course.duration}</p>
                    <p className="text-ink/70">{course.eligibility}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-sm border border-line bg-white">
              <Image
                src="/images/classroom.jpg"
                alt="Classroom lecture at the institute"
                width={800}
                height={560}
                className="aspect-[4/3] w-full rounded-t-sm object-cover"
              />
              <div className="p-3">
                <p className="text-[12px] font-semibold text-brand">Free counselling</p>
                <p className="mt-1 text-[11.5px] leading-5 text-muted">
                  Not sure which course fits you? Call the helpdesk — no charges, no obligation.
                </p>
                <ul className="mt-2 space-y-1 text-[11.5px]">
                  {INSTITUTION.contactPersons.map((person) => (
                    <li key={person.phone} className="flex items-center justify-between gap-2">
                      <span className="text-ink/70">{person.name}</span>
                      <a
                        href={`tel:${person.phone.replace(/\s/g, "")}`}
                        className="font-semibold text-brand hover:underline"
                      >
                        {person.phone}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-sm border border-gold/50 bg-gold-soft p-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand">
                Documents required
              </p>
              <ul className="mt-2 space-y-1 text-[11.5px] leading-5 text-ink/80">
                <li>• 10th and 12th mark sheets (BCA/DCA)</li>
                <li>• Graduation mark sheets (PGDCA)</li>
                <li>• Transfer / migration certificate</li>
                <li>• Aadhaar card copy</li>
                <li>• Category certificate, if applicable</li>
                <li>• Four passport photographs</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
