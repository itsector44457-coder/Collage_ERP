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

const UTILITY_LINKS = [
  { href: "/admissions", label: "Admissions" },
  { href: "/#programmes", label: "Programmes" },
  { href: "/faculty", label: "Faculty" },
  { href: "/gallery", label: "Gallery" },
  { href: "/#notices", label: "Notice board" },
  { href: "/login", label: "Student login" },
];

const SOCIALS = [
  {
    label: "Instagram",
    path: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Z M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M17.5 6.5h.01",
  },
  {
    label: "Facebook",
    path: "M17 2h-3a5 5 0 0 0-5 5v3H6v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3Z",
  },
  {
    label: "YouTube",
    path: "M22 8.5a3 3 0 0 0-2.2-2.2C18 6 12 6 12 6s-6 0-7.8.3A3 3 0 0 0 2 8.5 31 31 0 0 0 2 14a31 31 0 0 0 .2 3.5A3 3 0 0 0 4.2 19.7C6 20 12 20 12 20s6 0 7.8-.3a3 3 0 0 0 2.2-2.2A31 31 0 0 0 22 14a31 31 0 0 0-.2-5.5Z M10 15V9l5 3-5 3Z",
  },
  {
    label: "X",
    path: "M4 3l7.2 9.3L4.4 21h2.4l5.5-6.9 5.2 6.9H20l-7.4-9.7L19.6 3h-2.4l-5 6.3L7.4 3Z",
  },
];

/**
 * Public site header. Two tiers like a typical Indian institute website: a slim
 * utility strip with quick links and contact details, then the identity bar.
 * `overlay` floats the bar over a full-bleed photo hero (homepage only).
 */
export function SiteHeader({ active, overlay = false }: { active?: string; overlay?: boolean }) {
  const utility = (
    <div className={cn("no-print border-b border-white/10", overlay ? "bg-[#150a2b]/80 backdrop-blur-md" : "bg-navy-dark")}>
      <div className="mx-auto flex max-w-7xl items-center gap-5 overflow-x-auto px-4 py-2.5 text-[11.5px] text-white/65 [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden">
        <nav aria-label="Quick links" className="flex items-center gap-4 whitespace-nowrap font-medium text-white/80">
          {UTILITY_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-amber-300">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-4 whitespace-nowrap">
          <a
            href={`mailto:${INSTITUTION.email}`}
            className="flex items-center gap-1.5 transition hover:text-amber-300"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
              <path d="m3.5 6.5 8.5 6 8.5-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="hidden sm:inline">{INSTITUTION.email}</span>
          </a>
          <a
            href={`tel:${INSTITUTION.phone.replace(/\s/g, "")}`}
            className="flex items-center gap-1.5 transition hover:text-amber-300"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path
                d="M6.5 3h3l1.5 4.5-2.2 1.6a12 12 0 0 0 6.1 6.1l1.6-2.2L21 14.5v3a3 3 0 0 1-3.3 3A16.5 16.5 0 0 1 3 6.3 3 3 0 0 1 6.5 3Z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {INSTITUTION.phone}
          </a>
          <div className="hidden items-center gap-1.5 lg:flex" aria-hidden>
            {SOCIALS.map((social) => (
              <span
                key={social.label}
                title={social.label}
                className="flex h-6 w-6 items-center justify-center rounded-[5px] bg-amber-400 text-[#150a2b]"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d={social.path} />
                </svg>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const identity = (
    <div className={cn(overlay ? "bg-transparent" : "border-b border-line/70 bg-white/90 backdrop-blur-xl")}>
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-4 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <Seal
            className={cn(
              "h-12 w-12 sm:h-14 sm:w-14",
              overlay && "border-white/70 bg-white/10 text-white backdrop-blur",
            )}
          />
          <span className="min-w-0">
            <span
              className={cn(
                "block truncate font-serif text-lg font-semibold leading-tight sm:text-[22px]",
                overlay ? "text-white" : "text-navy",
              )}
            >
              {INSTITUTION.name}
            </span>
            <span
              className={cn(
                "block truncate text-[10px] uppercase tracking-[0.18em] sm:text-[11px]",
                overlay ? "text-white/65" : "text-muted",
              )}
            >
              {INSTITUTION.tagline}
            </span>
          </span>
        </Link>

        <nav
          className={cn(
            "ml-auto hidden items-center gap-5 text-[12px] font-semibold uppercase tracking-[0.1em] lg:flex",
            overlay ? "text-white/85" : "text-ink/70",
          )}
        >
          {SITE_NAV.map((link) => {
            const isActive = active === link.label;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative py-1.5 transition",
                  overlay ? "hover:text-amber-300" : "hover:text-navy",
                  isActive && (overlay ? "text-amber-300" : "text-navy"),
                )}
              >
                {link.label}
                {isActive && (
                  <span
                    className={cn(
                      "absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full",
                      overlay ? "bg-amber-300" : "bg-navy",
                    )}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-6">
          <Link
            href="/login"
            className={cn(
              "rounded-full px-4 py-2.5 text-xs font-semibold transition sm:text-[13px]",
              overlay
                ? "border border-white/50 bg-white/10 text-white backdrop-blur hover:bg-white hover:text-navy"
                : "bg-navy text-white shadow-sm hover:bg-navy-dark",
            )}
          >
            <span className="hidden sm:inline">Portal login</span>
            <span className="sm:hidden">Login</span>
          </Link>

          <details className="relative lg:hidden">
            <summary
              aria-label="Open menu"
              className={cn(
                "flex h-11 w-11 cursor-pointer list-none flex-col items-center justify-center gap-[5px] rounded-full border transition [&::-webkit-details-marker]:hidden",
                overlay
                  ? "border-white/50 bg-white/10 text-white backdrop-blur hover:bg-white/20"
                  : "border-line bg-white text-navy hover:border-navy/30",
              )}
            >
              <span className="block h-0.5 w-5 rounded-full bg-current" />
              <span className="block h-0.5 w-5 rounded-full bg-current" />
              <span className="block h-0.5 w-5 rounded-full bg-current" />
            </summary>
            <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-line bg-white p-2 shadow-2xl">
              {[...SITE_NAV, { href: "/#notices", label: "Notice board" }, { href: "/login", label: "Student login" }].map((link) => (
                <Link
                  key={`${link.href}-${link.label}`}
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
    </div>
  );

  if (overlay) {
    return (
      <div className="no-print absolute inset-x-0 top-0 z-40">
        {utility}
        {identity}
      </div>
    );
  }

  return (
    <>
      <div className="no-print brand-strip h-1 w-full" aria-hidden />
      {utility}
      <header className="no-print sticky top-0 z-40">{identity}</header>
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
