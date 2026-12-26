"use client";

import Link from "next/link";
import { DataTable, Progress, SectionCard, StatCard } from "@/components/ui";
import { useSubjects } from "@/lib/records";
import type { Subject } from "@/lib/types";

export interface StaffClassRow {
  id: string;
  label: string;
  deptId: string;
  deptCode: string;
  year: number;
  section: string;
  classTeacher: string;
  room: string;
  strength: number;
  students: number;
  percent: number;
}

export function StaffClasses({
  classes,
  baseSubjects,
  facultyId,
}: {
  classes: StaffClassRow[];
  baseSubjects: Subject[];
  facultyId: string;
}) {
  // Seeded + locally added subjects, so allotments made on Courses & Subjects
  // show up here without a reload.
  const subjects = useSubjects(baseSubjects).filter((subject) => subject.facultyId === facultyId);

  const allotted = classes.filter((cls) =>
    subjects.some((subject) => subject.deptId === cls.deptId && subject.year === cls.year),
  );

  const studentCount = allotted.reduce((sum, cls) => sum + cls.students, 0);

  return (
    <>
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Sections" value={String(allotted.length)} hint="Distinct class groups" />
        <StatCard
          label="Students"
          value={String(studentCount)}
          accent="saffron"
          hint="Across all sections"
        />
        <StatCard
          label="Subjects"
          value={String(subjects.length)}
          accent="green"
          hint="Allotted for the semester"
        />
      </div>

      <SectionCard
        title="Allotted sections"
        description="Room, class teacher and live attendance for each section."
        bodyClassName="px-0 py-0"
      >
        <DataTable
          columns={[
            { label: "Class" },
            { label: "Subjects you teach" },
            { label: "Class teacher" },
            { label: "Room" },
            { label: "Strength", align: "right" },
            { label: "Attendance" },
            { label: "Action", align: "right" },
          ]}
          rows={allotted.map((cls) => {
            const taught = subjects.filter(
              (subject) => subject.deptId === cls.deptId && subject.year === cls.year,
            );
            return [
              <div key={`${cls.id}-label`}>
                <p className="font-medium text-ink">{cls.label}</p>
                <p className="font-mono text-[11px] text-muted">
                  {cls.deptCode}-{cls.year}0{cls.section === "A" ? "1" : "2"}
                </p>
              </div>,
              <ul key={`${cls.id}-subjects`} className="space-y-0.5 text-xs text-muted">
                {taught.map((subject) => (
                  <li key={subject.id}>
                    <span className="font-mono text-[11px]">{subject.code}</span> · {subject.name}
                  </li>
                ))}
              </ul>,
              cls.classTeacher,
              <span key={`${cls.id}-room`} className="font-mono text-xs">
                {cls.room}
              </span>,
              cls.strength,
              <div key={`${cls.id}-att`} className="w-24">
                <Progress
                  value={cls.percent}
                  tone={cls.percent >= 85 ? "success" : cls.percent >= 75 ? "warning" : "danger"}
                  showLabel
                />
              </div>,
              <Link
                key={`${cls.id}-mark`}
                href={`/staff/attendance?class=${cls.id}`}
                className="text-xs font-semibold text-navy hover:underline"
              >
                Mark attendance →
              </Link>,
            ];
          })}
          empty="No section is allotted to you yet."
          footer={<span>Subjects added by the Principal appear here automatically.</span>}
        />
      </SectionCard>
    </>
  );
}
