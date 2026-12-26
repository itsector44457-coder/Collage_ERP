import type { Metadata } from "next";
import Link from "next/link";
import { GalleryGrid } from "@/components/gallery-grid";
import { PageHero, SectionHeading, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { GALLERY } from "@/lib/gallery";

export const metadata: Metadata = {
  title: "Photo gallery · Grafix Institute, Guna",
  description:
    "Photographs of the Grafix Institute campus in Guna — computer labs, classrooms, library, project work and the annual certificate ceremony.",
};

export default function GalleryPage() {
  return (
    <div className="bg-white">
      <SiteHeader active="Gallery" />

      <PageHero
        eyebrow="Gallery"
        title="Campus, labs and classrooms"
        description="Real photographs from the institute in Patrakar Colony — the computer labs during a practical, projector classrooms, the library and the annual certificate ceremony."
      />

      <section className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6">
        <GalleryGrid items={GALLERY} />
      </section>

      <section className="border-t border-line bg-cream">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <SectionHeading
            eyebrow="Project exhibition"
            title="Every session ends with a project demo"
            description="Final-semester students demonstrate their software and web projects to faculty, alumni and families. Visitors are welcome — the exhibition runs for two days on campus."
          />
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admissions"
              className="rounded-sm bg-brand px-4 py-2.5 text-[12px] font-bold uppercase tracking-wide text-white hover:bg-brand-dark"
            >
              Apply for the next batch
            </Link>
            <Link
              href="/faculty"
              className="rounded-sm border border-brand/30 bg-white px-4 py-2.5 text-[12px] font-bold uppercase tracking-wide text-brand hover:bg-page"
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
