"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { cn } from "@/components/ui";
import { GALLERY_MEDIA, type GalleryItem } from "@/lib/gallery";

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [medium, setMedium] = useState("All");
  const [active, setActive] = useState<GalleryItem | null>(null);

  const filtered = useMemo(
    () => (medium === "All" ? items : items.filter((item) => item.medium === medium)),
    [items, medium],
  );

  return (
    <div>
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter gallery by medium">
        {GALLERY_MEDIA.map((option) => (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={medium === option}
            onClick={() => setMedium(option)}
            className={cn(
              "rounded-sm px-3.5 py-1.5 text-xs font-semibold transition",
              medium === option
                ? "border-brand bg-brand text-white"
                : "border-line bg-white text-ink hover:bg-page",
            )}
          >
            {option}
          </button>
        ))}
      </div>

      <p className="mt-3 text-[11.5px] text-muted">
        Showing {filtered.length} of {items.length} works · click a piece to view it larger
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActive(item)}
            className="group overflow-hidden rounded-sm border border-line bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lg"
          >
            <span className="relative block aspect-[4/3] overflow-hidden bg-page">
              <Image
                src={item.image}
                alt={item.title}
                width={item.width}
                height={item.height}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
              />
              <span className="absolute left-2 top-2 rounded bg-white/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-brand">
                {item.medium}
              </span>
            </span>
            <span className="block px-4 py-3">
              <span className="block text-[13.5px] font-semibold leading-snug text-ink">
                {item.title}
              </span>
              <span className="mt-0.5 block text-[11px] text-muted">
                {item.programme} · Year {item.year}
              </span>
            </span>
          </button>
        ))}
      </div>

      {active ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-brand-dark/70 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={() => setActive(null)}
        >
          <div
            className="w-full max-w-3xl rounded-sm border border-line bg-white p-3 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 px-1 pb-2">
              <div>
                <p className="text-sm font-semibold text-ink">{active.title}</p>
                <p className="text-[11px] text-muted">
                  {active.programme} · Year {active.year} · {active.medium}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActive(null)}
                className="rounded border border-line px-2 py-0.5 text-xs font-semibold text-muted hover:bg-page"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <Image
              src={active.image}
              alt={active.title}
              width={active.width}
              height={active.height}
              className="h-auto max-h-[70vh] w-full rounded object-contain"
            />
            <p className="px-1 py-3 text-[12.5px] leading-6 text-muted">{active.blurb}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
