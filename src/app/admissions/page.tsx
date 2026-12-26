import type { Metadata } from "next";
import Link from "next/link";
import { AdmissionForm } from "@/components/admission-form";
import { PageHero, SectionHeading, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { DEPARTMENTS, INSTITUTION, SUBJECTS } from "@/lib/data";

export const metadata: Metadata = {
  title: "Admissions & enquiry · ES Graphics Institute, Bhopal",
  description:
    "Admissions for the next design batch at ES Graphics Institute, Bhopal — programmes, eligibility, documents and an online enquiry form.",
};

const DOCUMENTS = [
  "Class 10 and Class 12 mark sheets",
  "Transfer or migration certificate",
  "Category certificate (if applicable)",
  "Aadhaar card copy",
  "Six passport photographs",
  "Portfolio of 6–8 creative works (PDF or print)",
];

const DATES = [
  { label: "Enquiry window", value: "Open now" },
  { label: "Portfolio review", value: "Second week of May" },
  { label: "First list", value: "Last week of May" },
  { label: "Session begins", value: "1 August 2027" },
];

export default function AdmissionsPage() {
  return (
    <div className="bg-white">
      <SiteHeader active="Admissions" />

      <PageHero
        eyebrow="Admissions"
        title="Admissions open for Autumn 2027"
        description="Four-year design programmes in graphic design, animation and VFX, UI/UX and multimedia production. Selection is through a portfolio review and a short interview — no entrance exam for the design programmes."
      />

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <AdmissionForm programmes={DEPARTMENTS.map((dept) => ({ id: dept.id, code: dept.code, name: dept.name }))} />

        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <h2 className="font-serif text-lg text-navy">Eligibility</h2>
            <ul className="mt-2 space-y-2 text-[12.5px] leading-6 text-muted">
              <li>• 10+2 in any stream (arts, science or commerce) from a recognised board.</li>
              <li>• Minimum 50% aggregate; relaxation as per state rules.</li>
              <li>
                • Portfolio of 6–8 works — sketches, posters, photography, code, film clips or
                anything that shows how you think.
              </li>
              <li>• No entrance test for design programmes; the jury reviews the portfolio.</li>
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
              Monday to Saturday, 09:30 – 17:00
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
            title="Choose your studio"
            description={`${SUBJECTS.length} subjects across four programmes, taught in studio batches of 60 students.`}
          />
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {DEPARTMENTS.map((dept) => (
              <div key={dept.id} className="rounded-2xl border border-line bg-white p-4 shadow-sm">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-navy-light">
                  {dept.code}
                </p>
                <p className="mt-1 font-serif text-base leading-tight text-navy">{dept.name}</p>
                <p className="mt-1 text-[11px] text-muted">
                  4 years · intake {dept.intake} · head {dept.hod}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
