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
        "relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-navy bg-white text-navy",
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

      <div className="bg-navy-dark text-white/75">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-1.5 text-[11px] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="truncate">
            {INSTITUTION.address} · <span className="text-white/60">{INSTITUTION.affiliation}</span>
          </p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{INSTITUTION.phone}</span>
            <span className="hidden text-white/40 sm:inline">|</span>
            <span>{INSTITUTION.email}</span>
            <Link href="/login" className="font-semibold text-amber-300 hover:text-amber-200">
              ERP portal login →
            </Link>
          </p>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <Seal />
            <span className="min-w-0">
              <span className="block truncate font-serif text-lg font-semibold leading-tight text-navy sm:text-xl">
                {INSTITUTION.name}
              </span>
              <span className="block truncate text-[10.5px] uppercase tracking-[0.14em] text-muted sm:text-[11px]">
                {INSTITUTION.tagline}
              </span>
            </span>
          </Link>

          <nav className="ml-auto hidden items-center gap-4 text-[13px] font-medium text-ink/75 lg:flex">
            {SITE_NAV.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn("hover:text-navy", active === link.label && "text-navy")}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-3">
            <Link
              href="/login"
              className="rounded bg-navy px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-dark sm:text-sm"
            >
              <span className="hidden sm:inline">Portal login</span>
              <span className="sm:hidden">Login</span>
            </Link>
            <details className="relative lg:hidden">
              <summary className="cursor-pointer list-none rounded border border-line px-2.5 py-2 text-xs font-semibold text-navy [&::-webkit-details-marker]:hidden">
                Menu
              </summary>
              <div className="absolute right-0 z-50 mt-2 w-52 rounded-lg border border-line bg-white p-1.5 shadow-lg">
                {SITE_NAV.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="block rounded px-3 py-2 text-sm text-ink hover:bg-page"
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
    <footer className="bg-navy-dark text-white/70">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <Seal className="h-11 w-11 border-white/70 bg-white/95 text-navy" />
            <p className="font-serif text-base leading-tight text-white">{INSTITUTION.name}</p>
          </div>
          <p className="mt-3 text-[12px] leading-6">
            {INSTITUTION.address}
            <br />
            {INSTITUTION.phone}
            <br />
            {INSTITUTION.email}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">
            Programmes
          </p>
          <ul className="mt-3 space-y-2 text-[12.5px]">
            {DEPARTMENTS.map((dept) => (
              <li key={dept.id}>
                <Link href="/#programmes" className="hover:text-white">
                  {dept.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">
            Campus
          </p>
          <ul className="mt-3 space-y-2 text-[12.5px]">
            <li>
              <Link href="/#about" className="hover:text-white">
                About the institute
              </Link>
            </li>
            <li>
              <Link href="/faculty" className="hover:text-white">
                Faculty &amp; guides
              </Link>
            </li>
            <li>
              <Link href="/gallery" className="hover:text-white">
                Student gallery
              </Link>
            </li>
            <li>
              <Link href="/admissions" className="hover:text-white">
                Admissions &amp; enquiry
              </Link>
            </li>
            <li>
              <Link href="/#notices" className="hover:text-white">
                Notice board
              </Link>
            </li>
            <li>
              <Link href="/#contact" className="hover:text-white">
                Contact
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">
            ERP portal
          </p>
          <ul className="mt-3 space-y-2 text-[12.5px]">
            <li>
              <Link href="/login" className="hover:text-white">
                Principal / Faculty / Student login
              </Link>
            </li>
            <li>
              <Link href="/#notices" className="hover:text-white">
                Exam &amp; fee circulars
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-white">
                Download marksheet &amp; receipts
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-white">
                Master data export
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-[11px] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© 2026 {INSTITUTION.name}, Bhopal. All rights reserved.</p>
          <p className="text-white/45">
            Demo build for institutional review · data resets with the browser
          </p>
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
          "text-[11px] font-semibold uppercase tracking-[0.18em]",
          light ? "text-amber-300" : "text-navy-light",
        )}
      >
        {eyebrow}
      </p>
      <h2
        className={cn(
          "mt-2 font-serif text-3xl leading-tight sm:text-4xl",
          light ? "text-white" : "text-navy",
        )}
      >
        {title}
      </h2>
      {description ? (
        <p className={cn("mt-3 text-sm leading-6 sm:text-[15px]", light ? "text-white/75" : "text-muted")}>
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
    <section className="border-b border-line bg-page">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
        <nav className="flex items-center gap-1.5 text-[11px] text-muted" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-navy">
            Home
          </Link>
          <span aria-hidden>·</span>
          <span className="text-ink/70">{eyebrow}</span>
        </nav>
        <h1 className="mt-3 font-serif text-3xl leading-tight text-navy sm:text-4xl">{title}</h1>
        {description ? (
          <p className="mt-3 max-w-2xl text-[13.5px] leading-6 text-muted sm:text-sm">{description}</p>
        ) : null}
        {children}
      </div>
    </section>
  );
}
