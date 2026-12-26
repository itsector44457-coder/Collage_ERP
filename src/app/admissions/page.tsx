import type { Metadata } from "next";
import Link from "next/link";
import { AdmissionForm } from "@/components/admission-form";
import { PageHero, SectionHeading, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { DEPARTMENTS, INSTITUTION, SUBJECTS } from "@/lib/data";

export const metadata: Metadata = {
  title: "Admissions & enquiry · Grafix Institute, Guna",
  description:
    "Admissions 2026–27 at Grafix Institute, Guna — BCA, B.Sc. Computer Science, PGDCA, DCA and certificate courses, with eligibility, documents and an online enquiry form.",
};

const DOCUMENTS = [
  "Class 10 and Class 12 mark sheets",
  "Transfer or migration certificate",
  "Category certificate (if applicable)",
  "Aadhaar card copy",
  "Six passport photographs",
  "Domicile certificate (MP candidates) and gap certificate, if applicable",
];

const DATES = [
  { label: "Admissions 2026–27", value: "Open now" },
  { label: "Morning batch", value: "Starts 7:30 AM" },
  { label: "Merit list", value: "Rolling, on 10+2 marks" },
  { label: "Session begins", value: "1 August 2027" },
];

export default function AdmissionsPage() {
  return (
    <div className="bg-white">
      <SiteHeader active="Admissions" />

      <PageHero
        eyebrow="Admissions"
        title="Admissions open for the 2026–27 session"
        description="BCA, B.Sc. Computer Science, PGDCA and DCA affiliated to Makhanlal Chaturvedi National University (MCU), Bhopal — plus short-term certificates in Tally with GST, Web Designing and MS Office. Admission is merit-based on 10+2 marks; no separate entrance test."
      />

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <AdmissionForm programmes={DEPARTMENTS.map((dept) => ({ id: dept.id, code: dept.code, name: dept.name }))} />

        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <h2 className="font-serif text-lg text-navy">Eligibility</h2>
            <ul className="mt-2 space-y-2 text-[12.5px] leading-6 text-muted">
              <li>• BCA / B.Sc.: 10+2 in any stream from a recognised board, minimum 45% aggregate.</li>
              <li>• PGDCA: any bachelor&apos;s degree; DCA: 10+2 or equivalent.</li>
              <li>• Certificate courses (Tally with GST, Web Designing, MS Office): open to 10+2 pass students and working professionals.</li>
              <li>• Merit-based admission on qualifying marks; seats are filled on a rolling basis.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-page p-5">
            <h2 className="font-serif text-lg text-navy">Documents checklist</h2>
            <ul className="mt-2 grid gap-1.5 text-[12.5px] text-ink/80">
              {DOCUMENTS.map((document) => (
                <li key={document} className="flex gap-2">
                  <span aria-hidden className="text-navy">
                    ✓
                  </span>
                  {document}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <h2 className="font-serif text-lg text-navy">Important dates</h2>
            <dl className="mt-2 divide-y divide-line text-[12.5px]">
              {DATES.map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-3 py-1.5">
                  <dt className="text-muted">{item.label}</dt>
                  <dd className="font-medium text-ink">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-navy-dark to-navy-light p-5 text-white shadow-lg">
            <h2 className="font-serif text-lg">Admissions office</h2>
            <p className="mt-2 text-[12.5px] leading-6 text-white/80">
              {INSTITUTION.address}
              <br />
              {INSTITUTION.phone} · {INSTITUTION.email}
              <br />
              Monday to Saturday, 9:00 AM – 5:00 PM · morning batches from 7:30 AM
            </p>
            <Link
              href="/#contact"
              className="mt-3 inline-flex rounded-full bg-white px-3.5 py-1.5 text-[11.5px] font-semibold text-navy hover:bg-page"
            >
              Campus visit directions
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-page">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <SectionHeading
            eyebrow="Programmes"
            title="Choose your programme"
            description={`${SUBJECTS.length} subjects across four programmes, taught in lab batches with one student per computer.`}
          />
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {DEPARTMENTS.map((dept) => (
              <div key={dept.id} className="rounded-2xl border border-line bg-white p-4 shadow-sm">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-navy-light">
                  {dept.code}
                </p>
                <p className="mt-1 font-serif text-base leading-tight text-navy">{dept.name}</p>
                <p className="mt-1 text-[11px] text-muted">
                  {dept.years} {dept.years === 1 ? "year" : "years"} · intake {dept.intake} · head {dept.hod}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <SectionHeading
            eyebrow="Short-term certificates"
            title="Skill courses alongside the degrees"
            description="Three to six month certificate batches with a printed certificate from the institute — morning and evening timings."
          />
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { title: "Tally with GST", detail: "Tally Prime, GST returns, payroll and accounting practice on live data sets." },
              { title: "Web Designing", detail: "HTML, CSS, JavaScript, responsive layouts and a hosted portfolio site." },
              { title: "MS Office", detail: "Word, Excel, PowerPoint, typing speed and internet basics for office work." },
            ].map((course) => (
              <div key={course.title} className="rounded-2xl border border-line bg-page p-4">
                <p className="text-[13px] font-semibold text-navy">{course.title}</p>
                <p className="mt-1 text-[11.5px] leading-5 text-muted">{course.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
