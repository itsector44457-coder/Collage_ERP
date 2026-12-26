import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { INSTITUTION } from "@/lib/data";

export const metadata: Metadata = {
  title: "Contact & counselling · Grafix Institute, Guna",
  description:
    "Visit Grafix Institute in Patrakar Colony, Guna (M.P.), call 98272 58203 / 98272 76543 or send an admission enquiry. Office hours 9:00 AM – 5:00 PM, Monday to Saturday.",
};

const MAP_URL =
  "https://www.google.com/maps/search/?api=1&query=Grafix+Institute+Patrakar+Colony+Guna+Madhya+Pradesh";

export default function ContactPage() {
  return (
    <div className="bg-white">
      <SiteHeader active="Contact" />

      <PageHero
        eyebrow="Contact"
        title="Visit the campus or call the helpdesk"
        description="We are on Bajrang Garh Bypass Road (AB Road), opposite the Maruti showroom, Patrakar Colony, Guna. Walk in any working day between 9:00 AM and 5:00 PM."
      />

      <div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-4">
            <div className="overflow-hidden rounded-sm border border-line bg-white">
              <h2 className="border-b border-line bg-cream px-4 py-3 font-serif text-lg font-bold text-brand">
                Admission counsellors
              </h2>
              <ul className="divide-y divide-line">
                {INSTITUTION.contactPersons.map((person) => (
                  <li key={person.phone} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                    <div>
                      <p className="text-[13.5px] font-semibold text-brand">{person.name}</p>
                      <p className="text-[11.5px] text-muted">{person.role}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={`tel:${person.phone.replace(/\s/g, "")}`}
                        className="rounded-sm bg-brand px-3 py-1.5 text-[11.5px] font-bold text-white hover:bg-brand-dark"
                      >
                        Call {person.phone}
                      </a>
                      <a
                        href={`https://wa.me/${person.phone.replace(/[^0-9]/g, "")}`}
                        className="rounded-sm bg-[#1f9d55] px-3 py-1.5 text-[11.5px] font-bold text-white hover:bg-[#178045]"
                      >
                        WhatsApp
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-sm border border-line bg-white p-4">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-light">
                  Campus address
                </h2>
                <p className="mt-2 text-[12.5px] leading-6 text-ink/80">{INSTITUTION.address}</p>
                <p className="mt-2 text-[11.5px] text-muted">AISHE code: {INSTITUTION.aishe}</p>
                <a
                  href={MAP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex rounded-sm border border-brand/30 px-3 py-1.5 text-[11.5px] font-semibold text-brand hover:bg-cream"
                >
                  Open in Google Maps →
                </a>
              </div>
              <div className="rounded-sm border border-line bg-white p-4">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-light">
                  Office &amp; batches
                </h2>
                <ul className="mt-2 space-y-1.5 text-[12.5px] leading-6 text-ink/80">
                  <li>
                    <span className="text-muted">Office hours:</span> {INSTITUTION.hours}
                  </li>
                  <li>
                    <span className="text-muted">Morning batch:</span> 7:30 AM
                  </li>
                  <li>
                    <span className="text-muted">Afternoon batch:</span> 11:00 AM
                  </li>
                  <li>
                    <span className="text-muted">Evening batch:</span> 4:00 PM
                  </li>
                  <li>
                    <span className="text-muted">WhatsApp:</span>{" "}
                    <a href={`tel:${INSTITUTION.whatsapp.replace(/\s/g, "")}`} className="text-brand hover:underline">
                      {INSTITUTION.whatsapp}
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="rounded-sm border border-gold/50 bg-gold-soft p-4">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand">
                Get free counselling
              </h2>
              <p className="mt-2 text-[12.5px] leading-6 text-ink/80">
                Tell us your last qualification and the time you can study — we will suggest the
                right course and batch. No charges for counselling.
              </p>
              <Link
                href="/admissions"
                className="mt-3 inline-flex rounded-sm bg-brand px-4 py-2 text-[11.5px] font-bold uppercase tracking-wide text-white hover:bg-brand-dark"
              >
                Fill the enquiry form
              </Link>
            </div>
          </div>

          <div className="space-y-4">
            <div className="overflow-hidden rounded-sm border border-line bg-white">
              <Image
                src="/images/admission-office.jpg"
                alt="Counsellor explaining admission details to a student and parent"
                width={1000}
                height={700}
                className="aspect-[4/3] w-full object-cover"
              />
              <p className="px-4 py-2.5 text-[11.5px] text-muted">
                Admission office — documents verified and fee receipt issued on the spot.
              </p>
            </div>
            <div className="overflow-hidden rounded-sm border border-line bg-white">
              <Image
                src="/images/campus-front.jpg"
                alt="Grafix Institute building, Patrakar Colony, Guna"
                width={1000}
                height={700}
                className="aspect-[16/10] w-full object-cover"
              />
              <p className="px-4 py-2.5 text-[11.5px] text-muted">
                Campus entrance — free two-wheeler and car parking inside the gate.
              </p>
            </div>
            <div className="rounded-sm border border-line bg-white p-4">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-light">
                How to reach
              </h2>
              <ul className="mt-2 space-y-1.5 text-[12.5px] leading-6 text-ink/80">
                <li>• Opposite Maruti showroom, Bajrang Garh Bypass Road (AB Road).</li>
                <li>• 5 minutes from Guna bus stand by auto; 10 minutes from the railway station.</li>
                <li>• Landmark: Patrakar Colony gate, Ward 21.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
