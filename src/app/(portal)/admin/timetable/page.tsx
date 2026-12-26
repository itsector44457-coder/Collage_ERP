import { FilterBar } from "@/components/filter-bar";
import { TimetableButton } from "@/components/download-buttons";
import { PrintButton } from "@/components/print-button";
import { TimetableGrid } from "@/components/timetable-grid";
import { KeyValue, PageHeader, SectionCard } from "@/components/ui";
import {
  classAttendance,
  DEPARTMENTS,
  getClass,
  getTimetable,
  INSTITUTION,
} from "@/lib/data";
import { number } from "@/lib/format";
import { first, type SearchParams } from "@/lib/query";

export default async function AdminTimetablePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const deptId = first(params.dept, "gd");
  const year = first(params.year, "3");
  const section = first(params.section, "A");
  const classId = `${deptId}-${year}-${section}`;
  const cls = getClass(classId) ?? getClass("gd-3-A")!;
  const rows = getTimetable(cls.id);
  const attendance = classAttendance(cls.id);

  return (
    <>
      <PageHeader
        title="Time Table"
        subtitle={`Weekly period-wise schedule · ${INSTITUTION.term} ${INSTITUTION.academicYear}`}
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Time Table" }]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <PrintButton label="Print time table" />
            <TimetableButton
              className={`${cls.deptCode} · Year ${cls.year} · Section ${cls.section}`}
              classTeacher={cls.classTeacher}
              room={cls.room}
              strength={Number(cls.strength)}
              rows={rows}
            />
          </div>
        }
      />

      <FilterBar
        defaults={{ dept: deptId, year, section }}
        fields={[
          {
            name: "dept",
            label: "Programme",
            kind: "select",
            options: DEPARTMENTS.map((d) => ({ value: d.id, label: `${d.code} — ${d.shortName}` })),
          },
          {
            name: "year",
            label: "Year",
            kind: "select",
            options: [
              { value: "1", label: "1st Year" },
              { value: "2", label: "2nd Year" },
              { value: "3", label: "3rd Year" },
              { value: "4", label: "4th Year" },
            ],
          },
          {
            name: "section",
            label: "Section",
            kind: "select",
            options: [
              { value: "A", label: "Section A" },
              { value: "B", label: "Section B" },
            ],
          },
        ]}
      />

      <SectionCard
        title={`${cls.deptCode} · Year ${cls.year} · Section ${cls.section}`}
        description={`Class teacher ${cls.classTeacher} · Room ${cls.room} · ${number(cls.strength)} students · Attendance ${attendance.percent}%`}
        bodyClassName="px-0 py-0 sm:px-0"
      >
        <div className="px-3 py-3 sm:px-4">
          <TimetableGrid rows={rows} />
        </div>
      </SectionCard>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <SectionCard title="Class particulars" description="Details as recorded in the academic register">
          <KeyValue
            columns={2}
            items={[
              { label: "Department", value: cls.deptName },
              { label: "Class", value: `${cls.deptCode}-${cls.year}0${cls.section === "A" ? "1" : "2"}` },
              { label: "Class Teacher", value: cls.classTeacher },
              { label: "Studio", value: cls.room },
              { label: "Strength", value: number(cls.strength) },
              { label: "Academic Year", value: `${INSTITUTION.academicYear} (${INSTITUTION.term})` },
            ]}
          />
        </SectionCard>

        <SectionCard title="Period timings" description="Institute-wide bell schedule">
          <ul className="space-y-1.5 text-sm">
            {[
              ["1st Period", "09:30 – 10:25"],
              ["2nd Period", "10:25 – 11:20"],
              ["Short Break", "11:20 – 11:30"],
              ["3rd Period", "11:30 – 12:25"],
              ["4th Period", "12:25 – 13:20"],
              ["Lunch Break", "13:20 – 14:00"],
              ["5th Period", "14:00 – 14:55"],
              ["6th Period", "14:55 – 15:50"],
            ].map(([label, time]) => (
              <li key={label} className="flex items-center justify-between border-b border-line/60 pb-1 last:border-0">
                <span className="text-ink">{label}</span>
                <span className="font-mono text-xs text-muted">{time}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">
            Saturday: periods 1 to 3 only. Studio sessions run as two consecutive periods and are
            marked in the grid.
          </p>
        </SectionCard>
      </div>
    </>
  );
}
