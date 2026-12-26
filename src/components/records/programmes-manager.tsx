"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, DataTable, Progress, SectionCard, StatCard, cn } from "@/components/ui";
import {
  Field,
  Modal,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  SelectInput,
  TextInput,
} from "@/components/records/form-kit";
import { CLASSES, classAttendance, STUDENTS } from "@/lib/data";
import { number } from "@/lib/format";
import {
  durationLabel,
  mergeClasses,
  useProgrammes,
  type ProgrammeRecord,
} from "@/lib/programmes";
import { addSubject, deleteSubject, mergeList, useRecords, useSubjects } from "@/lib/records";
import type { Department, Student, Subject } from "@/lib/types";

export interface FacultyOption {
  id: string;
  name: string;
  deptId: string;
}

interface ProgrammeForm {
  id?: string;
  code: string;
  name: string;
  shortName: string;
  years: string;
  semesters: string;
  intake: string;
  hod: string;
  established: string;
}

interface SubjectForm {
  deptId: string;
  year: string;
  name: string;
  code: string;
  credits: string;
  facultyId: string;
}

const YEARS = ["1", "2", "3", "4", "5", "6"];
const CREDITS = ["2", "3", "4", "5"];

function blankProgramme(established: number): ProgrammeForm {
  return {
    code: "",
    name: "",
    shortName: "",
    years: "3",
    semesters: "6",
    intake: "60",
    hod: "",
    established: String(established),
  };
}

export function ProgrammesManager({
  baseSubjects,
  faculty,
}: {
  baseSubjects: Subject[];
  faculty: FacultyOption[];
}) {
  const { programmes, state, add, update, remove, reset } = useProgrammes();
  const subjects = useSubjects(baseSubjects);
  const records = useRecords();
  const students = useMemo(() => mergeList<Student>(STUDENTS, records.students), [records.students]);

  const [programmeForm, setProgrammeForm] = useState<ProgrammeForm | null>(null);
  const [subjectForm, setSubjectForm] = useState<SubjectForm | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const classes = useMemo(() => mergeClasses(CLASSES, programmes), [programmes]);

  const subjectCount = (deptId: string) =>
    subjects.filter((subject) => subject.deptId === deptId).length;
  const studentCount = (deptId: string) =>
    students.filter((student) => student.deptId === deptId && student.status !== "Passed out").length;
  const sectionCount = (deptId: string) => classes.filter((cls) => cls.deptId === deptId).length;

  const totalIntake = programmes.reduce((sum, dept) => sum + dept.intake, 0);
  const localChanges = state.added.length + Object.keys(state.edited).length + state.deleted.length;

  function openAdd() {
    setError("");
    setProgrammeForm(blankProgramme(new Date().getFullYear()));
  }

  function openEdit(dept: ProgrammeRecord) {
    setError("");
    setProgrammeForm({
      id: dept.id,
      code: dept.code,
      name: dept.name,
      shortName: dept.shortName,
      years: String(dept.years),
      semesters: String(dept.semesters),
      intake: String(dept.intake),
      hod: dept.hod,
      established: String(dept.established),
    });
  }

  function saveProgramme(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!programmeForm) return;
    const code = programmeForm.code.trim().toUpperCase();
    const name = programmeForm.name.trim();
    if (!code || !name) {
      setError("Programme code and full name are required.");
      return;
    }
    const duplicate = programmes.some(
      (dept) => dept.code.toUpperCase() === code && dept.id !== programmeForm.id,
    );
    if (duplicate) {
      setError(`Programme code ${code} is already used. Pick another code.`);
      return;
    }
    const years = Math.max(1, Number(programmeForm.years) || 1);
    const semesters = Math.max(1, Number(programmeForm.semesters) || years * 2);
    const record: Department = {
      id: programmeForm.id ?? code.toLowerCase(),
      code,
      name,
      shortName: programmeForm.shortName.trim() || code,
      established: Number(programmeForm.established) || new Date().getFullYear(),
      intake: Number(programmeForm.intake) || 60,
      hod: programmeForm.hod.trim() || "To be allotted",
      years,
      semesters,
      duration: durationLabel(years, semesters),
    };
    if (programmeForm.id) update(record);
    else add(record);
    setNotice(
      `${record.code} saved — ${semesters} semesters, ${years * 2} sections and the subject basket are ready.`,
    );
    setProgrammeForm(null);
  }

  function openSubject(dept: ProgrammeRecord) {
    setError("");
    const year = "1";
    const serial = subjectCount(dept.id) + 1;
    setSubjectForm({
      deptId: dept.id,
      year,
      name: "",
      code: `${dept.code}-${year}0${serial}`,
      credits: "3",
      facultyId: faculty.find((member) => member.deptId === dept.id)?.id ?? faculty[0]?.id ?? "",
    });
  }

  function saveSubject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!subjectForm) return;
    const dept = programmes.find((item) => item.id === subjectForm.deptId);
    if (!dept) return;
    const name = subjectForm.name.trim();
    const code = subjectForm.code.trim().toUpperCase();
    if (!name || !code) {
      setError("Subject name and code are required.");
      return;
    }
    if (subjects.some((subject) => subject.code.toUpperCase() === code)) {
      setError(`Subject code ${code} already exists. Use a different code.`);
      return;
    }
    const member = faculty.find((item) => item.id === subjectForm.facultyId);
    const year = Number(subjectForm.year) || 1;
    addSubject({
      id: `${dept.id}-local-${Date.now().toString(36)}`,
      code,
      name,
      deptId: dept.id,
      year,
      credits: Number(subjectForm.credits) || 3,
      facultyId: member?.id ?? "",
      facultyName: member?.name ?? "Not allotted",
    });
    setNotice(`${code} added to ${dept.code} · Semester ${year}. It appears in the time table and marks entry too.`);
    setSubjectForm(null);
  }

  return (
    <>
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Programmes"
          value={number(programmes.length)}
          hint={programmes.map((dept) => dept.code).join(" · ")}
        />
        <StatCard
          label="Sanctioned intake"
          value={number(totalIntake)}
          hint="Seats approved by the academic council"
          accent="saffron"
        />
        <StatCard
          label="Sections running"
          value={number(classes.length)}
          hint="Programme × its years × 2 sections"
          accent="green"
        />
        <StatCard
          label="Subjects offered"
          value={number(subjects.length)}
          hint="Across every programme and semester"
        />
      </div>

      {notice ? (
        <p className="mb-4 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {notice}
        </p>
      ) : null}

      <SectionCard
        title="Programmes"
        description="Add a programme once — its sections, subject basket, fee demand and time-table picker follow automatically."
        action={
          <div className="flex flex-wrap items-center gap-2">
            {localChanges > 0 ? (
              <button
                type="button"
                className={SECONDARY_BUTTON}
                onClick={() => {
                  if (window.confirm("Undo locally added programmes and programme edits?")) {
                    reset();
                  }
                }}
              >
                Undo local changes
              </button>
            ) : null}
            <button type="button" className={PRIMARY_BUTTON} onClick={openAdd}>
              + Add programme
            </button>
          </div>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {programmes.map((dept) => (
            <article
              key={dept.id}
              className={cn(
                "rounded-md border border-line bg-surface",
                dept.isNew && "border-emerald-300",
              )}
            >
              <div className="flex items-start justify-between gap-2 border-b border-line bg-page px-3 py-2.5">
                <div>
                  <h3 className="text-sm font-semibold text-ink">{dept.shortName}</h3>
                  <p className="font-mono text-[11px] text-muted">{dept.code}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge tone="navy">Est. {dept.established}</Badge>
                  {dept.isNew ? <Badge tone="success">New</Badge> : null}
                </div>
              </div>

              <p className="px-3 pt-2 text-[12.5px] leading-5 text-ink">{dept.name}</p>
              <p className="px-3 pb-2 text-[11.5px] text-muted">{dept.duration}</p>

              <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 px-3 pb-3 text-xs">
                <div>
                  <dt className="text-[10.5px] tracking-wide text-muted uppercase">Semesters</dt>
                  <dd className="font-semibold text-ink">{dept.semesters}</dd>
                </div>
                <div>
                  <dt className="text-[10.5px] tracking-wide text-muted uppercase">Subjects</dt>
                  <dd className="font-semibold text-ink">{number(subjectCount(dept.id))}</dd>
                </div>
                <div>
                  <dt className="text-[10.5px] tracking-wide text-muted uppercase">Sections</dt>
                  <dd className="font-semibold text-ink">{number(sectionCount(dept.id))}</dd>
                </div>
                <div>
                  <dt className="text-[10.5px] tracking-wide text-muted uppercase">Students</dt>
                  <dd className="font-semibold text-ink">{number(studentCount(dept.id))}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[10.5px] tracking-wide text-muted uppercase">HOD</dt>
                  <dd className="text-ink">{dept.hod}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap gap-1.5 border-t border-line px-3 py-2">
                <button
                  type="button"
                  className="rounded border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-navy hover:bg-page"
                  onClick={() => openSubject(dept)}
                >
                  + Subject
                </button>
                <button
                  type="button"
                  className="rounded border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-ink hover:bg-page"
                  onClick={() => openEdit(dept)}
                >
                  Edit
                </button>
                <Link
                  href={`/admin/courses?dept=${dept.id}`}
                  className="rounded border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-ink hover:bg-page"
                >
                  Subjects
                </Link>
                <button
                  type="button"
                  className="ml-auto rounded border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                  onClick={() => {
                    if (
                      window.confirm(
                        `Remove ${dept.code} from the programme list? Student and subject records stay in this browser.`,
                      )
                    ) {
                      remove(dept.id);
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-3 rounded border border-line bg-page px-3 py-2 text-[11.5px] text-muted">
          Everything is stored in this browser. New programmes get Year 1–N × Section A/B classes, the
          subject basket opens on <strong className="text-ink">Courses &amp; Subjects</strong>, and the
          programme appears in the students form, fee desk and time table instantly.
        </p>
      </SectionCard>

      <div className="mt-5">
        <SectionCard
          title={`Sections (${classes.length})`}
          description="Class teacher, allotted lab and live attendance for every section."
          bodyClassName="px-0 py-0"
        >
          <DataTable
            columns={[
              { label: "Class" },
              { label: "Programme" },
              { label: "Year" },
              { label: "Section", align: "center" },
              { label: "Class Teacher" },
              { label: "Lab" },
              { label: "Strength", align: "right" },
              { label: "Attendance" },
            ]}
            rows={classes.map((cls) => {
              const attendance = classAttendance(cls.id);
              const strength =
                students.filter((student) => student.classId === cls.id && student.status !== "Passed out")
                  .length || cls.strength;
              return [
                <span key={`${cls.id}-label`} className="font-mono text-xs">
                  {cls.deptCode}-{cls.year}0{cls.section === "A" ? "1" : "2"}
                </span>,
                cls.deptName,
                { 1: "1st", 2: "2nd", 3: "3rd", 4: "4th" }[cls.year] ?? cls.year,
                cls.section,
                cls.classTeacher,
                <span key={`${cls.id}-room`} className="font-mono text-xs text-muted">
                  {cls.room}
                </span>,
                strength,
                <div key={`${cls.id}-att`} className="w-24">
                  <Progress value={attendance.percent} showLabel tone={attendance.percent >= 75 ? "success" : "warning"} />
                </div>,
              ];
            })}
          />
        </SectionCard>
      </div>

      <div className="mt-5">
        <SectionCard
          title={`Subject basket (${subjects.length})`}
          description="Every subject added here is listed on Courses & Subjects, the time table, marks entry and the exam schedule."
          bodyClassName="px-0 py-0"
          action={
            <Link
              href="/admin/courses"
              className="rounded border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-navy hover:bg-page"
            >
              Open subject register
            </Link>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-page text-[11px] tracking-wide text-muted uppercase">
                <tr>
                  <th className="px-3 py-2 font-semibold">Code</th>
                  <th className="px-3 py-2 font-semibold">Subject</th>
                  <th className="px-3 py-2 font-semibold">Programme</th>
                  <th className="px-3 py-2 font-semibold">Semester</th>
                  <th className="px-3 py-2 font-semibold">Credits</th>
                  <th className="px-3 py-2 font-semibold">Faculty</th>
                  <th className="px-3 py-2 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {subjects.map((subject) => {
                  const dept = programmes.find((item) => item.id === subject.deptId);
                  return (
                    <tr key={subject.id}>
                      <td className="px-3 py-1.5 font-mono text-[11px] text-ink">{subject.code}</td>
                      <td className="px-3 py-1.5 text-ink">{subject.name}</td>
                      <td className="px-3 py-1.5 text-muted">{dept?.code ?? subject.deptId}</td>
                      <td className="px-3 py-1.5 text-muted">Sem {subject.year * 2 - 1} / {subject.year * 2}</td>
                      <td className="px-3 py-1.5 text-muted">{subject.credits}</td>
                      <td className="px-3 py-1.5 text-muted">{subject.facultyName}</td>
                      <td className="px-3 py-1.5 text-right">
                        <button
                          type="button"
                          className="rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                          onClick={() => {
                            if (window.confirm(`Remove ${subject.code} — ${subject.name}?`)) {
                              deleteSubject(subject.id);
                            }
                          }}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>

      {programmeForm ? (
        <Modal
          title={programmeForm.id ? "Edit programme" : "Add programme"}
          description="Semesters drive promotion; sections are created for every year automatically."
          onClose={() => setProgrammeForm(null)}
          footer={
            <>
              <button type="button" className={SECONDARY_BUTTON} onClick={() => setProgrammeForm(null)}>
                Cancel
              </button>
              <button type="submit" form="programme-form" className={PRIMARY_BUTTON}>
                Save programme
              </button>
            </>
          }
        >
          <form id="programme-form" onSubmit={saveProgramme} className="grid gap-3 sm:grid-cols-2">
            <Field label="Programme code *" hint="Short code shown everywhere, e.g. BCA">
              <TextInput
                value={programmeForm.code}
                onChange={(event) =>
                  setProgrammeForm({ ...programmeForm, code: event.target.value.toUpperCase() })
                }
                placeholder="BSC"
              />
            </Field>
            <Field label="Short name" hint="Used on cards and badges">
              <TextInput
                value={programmeForm.shortName}
                onChange={(event) => setProgrammeForm({ ...programmeForm, shortName: event.target.value })}
                placeholder="B.Sc."
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Full name *">
                <TextInput
                  value={programmeForm.name}
                  onChange={(event) => setProgrammeForm({ ...programmeForm, name: event.target.value })}
                  placeholder="Bachelor of Science (Computer Science)"
                />
              </Field>
            </div>
            <Field label="Years *">
              <SelectInput
                value={programmeForm.years}
                onChange={(event) => {
                  const years = event.target.value;
                  setProgrammeForm({
                    ...programmeForm,
                    years,
                    semesters: String(Math.max(1, Number(years) * 2)),
                  });
                }}
              >
                {YEARS.map((value) => (
                  <option key={value} value={value}>
                    {value} {value === "1" ? "year" : "years"}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Semesters *" hint="Promotion stops after the last semester">
              <TextInput
                type="number"
                min={1}
                value={programmeForm.semesters}
                onChange={(event) => setProgrammeForm({ ...programmeForm, semesters: event.target.value })}
              />
            </Field>
            <Field label="Sanctioned intake">
              <TextInput
                type="number"
                value={programmeForm.intake}
                onChange={(event) => setProgrammeForm({ ...programmeForm, intake: event.target.value })}
              />
            </Field>
            <Field label="Established">
              <TextInput
                type="number"
                value={programmeForm.established}
                onChange={(event) => setProgrammeForm({ ...programmeForm, established: event.target.value })}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Head of programme">
                <TextInput
                  value={programmeForm.hod}
                  onChange={(event) => setProgrammeForm({ ...programmeForm, hod: event.target.value })}
                  placeholder="Prof. …"
                />
              </Field>
            </div>
            {error ? (
              <p className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 sm:col-span-2">
                {error}
              </p>
            ) : null}
            <p className="rounded border border-line bg-page px-3 py-2 text-[11.5px] text-muted sm:col-span-2">
              Duration: <strong className="text-ink">{durationLabel(
                Number(programmeForm.years) || 1,
                Number(programmeForm.semesters) || 1,
              )}</strong>{" "}
              · sections created: {Math.max(1, Number(programmeForm.years) || 1) * 2} (A and B).
            </p>
          </form>
        </Modal>
      ) : null}

      {subjectForm ? (
        <Modal
          title="Add subject"
          description={`${programmes.find((item) => item.id === subjectForm.deptId)?.name ?? ""}`}
          onClose={() => setSubjectForm(null)}
          footer={
            <>
              <button type="button" className={SECONDARY_BUTTON} onClick={() => setSubjectForm(null)}>
                Cancel
              </button>
              <button type="submit" form="subject-form" className={PRIMARY_BUTTON}>
                Add subject
              </button>
            </>
          }
        >
          <form id="subject-form" onSubmit={saveSubject} className="grid gap-3 sm:grid-cols-2">
            <Field label="Programme">
              <SelectInput value={subjectForm.deptId} disabled>
                {programmes
                  .filter((dept) => dept.id === subjectForm.deptId)
                  .map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.code} — {dept.name}
                    </option>
                  ))}
              </SelectInput>
            </Field>
            <Field label="Year / semester">
              <SelectInput
                value={subjectForm.year}
                onChange={(event) => {
                  const year = event.target.value;
                  const dept = programmes.find((item) => item.id === subjectForm.deptId);
                  setSubjectForm({
                    ...subjectForm,
                    year,
                    code: `${dept?.code ?? ""}-${year}0${subjectCount(subjectForm.deptId) + 1}`,
                  });
                }}
              >
                {YEARS.slice(0, Math.max(1, Number(programmes.find((d) => d.id === subjectForm.deptId)?.years) || 1)).map(
                  (value) => (
                    <option key={value} value={value}>
                      Year {value} · Sem {Number(value) * 2 - 1} &amp; {Number(value) * 2}
                    </option>
                  ),
                )}
              </SelectInput>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Subject name *">
                <TextInput
                  value={subjectForm.name}
                  onChange={(event) => setSubjectForm({ ...subjectForm, name: event.target.value })}
                  placeholder="Data Structures"
                />
              </Field>
            </div>
            <Field label="Subject code *" hint="Auto-suggested">
              <TextInput
                value={subjectForm.code}
                onChange={(event) =>
                  setSubjectForm({ ...subjectForm, code: event.target.value.toUpperCase() })
                }
              />
            </Field>
            <Field label="Credits">
              <SelectInput
                value={subjectForm.credits}
                onChange={(event) => setSubjectForm({ ...subjectForm, credits: event.target.value })}
              >
                {CREDITS.map((value) => (
                  <option key={value} value={value}>
                    {value} credits
                  </option>
                ))}
              </SelectInput>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Faculty allotment">
                <SelectInput
                  value={subjectForm.facultyId}
                  onChange={(event) => setSubjectForm({ ...subjectForm, facultyId: event.target.value })}
                >
                  <option value="">Not allotted</option>
                  {faculty.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </SelectInput>
              </Field>
            </div>
            {error ? (
              <p className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 sm:col-span-2">
                {error}
              </p>
            ) : null}
          </form>
        </Modal>
      ) : null}
    </>
  );
}
