import Link from "next/link";
import { cn } from "@/components/ui";
import { INSTITUTION, NOTICES } from "@/lib/data";

/** Primary navigation shared by every public page. */
export const SITE_NAV = [
  { href: "/", label: "Home", key: "Home" },
  { href: "/#about", label: "About Us", key: "About" },
  { href: "/courses", label: "Courses", key: "Courses" },
  { href: "/admissions", label: "Admission", key: "Admission" },
  { href: "/faculty", label: "Faculty", key: "Faculty" },
  { href: "/gallery", label: "Gallery", key: "Gallery" },
  { href: "/contact", label: "Contact", key: "Contact" },
];

const QUICK_LINKS = [
  { href: "/courses", label: "Courses & Fees" },
  { href: "/admissions", label: "Admission Enquiry" },
  { href: "/faculty", label: "Our Faculty" },
  { href: "/gallery", label: "Student Gallery" },
  { href: "/contact", label: "Reach the Campus" },
  { href: "/login", label: "ERP Login" },
];

/** Round institute seal used in the site header and footer. */
export function Seal({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-brand bg-white text-brand shadow-sm",
        className,
      )}
    >
      <span className="absolute inset-[3px] rounded-full border border-gold/70" />
      <span className="flex flex-col items-center leading-none">
        <span className="text-[13px] font-black tracking-tight text-brand">GIG</span>
        <span className="mt-0.5 text-[4.5px] font-semibold uppercase tracking-[0.12em] text-brand/70">
          Guna
        </span>
        <span className="mt-0.5 text-[4px] font-semibold uppercase tracking-[0.1em] text-gold">
          Est. 2006
        </span>
      </span>
    </span>
  );
}

function PhoneIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden>
      <path
        d="M6.5 3h3l1.5 4.5-2.2 1.6a12 12 0 0 0 6.1 6.1l1.6-2.2L21 14.5v3a3 3 0 0 1-3.3 3A16.5 16.5 0 0 1 3 6.3 3 3 0 0 1 6.5 3Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
      <path d="m3.5 6.5 8.5 6 8.5-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.2 1.2-1.7 1.2-.5.1-1 .1-1.7-.1a12 12 0 0 1-5.6-4.5c-.6-.9-1-1.8-1-2.6 0-.7.4-1.4.9-1.8.2-.2.4-.2.6-.2h.5c.2 0 .4 0 .5.4l.7 1.7c.1.2 0 .4-.1.6l-.4.5c-.1.2-.2.3 0 .6.6 1 1.6 1.9 2.7 2.4.3.2.4.1.6-.1l.6-.7c.2-.2.3-.2.5-.1l1.7.8c.2.1.3.2.3.4 0 .2 0 .7-.1 1Z" />
    </svg>
  );
}

/** Scrolling "latest update" strip under the navigation bar. */
export function NoticeTicker() {
  const items = [...NOTICES]
    .sort((a, b) => (a.pinned === b.pinned ? b.date.localeCompare(a.date) : a.pinned ? -1 : 1))
    .slice(0, 5);

  return (
    <div className="no-print border-b border-gold/40 bg-gold-soft">
      <div className="mx-auto flex max-w-[1180px] items-stretch">
        <span className="flex shrink-0 items-center gap-2 bg-brand px-3 py-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white sm:px-4">
          <span className="hidden h-1.5 w-1.5 rounded-full bg-gold sm:block" />
          Latest Update
        </span>
        <div className="ticker-mask relative flex-1 overflow-hidden">
          <div className="ticker flex w-max items-center py-2">
            {[0, 1].map((copy) => (
              <ul key={copy} className="flex items-center" aria-hidden={copy === 1}>
                {items.map((notice) => (
                  <li key={`${copy}-${notice.id}`} className="flex items-center whitespace-nowrap px-5 text-[12px] text-brand-dark">
                    <span className="mr-2 text-gold">◆</span>
                    {notice.title}
                    <span className="ml-4 hidden text-[11px] text-brand/50 sm:inline">{notice.date}</span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
        <Link
          href="/contact"
          className="hidden shrink-0 items-center border-l border-gold/40 px-4 text-[11px] font-semibold text-brand transition hover:text-brand-dark sm:flex"
        >
          Enquire →
        </Link>
      </div>
    </div>
  );
}

/** Classic institute header: utility strip, identity block, maroon navigation. */
export function SiteHeader({ active }: { active?: string; overlay?: boolean }) {
  return (
    <header className="no-print relative z-30">
      {/* utility strip */}
      <div className="bg-brand-dark text-white/75">
        <div className="mx-auto flex max-w-[1180px] items-center gap-4 overflow-x-auto px-4 py-1.5 text-[11px] [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden">
          <span className="whitespace-nowrap">
            <span className="text-gold">AISHE Code:</span> {INSTITUTION.aishe}
          </span>
          <span aria-hidden className="hidden text-white/25 sm:inline">|</span>
          <span className="hidden whitespace-nowrap sm:inline">
            Affiliated to MCU, Bhopal
          </span>
          <span aria-hidden className="hidden text-white/25 md:inline">|</span>
          <span className="hidden whitespace-nowrap md:inline">
            {INSTITUTION.hours}
          </span>
          <div className="ml-auto flex items-center gap-3 whitespace-nowrap sm:gap-4">
            <a href={`mailto:${INSTITUTION.email}`} className="hidden items-center gap-1.5 hover:text-gold sm:flex">
              <MailIcon />
              {INSTITUTION.email}
            </a>
            <a href={`tel:${INSTITUTION.phone.replace(/\s/g, "")}`} className="flex items-center gap-1.5 hover:text-gold">
              <PhoneIcon />
              {INSTITUTION.phone}
            </a>
            <Link
              href="/login"
              className="rounded-sm bg-gold px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-brand-dark hover:bg-amber-300"
            >
              ERP Login
            </Link>
          </div>
        </div>
      </div>

      {/* identity block */}
      <div className="border-b border-line/80 bg-white">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-4 px-4 py-4 sm:px-6">
          <Seal className="h-14 w-14 sm:h-16 sm:w-16" />
          <div className="min-w-0 flex-1">
            <Link href="/" className="block">
              <h1 className="font-serif text-xl leading-tight font-bold tracking-tight text-brand sm:text-[26px]">
                {INSTITUTION.name}
              </h1>
              <p className="mt-0.5 text-[11.5px] font-medium uppercase tracking-[0.12em] text-muted">
                {INSTITUTION.city} (M.P.) · Computer Education
              </p>
            </Link>
            <p className="mt-1 hidden text-[11.5px] text-muted sm:block">
              {INSTITUTION.tagline}
            </p>
          </div>
          <div className="flex w-full items-center gap-3 sm:w-auto">
            <div className="hidden flex-col items-end text-right sm:flex">
              <span className="rounded-sm border border-gold/60 bg-gold-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-brand">
                Admissions Open 2026–27
              </span>
              <a
                href={`tel:${INSTITUTION.phone.replace(/\s/g, "")}`}
                className="mt-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-brand"
              >
                <PhoneIcon />
                {INSTITUTION.phone}
              </a>
            </div>
            <Link
              href="/admissions"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm bg-brand px-4 py-2.5 text-[12.5px] font-bold uppercase tracking-wide text-white shadow-sm transition hover:bg-brand-dark sm:flex-none"
            >
              Apply Now
            </Link>
          </div>
        </div>
      </div>

      {/* navigation */}
      <nav className="sticky top-0 z-30 bg-brand text-white shadow-md">
        <div className="mx-auto flex max-w-[1180px] items-stretch px-2 sm:px-6">
          <ul className="hidden flex-1 items-stretch lg:flex">
            {SITE_NAV.map((item) => {
              const isActive = active === item.key;
              return (
                <li key={item.href} className="flex">
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center border-b-[3px] px-3.5 py-3 text-[12.5px] font-semibold uppercase tracking-wide transition xl:px-4",
                      isActive
                        ? "border-gold bg-white/10 text-white"
                        : "border-transparent text-white/85 hover:border-gold/60 hover:bg-white/5 hover:text-white",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex w-full items-center justify-between gap-2 py-2.5 lg:hidden">
            <span className="text-[12px] font-semibold uppercase tracking-wide text-white/80">
              {active ?? "Menu"}
            </span>
            <details className="relative">
              <summary className="cursor-pointer list-none rounded-sm border border-white/30 px-3 py-1.5 text-[11.5px] font-bold uppercase tracking-wide text-white [&::-webkit-details-marker]:hidden">
                Menu ☰
              </summary>
              <ul className="absolute right-0 z-40 mt-2 w-56 overflow-hidden rounded-sm border border-line bg-white py-1 shadow-xl">
                {SITE_NAV.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "block border-l-2 px-4 py-2.5 text-[13px] font-medium text-ink hover:bg-cream",
                        active === item.key ? "border-brand bg-cream text-brand" : "border-transparent",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li className="border-t border-line">
                  <Link href="/login" className="block px-4 py-2.5 text-[13px] font-semibold text-brand">
                    ERP Login
                  </Link>
                </li>
              </ul>
            </details>
          </div>

          <Link
            href="/contact"
            className="hidden items-center gap-2 border-l border-white/15 px-4 text-[11.5px] font-semibold uppercase tracking-wide text-gold hover:text-white lg:flex"
          >
            <WhatsAppIcon />
            Talk to a Counsellor
          </Link>
        </div>
      </nav>

      <NoticeTicker />
    </header>
  );
}

/** Site footer with institute, links and counsellor details. */
export function SiteFooter() {
  return (
    <footer className="no-print mt-14 bg-brand-dark text-white/70">
      <div className="mx-auto grid max-w-[1180px] gap-8 px-4 py-10 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <Seal className="h-12 w-12 border-white/40 bg-white" />
            <div>
              <p className="font-serif text-lg leading-tight font-bold text-white">{INSTITUTION.name}</p>
              <p className="text-[11px] uppercase tracking-[0.12em] text-gold">Guna (M.P.) · Est. 2006</p>
            </div>
          </div>
          <p className="mt-3 text-[12px] leading-6">
            {INSTITUTION.tagline}. Affiliated to Makhanlal Chaturvedi National University (MCU),
            Bhopal.
          </p>
          <p className="mt-2 text-[11px] text-white/45">AISHE Code: {INSTITUTION.aishe}</p>
        </div>

        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold">Quick Links</h2>
          <ul className="mt-3 space-y-1.5 text-[12.5px]">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition hover:text-gold">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold">Courses Offered</h2>
          <ul className="mt-3 space-y-1.5 text-[12.5px]">
            {[
              { href: "/courses#bca", label: "BCA — Bachelor of Computer Applications" },
              { href: "/courses#pgdca", label: "PGDCA — Post Graduate Diploma" },
              { href: "/courses#dca", label: "DCA — Diploma in Computer Applications" },
            ].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition hover:text-gold">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] leading-5 text-white/45">
            Morning batches from 7:30 AM · Evening batches from 4:00 PM
          </p>
        </div>

        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold">Contact Us</h2>
          <p className="mt-3 text-[12.5px] leading-6">{INSTITUTION.address}</p>
          <ul className="mt-2 space-y-1 text-[12.5px]">
            {INSTITUTION.contactPersons.map((person) => (
              <li key={person.phone}>
                <span className="text-white/50">{person.name}:</span>{" "}
                <a href={`tel:${person.phone.replace(/\s/g, "")}`} className="hover:text-gold">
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
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-2 px-4 py-4 text-[11px] text-white/50 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© 2026 {INSTITUTION.name}, Guna (MP). All rights reserved.</p>
          <p className="flex flex-wrap items-center gap-3">
            <Link href="/login" className="hover:text-gold">ERP Login</Link>
            <span aria-hidden className="text-white/20">·</span>
            <span>Demo application — records are sample data</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

/** Section heading for the public site. */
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
          "inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.18em]",
          light ? "text-gold" : "text-brand-light",
        )}
      >
        <span className={cn("h-[2px] w-6", light ? "bg-gold" : "bg-gold")} />
        {eyebrow}
      </p>
      <h2
        className={cn(
          "mt-2 font-serif text-2xl leading-tight font-bold tracking-tight sm:text-[30px]",
          light ? "text-white" : "text-brand",
        )}
      >
        {title}
      </h2>
      {description ? (
        <p className={cn("mt-2 text-[13px] leading-6", light ? "text-white/70" : "text-muted")}>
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
    <section className="border-b border-line bg-cream">
      <div className="mx-auto max-w-[1180px] px-4 py-9 sm:px-6 lg:py-12">
        <nav className="flex items-center gap-2 text-[11px] text-muted" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-brand">Home</Link>
          <span aria-hidden>/</span>
          <span className="text-brand">{eyebrow}</span>
        </nav>
        <h1 className="mt-3 max-w-3xl border-l-4 border-gold pl-3 font-serif text-2xl leading-tight font-bold tracking-tight text-brand sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-3 max-w-3xl text-[13px] leading-6 text-muted sm:text-[14px]">{description}</p>
        ) : null}
        {children}
      </div>
    </section>
  );
}
