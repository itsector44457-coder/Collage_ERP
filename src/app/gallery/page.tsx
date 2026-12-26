import type { Metadata } from "next";
import Link from "next/link";
import { GalleryGrid } from "@/components/gallery-grid";
import { PageHero, SectionHeading, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { GALLERY } from "@/lib/gallery";

export const metadata: Metadata = {
  title: "Student gallery · Grafix Institute, Guna",
  description:
    "Posters, brand kits, magazine layouts, 3D characters and web interfaces built by students of Grafix Institute, Guna.",
};

export default function GalleryPage() {
  return (
    <div className="bg-white">
      <SiteHeader active="Gallery" />

      <PageHero
        eyebrow="Gallery"
        title="Student work from the labs"
        description="Every semester ends with a jury and the best outcomes go up in the corridor gallery. These pieces were shown at Canvas, the annual degree show."
      />

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <GalleryGrid items={GALLERY} />
      </section>

      <section className="border-t border-line bg-page">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <SectionHeading
            eyebrow="Canvas degree show"
            title="One exhibition, every May"
            description="Final-year students present their software and design projects to faculty, alumni and families. Visitors are welcome — the exhibition runs for three days on campus."
          />
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admissions"
              className="rounded bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-dark"
            >
              Apply for the next batch
            </Link>
            <Link
              href="/faculty"
              className="rounded border border-navy/25 bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:bg-page"
            >
              Meet the faculty
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
