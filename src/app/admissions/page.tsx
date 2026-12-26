import type { Metadata } from "next";
import Link from "next/link";
import { AdmissionForm } from "@/components/admission-form";
import { PageHero, SectionHeading, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { PUBLIC_COURSES } from "@/lib/courses";
import { DEPARTMENTS, INSTITUTION, SUBJECTS, TOTAL_FEE } from "@/lib/data";
import { inr } from "@/lib/format";

export const metadata: Metadata = {
  title: "Admission & enquiry · Grafix Institute, Guna",
  description:
    "Admissions 2026–27 at Grafix Institute, Guna — BCA, PGDCA and DCA with eligibility, fee, documents checklist and an online enquiry form. Merit-based admission, no entrance test.",
};

const DOCUMENTS = [
  "Class 10 and Class 12 mark sheets (BCA / DCA)",
  "Graduation mark sheets and degree (PGDCA)",
  "Transfer or migration certificate",
  "Aadhaar card copy",
  "Category certificate, if applicable",
  "Four passport photographs",
];

const DATES = [
  { label: "Admissions 2026–27", value: "Open now" },
  { label: "Morning batch", value: "7:30 AM" },
  { label: "Afternoon / evening batch", value: "11:00 AM / 4:00 PM" },
  { label: "Session begins", value: "1 August 2027" },
];

export default function AdmissionsPage() {
  return (
    <div className="bg-white">
      <SiteHeader active="Admission" />

      <PageHero
        eyebrow="Admission"
        title="Admissions open for the 2026–27 session"
        description="BCA, PGDCA and DCA — all affiliated to Makhanlal Chaturvedi National University (MCU), Bhopal. Admission is merit-based on your last qualifying examination; there is no entrance test. Send the enquiry form and a counsellor will call you back the same working day."
      >
        <div className="mt-5 flex flex-wrap gap-2 text-[11.5px]">
          {[
            `All-inclusive fee ${inr(TOTAL_FEE)}`,
            "Merit-based, no entrance test",
            "Morning / afternoon / evening batches",
          ].map((item) => (
            <span key={item} className="rounded-sm border border-brand/20 bg-white px-3 py-1 font-semibold text-brand">
              {item}
            </span>
          ))}
        </div>
      </PageHero>

      <section className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div className="rounded-sm border border-line bg-white p-4 shadow-sm sm:p-5">
            <h2 className="font-serif text-lg font-bold text-brand">Admission enquiry form</h2>
            <p className="mt-1 text-[12px] text-muted">
              Fill in the details below. Documents (mark sheet, ID) can be attached as PDF or photo —
              optional, but it speeds up verification.
            </p>
            <div className="mt-4">
              <AdmissionForm programmes={DEPARTMENTS.map((dept) => ({ id: dept.id, code: dept.code, name: dept.name }))} />
            </div>
          </div>

          <div className="space-y-4">
            <div className="overflow-hidden rounded-sm border border-line bg-white">
              <h2 className="border-b border-line bg-cream px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-brand">
                Eligibility by course
              </h2>
              <ul className="divide-y divide-line text-[12.5px]">
                {PUBLIC_COURSES.map((course) => (
                  <li key={course.slug} className="px-4 py-2.5">
                    <p className="font-semibold text-brand">{course.code}</p>
                    <p className="text-ink/75">{course.eligibility}</p>
                    <p className="text-[11px] text-muted">
                      {course.duration} · fee {course.fees}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-sm border border-line bg-page p-4">
              <h2 className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-brand">
                Documents checklist
              </h2>
              <ul className="mt-2 grid gap-1.5 text-[12.5px] leading-5 text-ink/80">
                {DOCUMENTS.map((document) => (
                  <li key={document} className="flex gap-2">
                    <span aria-hidden className="text-gold">✓</span>
                    {document}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-sm border border-line bg-white p-4">
              <h2 className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-brand">
                Important dates
              </h2>
              <dl className="mt-2 divide-y divide-line text-[12.5px]">
                {DATES.map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-3 py-1.5">
                    <dt className="text-muted">{item.label}</dt>
                    <dd className="font-medium text-ink">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="overflow-hidden rounded-sm bg-brand text-white">
              <h2 className="border-b border-white/15 px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-gold">
                Admissions office
              </h2>
              <div className="px-4 py-3 text-[12.5px] leading-6 text-white/85">
                <p>{INSTITUTION.address}</p>
                <ul className="mt-2 space-y-1">
                  {INSTITUTION.contactPersons.map((person) => (
                    <li key={person.phone}>
                      <span className="text-white/60">{person.name}:</span>{" "}
                      <a href={`tel:${person.phone.replace(/\s/g, "")}`} className="font-semibold text-white hover:text-gold">
                        {person.phone}
                      </a>
                    </li>
                  ))}
                  <li>
                    <a href={`mailto:${INSTITUTION.email}`} className="hover:text-gold">
                      {INSTITUTION.email}
                    </a>
                  </li>
                </ul>
                <p className="mt-2 text-[11.5px] text-white/60">{INSTITUTION.hours}</p>
                <Link
                  href="/contact"
                  className="mt-3 inline-flex rounded-sm bg-gold px-3.5 py-1.5 text-[11.5px] font-bold text-brand-dark hover:bg-amber-300"
                >
                  Campus visit directions
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-cream">
        <div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6">
          <SectionHeading
            eyebrow="Programmes"
            title="Choose your programme"
            description={`${SUBJECTS.length} subjects across three programmes, taught in lab batches with one student per computer.`}
          />
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {DEPARTMENTS.map((dept) => (
              <Link
                key={dept.id}
                href={`/courses#${dept.id === "pgd" ? "pgdca" : dept.id}`}
                className="rounded-sm border border-line bg-white p-4 shadow-sm transition hover:border-brand/30 hover:shadow-md"
              >
                <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-brand-light">
                  {dept.code}
                </p>
                <p className="mt-1 font-serif text-[15px] leading-tight font-bold text-brand">{dept.name}</p>
                <p className="mt-1 text-[11.5px] text-muted">
                  {dept.duration} · intake {dept.intake}
                </p>
                <p className="mt-1 text-[11.5px] text-ink/70">Head: {dept.hod}</p>
              </Link>
            ))}
          </div>

          <div className="mt-6 rounded-sm border border-line bg-white p-4">
            <h3 className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-brand">
              Admission process
            </h3>
            <ol className="mt-2 grid gap-2 text-[12.5px] leading-5 text-ink/80 sm:grid-cols-4">
              {[
                "Enquiry form or walk-in with mark sheet",
                "Free counselling — course & batch selection",
                "Document verification at the office",
                "Fee payment, receipt and roll number",
              ].map((step, index) => (
                <li key={step} className="rounded-sm border border-line bg-page px-3 py-2">
                  <span className="font-bold text-brand">{index + 1}.</span> {step}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
