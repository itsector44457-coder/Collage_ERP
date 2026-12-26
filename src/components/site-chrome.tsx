import Link from "next/link";
import { cn } from "@/components/ui";
import { DEPARTMENTS, INSTITUTION } from "@/lib/data";

export const SITE_NAV = [
  { href: "/#about", label: "About" },
  { href: "/#programmes", label: "Programmes" },
  { href: "/faculty", label: "Faculty" },
  { href: "/gallery", label: "Gallery" },
  { href: "/admissions", label: "Admissions" },
  { href: "/#contact", label: "Contact" },
];

/** Round institute seal used in the site header and footer. */
export function Seal({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-navy bg-white text-navy shadow-sm",
        className,
      )}
    >
      <span className="absolute inset-[3px] rounded-full border border-navy/35" />
      <span className="flex flex-col items-center leading-none">
        <span className="text-[13px] font-black tracking-tight">ESG</span>
        <span className="mt-1 text-[4.5px] font-semibold uppercase tracking-[0.16em]">Bhopal</span>
      </span>
    </span>
  );
}

export function SiteHeader({ active }: { active?: string }) {
  return (
    <>
      <div className="brand-strip h-1 w-full" aria-hidden />

      <div className="bg-navy-dark text-white/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-2 text-[11px] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="truncate">
            {INSTITUTION.address} · <span className="text-white/50">{INSTITUTION.affiliation}</span>
          </p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{INSTITUTION.phone}</span>
            <span className="hidden text-white/30 sm:inline">|</span>
            <span>{INSTITUTION.email}</span>
            <Link href="/login" className="font-semibold text-amber-300 hover:text-amber-200">
              ERP portal →
            </Link>
          </p>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-line/70 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <Seal className="h-12 w-12" />
            <span className="min-w-0">
              <span className="block truncate font-serif text-lg font-semibold leading-tight text-navy sm:text-xl">
                {INSTITUTION.name}
              </span>
              <span className="block truncate text-[10.5px] uppercase tracking-[0.16em] text-muted sm:text-[11px]">
                {INSTITUTION.tagline}
              </span>
            </span>
          </Link>

          <nav className="ml-auto hidden items-center gap-1 text-[13px] font-medium text-ink/70 lg:flex">
            {SITE_NAV.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-3 py-1.5 transition hover:bg-page hover:text-navy",
                  active === link.label && "bg-navy/5 text-navy",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-2">
            <Link
              href="/login"
              className="rounded-full bg-navy px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-navy-dark hover:shadow sm:text-sm"
            >
              <span className="hidden sm:inline">Portal login</span>
              <span className="sm:hidden">Login</span>
            </Link>
            <details className="relative lg:hidden">
              <summary className="cursor-pointer list-none rounded-full border border-line px-3 py-2 text-xs font-semibold text-navy [&::-webkit-details-marker]:hidden">
                Menu
              </summary>
              <div className="absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-line bg-white p-2 shadow-xl">
                {SITE_NAV.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="block rounded-xl px-3 py-2 text-sm text-ink hover:bg-page"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </details>
          </div>
        </div>
      </header>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-[#150a2b] text-white/65">
      <div className="brand-strip h-1 w-full" aria-hidden />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-fuchsia-600/20 blur-3xl"
      />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <Seal className="h-11 w-11 border-white/60 bg-white/95 text-navy" />
            <p className="font-serif text-base leading-tight text-white">{INSTITUTION.name}</p>
          </div>
          <p className="mt-4 text-[12px] leading-6">
            {INSTITUTION.address}
            <br />
            {INSTITUTION.phone}
            <br />
            {INSTITUTION.email}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">
            Programmes
          </p>
          <ul className="mt-4 space-y-2.5 text-[12.5px]">
            {DEPARTMENTS.map((dept) => (
              <li key={dept.id}>
                <Link href="/#programmes" className="transition hover:text-white">
                  {dept.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">
            Campus
          </p>
          <ul className="mt-4 space-y-2.5 text-[12.5px]">
            <li>
              <Link href="/#about" className="transition hover:text-white">
                About the institute
              </Link>
            </li>
            <li>
              <Link href="/faculty" className="transition hover:text-white">
                Faculty &amp; guides
              </Link>
            </li>
            <li>
              <Link href="/gallery" className="transition hover:text-white">
                Student gallery
              </Link>
            </li>
            <li>
              <Link href="/admissions" className="transition hover:text-white">
                Admissions &amp; enquiry
              </Link>
            </li>
            <li>
              <Link href="/#notices" className="transition hover:text-white">
                Notice board
              </Link>
            </li>
            <li>
              <Link href="/#contact" className="transition hover:text-white">
                Contact
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">
            ERP portal
          </p>
          <ul className="mt-4 space-y-2.5 text-[12.5px]">
            <li>
              <Link href="/login" className="transition hover:text-white">
                Principal / Faculty / Student login
              </Link>
            </li>
            <li>
              <Link href="/#notices" className="transition hover:text-white">
                Exam &amp; fee circulars
              </Link>
            </li>
            <li>
              <Link href="/login" className="transition hover:text-white">
                Download marksheet &amp; receipts
              </Link>
            </li>
            <li>
              <Link href="/login" className="transition hover:text-white">
                Master data export
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-[11px] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© 2026 {INSTITUTION.name}, Bhopal. All rights reserved.</p>
          <p className="text-white/40">Demo build for institutional review · data resets with the browser</p>
        </div>
      </div>
    </footer>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  light = false,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  light?: boolean;
  align?: "left" | "center";
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      <p
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em]",
          light
            ? "border-white/20 bg-white/10 text-amber-200"
            : "border-line bg-white text-navy-light shadow-sm",
        )}
      >
        <span className={cn("h-1.5 w-1.5 rounded-full", light ? "bg-amber-300" : "bg-fuchsia-500")} />
        {eyebrow}
      </p>
      <h2
        className={cn(
          "mt-4 font-serif text-3xl leading-[1.15] tracking-tight sm:text-4xl",
          light ? "text-white" : "text-navy",
        )}
      >
        {title}
      </h2>
      {description ? (
        <p className={cn("mt-3 text-sm leading-7 sm:text-[15px]", light ? "text-white/70" : "text-muted")}>
          {description}
        </p>
      ) : null}
    </div>
  );
}

/** Page title band used by the inner public pages. */
export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-[linear-gradient(180deg,#faf8ff_0%,#f1ecfb_55%,#ffffff_100%)]">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-violet-300/40 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 top-10 h-64 w-64 rounded-full bg-fuchsia-300/30 blur-3xl"
      />
      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <nav
          className="inline-flex items-center gap-2 rounded-full border border-line bg-white/80 px-3 py-1 text-[11px] text-muted shadow-sm"
          aria-label="Breadcrumb"
        >
          <Link href="/" className="hover:text-navy">
            Home
          </Link>
          <span aria-hidden>/</span>
          <span className="text-ink/70">{eyebrow}</span>
        </nav>
        <h1 className="mt-5 max-w-3xl font-serif text-3xl leading-[1.1] tracking-tight text-navy sm:text-5xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-[13.5px] leading-7 text-muted sm:text-[15px]">
            {description}
          </p>
        ) : null}
        {children}
      </div>
    </section>
  );
}
