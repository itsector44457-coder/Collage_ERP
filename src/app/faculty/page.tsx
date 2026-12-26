import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, SectionHeading, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { DEPARTMENTS, FACULTY, SUBJECTS, facultySchedule } from "@/lib/data";
import { number } from "@/lib/format";

export const metadata: Metadata = {
  title: "Faculty · Grafix Institute, Guna",
  description:
    "Meet the programme heads and computer science faculty who teach at Grafix Institute, Guna.",
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter((part) => part.length > 1)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function weeklyPeriods(facultyId: string): number {
  return facultySchedule(facultyId).reduce((sum, day) => sum + day.rows.length, 0);
}

export default function FacultyPage() {
  const averageExperience =
    Math.round(
      (FACULTY.reduce((sum, member) => sum + member.experience, 0) / FACULTY.length) * 10,
    ) / 10;

  return (
    <div className="bg-white">
      <SiteHeader active="Faculty" />

      <PageHero
        eyebrow="Faculty"
        title="Teachers who code and teach"
        description="Programmers, database specialists and mathematics teachers — every faculty member runs lab batches, sets weekly assignments and prepares students for the university examination."
      >
        <dl className="mt-6 grid grid-cols-2 gap-3 sm:max-w-2xl sm:grid-cols-4">
          {[
            { label: "Faculty", value: number(FACULTY.length) },
            { label: "Subjects", value: number(SUBJECTS.length) },
            { label: "Programmes", value: number(DEPARTMENTS.length) },
            { label: "Avg. experience", value: `${averageExperience} yrs` },
          ].map((stat) => (
            <div key={stat.label} className="rounded-sm border border-line bg-white px-4 py-3 shadow-sm">
              <dt className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                {stat.label}
              </dt>
              <dd className="mt-1 font-serif text-2xl leading-none text-brand">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </PageHero>

      {/* leadership */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <SectionHeading
          eyebrow="Leadership"
          title="Heads of programme"
          description="Each programme is led by a head who conducts internal assessment and mentors final-year projects."
        />
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {DEPARTMENTS.map((dept) => (
            <div key={dept.id} className="rounded-sm border border-line bg-white p-4 shadow-sm">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-brand-light">
                {dept.code}
              </p>
              <p className="mt-1 font-serif text-base leading-tight text-brand">{dept.hod}</p>
              <p className="mt-1 text-[11.5px] text-muted">Head · {dept.name}</p>
              <p className="mt-2 text-[11px] text-muted">Sanctioned intake {dept.intake}</p>
            </div>
          ))}
        </div>
      </section>

      {/* faculty by programme */}
      {DEPARTMENTS.map((dept) => {
        const members = FACULTY.filter((member) => member.deptId === dept.id);
        if (members.length === 0) return null;
        return (
          <section key={dept.id} className="border-t border-line bg-page">
            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-light">
                    {dept.code}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl text-brand">{dept.name}</h2>
                </div>
                <p className="text-[11.5px] text-muted">
                  {members.length} faculty · {SUBJECTS.filter((s) => s.deptId === dept.id).length}{" "}
                  subjects
                </p>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {members.map((member) => {
                  const subjects = SUBJECTS.filter((subject) => subject.facultyId === member.id);
                  return (
                    <article
                      key={member.id}
                      className="flex flex-col rounded-sm border border-line bg-white p-5 shadow-sm transition hover:shadow-md"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand/10 font-serif text-sm font-semibold text-brand">
                          {initials(member.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink">{member.name}</p>
                          <p className="text-[11px] text-muted">{member.designation}</p>
                        </div>
                        {member.status === "On Leave" ? (
                          <span className="ml-auto rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                            On leave
                          </span>
                        ) : null}
                      </div>

                      <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3 text-[11.5px]">
                        <div>
                          <dt className="text-muted">Qualification</dt>
                          <dd className="font-medium text-ink">{member.qualification}</dd>
                        </div>
                        <div>
                          <dt className="text-muted">Experience</dt>
                          <dd className="font-medium text-ink">{member.experience} years</dd>
                        </div>
                      </dl>

                      {subjects.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-1">
                          {subjects.slice(0, 4).map((subject) => (
                            <span
                              key={subject.id}
                              className="rounded border border-line bg-page px-1.5 py-0.5 text-[10.5px] text-ink/80"
                            >
                              {subject.code} · {subject.name}
                            </span>
                          ))}
                          {subjects.length > 4 ? (
                            <span className="rounded border border-line bg-page px-1.5 py-0.5 text-[10.5px] text-muted">
                              +{subjects.length - 4} more
                            </span>
                          ) : null}
                        </div>
                      ) : null}

                      <p className="mt-3 text-[11px] text-muted">
                        {weeklyPeriods(member.id)} periods a week · {dept.code}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3 text-[11px]">
                        <a
                          href={`mailto:${member.email}`}
                          className="break-all font-medium text-brand hover:text-brand-dark"
                        >
                          {member.email}
                        </a>
                        <span className="text-muted">{member.phone}</span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })}

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-4 rounded-sm border border-line bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-xl text-brand">Want to teach with us?</h2>
            <p className="mt-1 text-[12.5px] text-muted">
              Send your résumé and a short teaching note — programme heads review applications every
              semester.
            </p>
          </div>
          <Link
            href="/#contact"
            className="inline-flex w-fit rounded-sm bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand/20 transition hover:bg-brand-dark"
          >
            Contact the academic office
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
