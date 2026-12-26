const modules = [
  {
    title: "Students",
    description: "Admissions, records, and profile management.",
    href: "#",
    icon: "🎓",
  },
  {
    title: "Faculty",
    description: "Staff directory, departments, and assignments.",
    href: "#",
    icon: "👩‍🏫",
  },
  {
    title: "Courses",
    description: "Programs, subjects, and curriculum planning.",
    href: "#",
    icon: "📚",
  },
  {
    title: "Attendance",
    description: "Daily tracking and defaulter reports.",
    href: "#",
    icon: "🗓️",
  },
  {
    title: "Exams & Results",
    description: "Schedules, marks entry, and grade sheets.",
    href: "#",
    icon: "📝",
  },
  {
    title: "Fees",
    description: "Invoices, payments, and outstanding dues.",
    href: "#",
    icon: "💳",
  },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-6 py-16">
      <header className="flex flex-col gap-4">
        <span className="w-fit rounded-full border border-black/10 px-3 py-1 text-xs font-medium tracking-wide text-zinc-600 dark:border-white/15 dark:text-zinc-400">
          Next.js 16 · App Router · Tailwind CSS
        </span>
        <h1 className="text-4xl font-semibold tracking-tight text-black sm:text-5xl dark:text-zinc-50">
          College ERP
        </h1>
        <p className="max-w-xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          A single place for the campus — students, faculty, courses,
          attendance, exams, and fees. This is the freshly scaffolded starting
          point; modules are wired up next.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((module) => (
          <a
            key={module.title}
            href={module.href}
            className="group flex flex-col gap-2 rounded-2xl border border-black/10 bg-zinc-50 p-6 transition hover:border-black/25 hover:bg-white dark:border-white/10 dark:bg-zinc-900 dark:hover:border-white/25 dark:hover:bg-zinc-800"
          >
            <span aria-hidden className="text-2xl">
              {module.icon}
            </span>
            <h2 className="text-base font-semibold text-black dark:text-zinc-50">
              {module.title}
            </h2>
            <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              {module.description}
            </p>
            <span className="mt-2 text-sm font-medium text-zinc-900 dark:text-zinc-200">
              Coming soon →
            </span>
          </a>
        ))}
      </section>

      <footer className="mt-auto border-t border-black/10 pt-6 text-sm text-zinc-500 dark:border-white/10 dark:text-zinc-500">
        Edit{" "}
        <code className="rounded bg-black/[.06] px-1.5 py-0.5 font-mono text-[0.85em] dark:bg-white/[.08]">
          src/app/page.tsx
        </code>{" "}
        to start building modules.
      </footer>
    </main>
  );
}
