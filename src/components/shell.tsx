"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { NavGroup } from "@/lib/nav";
import type { Session } from "@/lib/types";
import { INSTITUTION } from "@/lib/data";
import { cn } from "./ui";
import { PrintButton } from "./print-button";

function Seal({ small = false }: { small?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border-2 border-white/70 bg-white font-serif font-bold text-navy",
        small ? "h-9 w-9 text-[10px]" : "h-11 w-11 text-xs",
      )}
      style={{ outline: "2px solid rgba(224,122,31,0.9)", outlineOffset: "2px" }}
    >
      GIG
    </span>
  );
}

export function PortalShell({
  session,
  nav,
  academicTerm,
  children,
}: {
  session: Session;
  nav: NavGroup[];
  /** Live academic term label, e.g. "Odd Semester 2027–28". */
  academicTerm: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    pathname === href || (href.split("/").length > 2 && pathname.startsWith(`${href}/`));

  const navList = (
    <nav aria-label="Portal navigation" className="flex flex-col gap-6 px-3 py-4">
      {nav.map((group) => (
        <div key={group.heading}>
          <p className="px-2 pb-2 text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">
            {group.heading}
          </p>
          <ul className="space-y-0.5">
            {group.items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block rounded-sm border-l-4 px-3 py-2 text-sm transition-colors",
                    isActive(item.href)
                      ? "border-l-navy bg-page font-semibold text-navy"
                      : "border-l-transparent text-ink hover:border-l-line hover:bg-page/70",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <div className="no-print brand-strip h-1.5 w-full" aria-hidden />

      <header className="no-print sticky top-0 z-30 bg-navy text-white shadow-sm">
        <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label="Toggle navigation menu"
            aria-expanded={open}
            className="rounded border border-white/25 p-2 lg:hidden"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <>
                  <path d="M3 6h18" />
                  <path d="M3 12h18" />
                  <path d="M3 18h18" />
                </>
              )}
            </svg>
          </button>

          <Seal small />

          <div className="min-w-0 flex-1">
            <p className="truncate font-serif text-sm font-semibold sm:text-base">
              {INSTITUTION.name}
            </p>
            <p className="truncate text-[11px] text-white/70 sm:text-xs">
              {INSTITUTION.city}, {INSTITUTION.state} · College ERP Portal · {academicTerm}
            </p>
          </div>

          <div className="hidden items-center gap-3 border-l border-white/20 pl-3 text-right md:flex">
            <div className="leading-tight">
              <p className="text-sm font-semibold">{session.name}</p>
              <p className="text-[11px] text-white/70">{session.designation}</p>
            </div>
          </div>

          <PrintButton
            label="Print"
            className="rounded border border-white/30 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/10"
          />

          <Link
            href="/logout"
            className="rounded border border-white/30 px-2.5 py-1.5 text-xs font-semibold hover:bg-white/10"
          >
            Logout
          </Link>
        </div>
        <div className="border-t border-white/10 bg-navy-dark/60 px-4 py-1.5 sm:px-6">
          <p className="truncate text-[11px] text-white/80 md:hidden">
            {session.name} · {session.designation}
          </p>
          <p className="hidden text-[11px] text-white/70 md:block">
            Signed in as {session.email} · Session valid for 8 hours
          </p>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1">
        <aside className="no-print hidden w-64 shrink-0 border-r border-line bg-surface lg:block">
          <div className="sticky top-[86px] max-h-[calc(100vh-86px)] overflow-y-auto">
            {navList}
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-6 print:px-0 print:py-0">
          <div className="print-only mb-4 border-b-2 border-black pb-2">
            <p className="font-serif text-[15px] font-bold text-black">
              {INSTITUTION.name}, {INSTITUTION.city}
            </p>
            <p className="text-[10px] text-black">
              {INSTITUTION.address} · {INSTITUTION.affiliation}
            </p>
            <p className="text-[10px] text-black">
              {INSTITUTION.phone} · {INSTITUTION.email} · {academicTerm} · {session.designation}:{" "}
              {session.name}
            </p>
          </div>
          {children}
          <footer className="no-print mt-10 border-t border-line pt-4 text-[11px] leading-5 text-muted">
            <p className="font-medium text-ink">
              Demonstration portal — {INSTITUTION.name}
            </p>
            <p>
              This is a demo application built for presentation purposes. The institute details
              are those published by Grafix Institute, Guna; every student, faculty member, fee
              receipt and notice shown here is generated sample data.
            </p>
          </footer>
        </main>
      </div>

      {open ? (
        <div className="no-print fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-navy-dark/60"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col bg-surface shadow-xl">
            <div className="flex items-center gap-2 border-b border-line bg-navy px-4 py-3 text-white">
              <Seal small />
              <div className="min-w-0">
                <p className="truncate font-serif text-sm font-semibold">{INSTITUTION.shortName} Portal</p>
                <p className="truncate text-[11px] text-white/70">{session.designation}</p>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">{navList}</div>
            <div className="border-t border-line px-4 py-3">
              <Link href="/logout" className="text-sm font-semibold text-navy">
                Logout
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
