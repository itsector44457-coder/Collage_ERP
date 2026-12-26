import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DEMO_ACCOUNTS, getSession, ROLE_HOME, ROLE_LABEL } from "@/lib/auth";
import { INSTITUTION } from "@/lib/data";
import { loginAction } from "./actions";

export const metadata: Metadata = {
  title: `Login · ${INSTITUTION.shortName} ERP`,
};

const ROLE_DOT: Record<string, string> = {
  admin: "bg-saffron",
  staff: "bg-navy",
  student: "bg-flag-green",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; email?: string }>;
}) {
  const session = await getSession();
  if (session) redirect(ROLE_HOME[session.role]);

  const params = await searchParams;
  const invalid = params.error === "invalid";

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <div className="tricolour h-1.5 w-full" aria-hidden />

      <header className="bg-navy text-white">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
          <span
            aria-hidden
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-white/70 bg-white font-serif text-xs font-bold text-navy"
            style={{ outline: "2px solid rgba(224,122,31,0.9)", outlineOffset: "2px" }}
          >
            GCET
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-serif text-sm font-semibold sm:text-base">
              {INSTITUTION.name}
            </p>
            <p className="truncate text-[11px] text-white/70 sm:text-xs">
              {INSTITUTION.city}, {INSTITUTION.state} · College ERP Portal
            </p>
          </div>
          <Link href="/" className="rounded border border-white/30 px-3 py-1.5 text-xs font-semibold hover:bg-white/10">
            Home
          </Link>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-5xl flex-1 items-start gap-6 px-4 py-8 sm:px-6 md:grid-cols-5 md:py-12">
        <section className="order-2 md:order-1 md:col-span-2">
          <div className="rounded-md border border-line bg-surface p-5">
            <h2 className="text-xs font-semibold tracking-wide text-muted uppercase">
              Demo accounts
            </h2>
            <p className="mt-1 text-sm text-muted">
              Password for every demo account is <code className="rounded bg-page px-1.5 py-0.5 font-mono text-xs text-ink">demo123</code>
            </p>
            <ul className="mt-4 space-y-3">
              {DEMO_ACCOUNTS.map((account) => (
                <li key={account.role} className="rounded border border-line bg-page/60 p-3">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${ROLE_DOT[account.role]}`} aria-hidden />
                    <p className="text-sm font-semibold text-ink">{ROLE_LABEL[account.role]}</p>
                  </div>
                  <p className="mt-1 font-mono text-[11px] break-all text-navy">{account.email}</p>
                  <p className="mt-1 text-xs text-muted">{account.summary}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="order-1 md:order-2 md:col-span-3">
          <div className="rounded-md border border-line bg-surface">
            <div className="border-b border-line bg-page px-5 py-3">
              <h1 className="page-title text-xl font-bold text-navy">Portal Login</h1>
              <p className="mt-0.5 text-sm text-muted">
                Students, faculty and administration sign in here with their institute credentials.
              </p>
            </div>

            <div className="px-5 py-5">
              {invalid ? (
                <div
                  role="alert"
                  className="mb-4 rounded border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800"
                >
                  Invalid email or password. Use one of the demo accounts listed alongside, or
                  password <strong>demo123</strong>.
                </div>
              ) : null}

              <form action={loginAction} className="space-y-4">
                <label className="block">
                  <span className="text-xs font-semibold tracking-wide text-muted uppercase">
                    Email address / User ID
                  </span>
                  <input
                    name="email"
                    type="email"
                    required
                    defaultValue={params.email ?? ""}
                    placeholder="principal@gcetbhopal.ac.in"
                    autoComplete="username"
                    className="mt-1 h-10 w-full rounded border border-line bg-surface px-3 text-sm text-ink focus:border-navy focus:ring-1 focus:ring-navy focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold tracking-wide text-muted uppercase">
                    Password
                  </span>
                  <input
                    name="password"
                    type="password"
                    required
                    defaultValue=""
                    placeholder="Enter password"
                    autoComplete="current-password"
                    className="mt-1 h-10 w-full rounded border border-line bg-surface px-3 text-sm text-ink focus:border-navy focus:ring-1 focus:ring-navy focus:outline-none"
                  />
                </label>

                <button
                  type="submit"
                  className="h-10 w-full rounded bg-navy text-sm font-semibold text-white hover:bg-navy-dark"
                >
                  Sign In
                </button>
              </form>

              <div className="mt-5 border-t border-line pt-4">
                <p className="text-xs font-semibold tracking-wide text-muted uppercase">
                  One-click demo access
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {DEMO_ACCOUNTS.map((account) => (
                    <form key={account.role} action={loginAction}>
                      <input type="hidden" name="email" value={account.email} />
                      <input type="hidden" name="password" value={account.password} />
                      <button
                        type="submit"
                        className="w-full rounded border border-navy/25 bg-navy/5 px-2 py-2 text-xs font-semibold text-navy hover:bg-navy/10"
                      >
                        {ROLE_LABEL[account.role].split(" /")[0]}
                      </button>
                    </form>
                  ))}
                </div>
              </div>

              <p className="mt-4 text-xs text-muted">
                Trouble signing in? Contact the ERP cell at {INSTITUTION.email} or {INSTITUTION.phone}.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface px-4 py-4 text-center text-xs text-muted">
        Demo application · Sample data only · Not an official Government portal
      </footer>
    </div>
  );
}
