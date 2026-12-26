import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DEMO_ACCOUNTS, getSession, ROLE_HOME, ROLE_LABEL } from "@/lib/auth";
import { Seal } from "@/components/site-chrome";
import { INSTITUTION, TOTAL_FEE } from "@/lib/data";
import { inr } from "@/lib/format";
import { loginAction } from "./actions";

export const metadata: Metadata = {
  title: `ERP Login · ${INSTITUTION.name}, ${INSTITUTION.city}`,
};

const ROLE_TONE: Record<string, string> = {
  admin: "border-brand bg-brand text-white",
  staff: "border-brand/30 bg-white text-brand hover:bg-cream",
  student: "border-brand/30 bg-white text-brand hover:bg-cream",
};

const LEFT_POINTS = [
  "Attendance, marks, results and fee receipts in one place",
  "Session-wise fee demand with printable receipts",
  "Time table, lab allotment and exam schedule from live data",
];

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
    <div className="grid min-h-screen bg-cream lg:grid-cols-[1.05fr_1fr]">
      {/* institute panel */}
      <aside className="no-print relative hidden flex-col justify-between overflow-hidden bg-brand p-8 text-white lg:flex xl:p-10">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-white/10 blur-3xl"
        />

        <div className="relative">
          <Link href="/" className="flex items-center gap-3">
            <Seal className="h-14 w-14 border-white/50 bg-white" />
            <div>
              <p className="font-serif text-lg leading-tight font-bold">{INSTITUTION.name}</p>
              <p className="text-[11px] tracking-[0.14em] text-gold uppercase">
                {INSTITUTION.city} (M.P.) · Est. 2006
              </p>
            </div>
          </Link>

          <h1 className="mt-9 font-serif text-[30px] leading-tight font-bold text-white xl:text-[34px]">
            ERP portal for students, faculty and the director&apos;s office
          </h1>
          <p className="mt-3 max-w-md text-[13px] leading-6 text-white/75">
            One sign-in for attendance, fees, examinations, time table and notices — the same
            records the office works on every day.
          </p>

          <ul className="mt-6 space-y-2.5 text-[12.5px] text-white/85">
            {LEFT_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <span className="mt-0.5 text-gold">✔</span>
                {point}
              </li>
            ))}
          </ul>

          <dl className="mt-7 grid max-w-md grid-cols-3 divide-x divide-white/15 rounded border border-white/15 bg-white/5 text-center">
            {[
              { label: "Programmes", value: "3" },
              { label: "Course fee", value: inr(TOTAL_FEE) },
              { label: "AISHE", value: INSTITUTION.aishe },
            ].map((item) => (
              <div key={item.label} className="px-2 py-2.5">
                <dd className="font-serif text-base leading-none font-bold text-white">{item.value}</dd>
                <dt className="mt-1 text-[9.5px] tracking-[0.1em] text-white/60 uppercase">{item.label}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mt-8">
          <div className="overflow-hidden rounded border-2 border-white/20">
            <Image
              src="/images/lab-computers.jpg"
              alt="Computer lab at Grafix Institute, Guna"
              width={1000}
              height={600}
              className="h-40 w-full object-cover xl:h-48"
              priority
            />
          </div>
          <p className="mt-3 text-[11px] text-white/60">
            Patrakar Colony, AB Road, Guna · {INSTITUTION.contactPersons.map((p) => p.phone).join(" · ")}
          </p>
        </div>
      </aside>

      {/* sign-in card */}
      <main className="flex flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-line bg-white px-4 py-3 sm:px-6 lg:hidden">
          <Link href="/" className="flex items-center gap-2">
            <Seal className="h-10 w-10" />
            <div>
              <p className="font-serif text-sm font-bold text-brand">{INSTITUTION.name}</p>
              <p className="text-[10px] tracking-[0.12em] text-muted uppercase">
                {INSTITUTION.city} · ERP Login
              </p>
            </div>
          </Link>
          <Link href="/" className="rounded-sm border border-brand/25 px-3 py-1.5 text-[11px] font-semibold text-brand">
            Website
          </Link>
        </header>

        <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8">
          <div className="w-full max-w-md">
            <div className="hidden items-center justify-between lg:flex">
              <p className="text-[11px] font-semibold tracking-[0.16em] text-brand-light uppercase">
                ERP login
              </p>
              <Link href="/" className="text-[11.5px] font-semibold text-muted hover:text-brand">
                ← Back to website
              </Link>
            </div>

            <div className="mt-3 rounded-sm border border-line bg-white p-5 shadow-xl shadow-brand/5 sm:p-6">
              <h2 className="font-serif text-2xl font-bold text-brand">Sign in</h2>
              <p className="mt-1 text-[12.5px] leading-5 text-muted">
                Use your institute email and password. Students, faculty and the director&apos;s
                office use the same form.
              </p>

              {invalid ? (
                <div
                  role="alert"
                  className="mt-4 rounded-sm border border-rose-200 bg-rose-50 px-3 py-2 text-[12.5px] text-rose-800"
                >
                  Invalid email or password. Try a demo account below — the password is{" "}
                  <strong>demo123</strong>.
                </div>
              ) : null}

              <form action={loginAction} className="mt-4 space-y-4">
                <label className="block">
                  <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">
                    Email address / User ID
                  </span>
                  <input
                    name="email"
                    type="email"
                    required
                    defaultValue={params.email ?? ""}
                    placeholder={`principal@${INSTITUTION.email.split("@")[1]}`}
                    autoComplete="username"
                    className="mt-1 h-11 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink focus:border-brand focus:ring-1 focus:ring-brand focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">
                    Password
                  </span>
                  <input
                    name="password"
                    type="password"
                    required
                    placeholder="Enter password"
                    autoComplete="current-password"
                    className="mt-1 h-11 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink focus:border-brand focus:ring-1 focus:ring-brand focus:outline-none"
                  />
                </label>

                <button
                  type="submit"
                  className="h-11 w-full rounded-sm bg-brand text-sm font-bold tracking-wide text-white uppercase hover:bg-brand-dark"
                >
                  Sign in to ERP
                </button>
              </form>

              <div className="mt-5 rounded-sm border border-gold/50 bg-gold-soft p-3">
                <p className="text-[10.5px] font-bold tracking-[0.12em] text-brand uppercase">
                  Demo access · password demo123
                </p>
                <div className="mt-2 space-y-2">
                  {DEMO_ACCOUNTS.map((account) => (
                    <form key={account.role} action={loginAction} className="flex items-center gap-2">
                      <input type="hidden" name="email" value={account.email} />
                      <input type="hidden" name="password" value={account.password} />
                      <button
                        type="submit"
                        className={`shrink-0 rounded-sm border px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wide transition ${ROLE_TONE[account.role]}`}
                      >
                        {ROLE_LABEL[account.role].split(" /")[0]}
                      </button>
                      <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-brand-dark/80">
                        {account.email}
                      </span>
                    </form>
                  ))}
                </div>
                <p className="mt-2 text-[10.5px] leading-4 text-brand-dark/70">
                  One click signs you in as that role — useful while presenting to the director.
                </p>
              </div>

              <p className="mt-4 text-[11.5px] leading-5 text-muted">
                Trouble signing in? Contact the ERP cell at{" "}
                <a href={`mailto:${INSTITUTION.email}`} className="font-medium text-brand hover:underline">
                  {INSTITUTION.email}
                </a>{" "}
                or{" "}
                <a href={`tel:${INSTITUTION.phone.replace(/\s/g, "")}`} className="font-medium text-brand hover:underline">
                  {INSTITUTION.phone}
                </a>
                .
              </p>
            </div>

            <p className="mt-4 text-center text-[11px] text-muted">
              Demo application · sample records ·{" "}
              <Link href="/courses" className="hover:text-brand">
                courses
              </Link>{" "}
              ·{" "}
              <Link href="/admissions" className="hover:text-brand">
                admissions
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
