"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, SectionCard, StatCard, cn } from "@/components/ui";
import {
  DANGER_BUTTON,
  Field,
  Modal,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  SelectInput,
  TextInput,
} from "@/components/records/form-kit";
import {
  applyPromotion,
  DEFAULT_RULES,
  nextSessionLabel,
  openNextSession,
  planStep,
  resetSession,
  setSessionLabel,
  undoLastRun,
  useAcademic,
  type DeptInfo,
  type PromotionRules,
  type PromotionRun,
  type StepMode,
} from "@/lib/academic";
import { FEES, getStudentAttendance, STUDENTS } from "@/lib/data";
import { mergeList, useRecords } from "@/lib/records";
import { number } from "@/lib/format";
import type { Student } from "@/lib/types";

const feeByStudent = new Map(FEES.map((fee) => [fee.studentId, fee]));
const PAGE_SIZE = 25;

const MODES: { value: StepMode; title: string; hint: string }[] = [
  {
    value: "semester",
    title: "Semester-wise",
    hint: "Sem 1 → 2 stays in the same session. Sem 2 → 3 opens the next session.",
  },
  {
    value: "year",
    title: "Year-wise",
    hint: "Whole year at once: Sem 1 → 3, Sem 3 → 5. Final year passes out.",
  },
];

function attendanceOf(student: Student): number {
  return Math.round(getStudentAttendance(student.id).percent * 10) / 10;
}

function dueOf(student: Student): number {
  return feeByStudent.get(student.id)?.due ?? 0;
}

export function PromotionConsole({
  actor,
  departments,
}: {
  actor: string;
  departments: DeptInfo[];
}) {
  const records = useRecords();
  const students = useMemo(() => mergeList<Student>(STUDENTS, records.students), [records.students]);
  const { state, canUndo } = useAcademic();

  const deptMap = useMemo(
    () => Object.fromEntries(departments.map((dept) => [dept.id, dept])) as Record<string, DeptInfo>,
    [departments],
  );

  const [mode, setMode] = useState<StepMode>("semester");
  const [rules, setRules] = useState<PromotionRules>(DEFAULT_RULES);
  const [query, setQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [semFilter, setSemFilter] = useState("");
  const [page, setPage] = useState(1);
  const [deselected, setDeselected] = useState<Record<string, true>>({});
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<PromotionRun | null>(null);
  const [correctSession, setCorrectSession] = useState("");

  const onRoll = useMemo(
    () => students.filter((student) => student.status !== "Passed out"),
    [students],
  );

  /** One step per student — the whole screen is built from this list. */
  const steps = useMemo(
    () =>
      onRoll.map((student) =>
        planStep({
          student,
          dept: deptMap[student.deptId],
          mode,
          rules,
          attendance: attendanceOf(student),
          due: dueOf(student),
        }),
      ),
    [onRoll, deptMap, mode, rules],
  );

  const stepById = useMemo(() => new Map(steps.map((step) => [step.student.id, step])), [steps]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return steps.filter(({ student }) => {
      if (deptFilter && student.deptId !== deptFilter) return false;
      if (semFilter && String(stepById.get(student.id)?.fromSem) !== semFilter) return false;
      if (!q) return true;
      return `${student.name} ${student.roll} ${student.deptCode}`.toLowerCase().includes(q);
    });
  }, [steps, stepById, query, deptFilter, semFilter]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const selectedSteps = steps.filter((step) => !deselected[step.student.id]);
  const movingSteps = selectedSteps.filter((step) => step.action !== "keep");
  const selectedHeld = selectedSteps.filter((step) => step.action === "keep" && step.notes.length > 0);

  const willPromote = movingSteps.filter((step) => step.action === "promote").length;
  const willGraduate = movingSteps.filter((step) => step.action === "graduate").length;
  const heldCount = new Set(selectedHeld.map((step) => step.student.id)).size;

  /** The selected students would cross into a new academic year. */
  const crossesYear =
    movingSteps.some((step) => step.action === "graduate") ||
    movingSteps.some((step) => !step.holdsSession);
  const nextSession = nextSessionLabel(state.currentSession);
  /** The current session has already been closed once — no second rollover. */
  const alreadyOpened = state.rolledFrom.includes(state.currentSession);
  /** The year was just opened and nothing has run in it yet. */
  const freshYear =
    state.sessionLog[0]?.to === state.currentSession &&
    !state.history.some((run) => run.fromSession === state.currentSession);
  const closeBlocked = alreadyOpened || freshYear;
  const closeButtonLabel = alreadyOpened
    ? `Open ${nextSession} again`
    : freshYear
      ? `Close ${state.currentSession} anyway`
      : `Close ${state.currentSession} → open ${nextSession}`;
  const studentsInNextYear = steps.some((step) => !step.holdsSession && step.action === "promote");

  function openSession(force = false) {
    if (
      typeof window !== "undefined" &&
      !window.confirm(
        force
          ? `Open ${nextSession} again? Only do this if you closed the year by mistake.`
          : `Close ${state.currentSession} and open ${nextSession}? Promoted students already sit in the next year — their records, fees and timetables stay as they are.`,
      )
    ) {
      return;
    }
    const opened = openNextSession({ actor, force });
    if (!opened) {
      window.alert(
        `Session ${state.currentSession} cannot move to ${nextSession} yet — promote the passing batch first, or use “Close ${state.currentSession} anyway”.`,
      );
      return;
    }
    setResult(null);
  }

  function undoLatest() {
    if (
      typeof window !== "undefined" &&
      !window.confirm("Undo the last promotion? Every student in that run goes back to their previous semester.")
    ) {
      return;
    }
    undoLastRun(resolveStudent);
    setResult(null);
    setDeselected({});
  }

  function resetEverything() {
    if (
      typeof window !== "undefined" &&
      !window.confirm(
        "Undo every promotion in the history, restore the students and set the session back to the seeded year?",
      )
    ) {
      return;
    }
    resetSession(resolveStudent);
    setResult(null);
    setDeselected({});
    setCorrectSession("");
  }

  function resolveStudent(id: string) {
    return students.find((student) => student.id === id);
  }

  const alumni = students.filter((student) => student.status === "Passed out").length;
  const allVisibleSelected = pageRows.every((step) => !deselected[step.student.id]);

  function toggle(studentId: string, next: boolean) {
    setDeselected((current) => {
      const copy = { ...current };
      if (next) delete copy[studentId];
      else copy[studentId] = true;
      return copy;
    });
  }

  function selectShown() {
    setDeselected((current) => {
      const copy = { ...current };
      for (const step of pageRows) delete copy[step.student.id];
      return copy;
    });
  }

  function selectEverything() {
    setDeselected({});
  }

  function clearSelection() {
    setDeselected(Object.fromEntries(onRoll.map((student) => [student.id, true as const])));
  }

  function run() {
    if (movingSteps.length === 0) return;
    const promotionRun = applyPromotion({
      steps: selectedSteps,
      fromSession: state.currentSession,
      actor,
      mode,
    });
    setResult(promotionRun);
    setConfirming(false);
    setDeselected({});
  }

  const semesterChoices = [
    ...new Set(steps.map((step) => step.fromSem)),
  ].sort((a, b) => a - b);

  return (
    <>
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Current session"
          value={state.currentSession}
          hint={
            alreadyOpened
              ? `${nextSession} is already opened from here`
              : freshYear
                ? `${state.currentSession} was just opened — promote, then close`
                : `Next session ${nextSession} opens only when you close this one`
          }
          accent="navy"
        />
        <StatCard
          label="Students on roll"
          value={number(onRoll.length)}
          hint={`${number(students.length)} total · ${number(alumni)} alumni`}
          accent="saffron"
        />
        <StatCard
          label="Selected to move"
          value={number(movingSteps.length)}
          hint={`${number(willPromote)} promoted · ${number(willGraduate)} pass out`}
          accent="green"
        />
        <StatCard
          label="Held back by rules"
          value={number(heldCount)}
          hint={rules.checkAttendance || rules.checkFees ? "Attendance / fee check is on" : "Rules are off — everyone moves"}
          accent={heldCount > 0 ? "danger" : "navy"}
        />
      </div>

      {/* Session rollover — the only place the session label moves */}
      <SectionCard
        title="Academic session"
        description="The session changes once, when you close the year. Promotion runs never touch it — so repeated promotions cannot push the year forward."
      >
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-page px-3 py-3">
          <div>
            <p className="flex flex-wrap items-center gap-2 text-sm text-ink">
              Running session <strong className="text-base">{state.currentSession}</strong>
              <Badge tone={alreadyOpened ? "warning" : "success"}>
                {alreadyOpened ? `${nextSession} already opened` : "Open"}
              </Badge>
            </p>
            <p className="mt-0.5 text-[11.5px] text-muted">
              {alreadyOpened
                ? `This year was closed once already and ${nextSession} is the live session — correct the label below if the office needs a different year.`
                : freshYear
                  ? `${state.currentSession} has only just been opened and no promotion has run in it. Promote the passing batch first, or close it anyway if the year is genuinely finished.`
                  : crossesYear || studentsInNextYear
                    ? `Students have already crossed into the next year. When the year is done, close ${state.currentSession} and open ${nextSession}.`
                    : `Close the year only after the final-semester students are passed out. The next label will be ${nextSession}.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={closeBlocked ? SECONDARY_BUTTON : PRIMARY_BUTTON}
              onClick={() => openSession(closeBlocked)}
            >
              {closeButtonLabel}
            </button>
          </div>
        </div>

        <details className="mt-3 rounded-md border border-line bg-surface px-3 py-2">
          <summary className="cursor-pointer text-[13px] font-semibold text-ink">
            Correct the session label or reopen a closed year
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <Field
              label="Session label"
              hint="Format like 2026–27. Use this when the office wants a different starting year."
            >
              <TextInput
                value={correctSession}
                placeholder={state.currentSession}
                onChange={(event) => setCorrectSession(event.target.value)}
              />
            </Field>
            <button
              type="button"
              className={SECONDARY_BUTTON}
              disabled={!correctSession.trim() || correctSession.trim() === state.currentSession}
              onClick={() => {
                setSessionLabel(correctSession.trim());
                setCorrectSession("");
                setResult(null);
              }}
            >
              Save label
            </button>
          </div>
          <p className="mt-2 text-[11.5px] text-muted">
            Changing the label does not move any student. It only relabels the year the office is
            working in.
          </p>
        </details>

        {state.sessionLog.length > 0 ? (
          <ul className="mt-3 divide-y divide-line text-sm">
            {state.sessionLog.slice(0, 5).map((event) => (
              <li key={event.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <p className="font-medium text-ink">
                  {event.from} → {event.to}
                </p>
                <p className="text-[11px] text-muted">
                  {event.at} · by {event.actor}
                </p>
              </li>
            ))}
          </ul>
        ) : null}
      </SectionCard>

      {/* One-click promotion */}
      <SectionCard
        title="Promote students"
        description="Everyone on roll is selected. Pick semester-wise or year-wise, then press the button — that's the whole promotion."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {MODES.map((item) => {
            const active = mode === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => {
                  setMode(item.value);
                  setPage(1);
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-md border px-3 py-2.5 text-left transition",
                  active
                    ? "border-navy bg-navy/5 ring-1 ring-navy/30"
                    : "border-line bg-surface hover:bg-page",
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-ink">{item.title}</span>
                  {active ? <Badge tone="info">Selected</Badge> : null}
                </span>
                <span className="mt-1 block text-[11.5px] leading-4 text-muted">{item.hint}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-page px-3 py-3">
          <div className="text-sm text-ink">
            <p>
              Session <strong>{state.currentSession}</strong>{" "}
              <span className="text-muted">
                (promotion never changes the session — you close the year yourself)
              </span>
            </p>
            <p className="mt-0.5 text-[11.5px] text-muted">
              {number(willPromote)} promoted · {number(willGraduate)} marked passed out
              {heldCount > 0 ? ` · ${number(heldCount)} stay back` : ""} · fees, attendance and marks
              stay on the same student record
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={SECONDARY_BUTTON}
              onClick={() => {
                setRules(DEFAULT_RULES);
                setDeselected({});
                setResult(null);
              }}
            >
              Reset
            </button>
            <button
              type="button"
              className={PRIMARY_BUTTON}
              disabled={movingSteps.length === 0}
              onClick={() => setConfirming(true)}
            >
              {movingSteps.length === 0
                ? "No student selected"
                : `Promote ${number(movingSteps.length)} students`}
            </button>
          </div>
        </div>

        <details className="mt-3 rounded-md border border-line bg-surface px-3 py-2">
          <summary className="cursor-pointer text-[13px] font-semibold text-ink">
            Optional rules — attendance and fee dues
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={rules.checkAttendance}
                onChange={(event) => setRules({ ...rules, checkAttendance: event.target.checked })}
              />
              Check attendance
            </label>
            <Field label="Minimum attendance %" hint="Used when the check is on">
              <TextInput
                type="number"
                min={0}
                max={100}
                value={rules.minAttendance}
                onChange={(event) =>
                  setRules({ ...rules, minAttendance: Number(event.target.value) || 0 })
                }
              />
            </Field>
            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={rules.checkFees}
                onChange={(event) => setRules({ ...rules, checkFees: event.target.checked })}
              />
              Hold students with fee dues
            </label>
          </div>
          <p className="mt-2 text-[11.5px] text-muted">
            With both switches off nothing is checked — the promotion is a single clean step for
            everyone selected.
          </p>
        </details>

        {result ? (
          <div className="mt-3 rounded border border-emerald-200 bg-emerald-50 px-3 py-3 text-sm text-emerald-800">
            <p className="font-semibold">
              Done — {number(result.promoted)} promoted, {number(result.graduated)} passed out · session{" "}
              {result.fromSession} is still open.
            </p>
            <p className="mt-1 text-[12.5px]">
              Students list, class allotment and fee demand already read the new semester. Passed-out
              students are in the{" "}
              <Link href="/admin/alumni" className="font-semibold underline">
                Alumni &amp; Certificates
              </Link>{" "}
              register with the session they left in, ready for TC / character certificates. The fee
              desk opens a fresh demand when a new session starts.
            </p>
          </div>
        ) : null}
      </SectionCard>

      {/* Student picker */}
      <SectionCard
        title={`Students (${number(visible.length)} shown)`}
        description="Untick anyone who should stay in the current semester. Search, programme and semester filters only change what you see."
        bodyClassName="px-0 py-0"
        action={
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button type="button" className={SECONDARY_BUTTON} onClick={selectEverything}>
              Select all
            </button>
            <button type="button" className={SECONDARY_BUTTON} onClick={selectShown}>
              Select page
            </button>
            <button type="button" className={SECONDARY_BUTTON} onClick={clearSelection}>
              Clear
            </button>
          </div>
        }
      >
        <div className="grid gap-2 border-b border-line px-4 py-3 sm:grid-cols-2 lg:grid-cols-4">
          <TextInput
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Search name or roll number"
          />
          <SelectInput
            value={deptFilter}
            onChange={(event) => {
              setDeptFilter(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All programmes</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.code} — {dept.name}
              </option>
            ))}
          </SelectInput>
          <SelectInput
            value={semFilter}
            onChange={(event) => {
              setSemFilter(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All semesters</option>
            {semesterChoices.map((semester) => (
              <option key={semester} value={semester}>
                Semester {semester}
              </option>
            ))}
          </SelectInput>
          <p className="self-center text-right text-xs text-muted">
            {number(selectedSteps.length)} of {number(onRoll.length)} selected
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-page text-[11px] tracking-wide text-muted uppercase">
              <tr>
                <th className="px-3 py-2">
                  <input
                    type="checkbox"
                    aria-label="Select this page"
                    checked={allVisibleSelected}
                    onChange={(event) =>
                      event.target.checked
                        ? selectShown()
                        : pageRows.forEach((step) => toggle(step.student.id, false))
                    }
                  />
                </th>
                <th className="px-3 py-2 font-semibold">Student</th>
                <th className="px-3 py-2 font-semibold">Programme</th>
                <th className="px-3 py-2 font-semibold">Now</th>
                <th className="px-3 py-2 font-semibold">After promotion</th>
                <th className="px-3 py-2 font-semibold">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {pageRows.map((step) => {
                const checked = !deselected[step.student.id];
                const disabled = step.action === "keep";
                return (
                  <tr
                    key={step.student.id}
                    className={cn(!checked && "bg-page/60", disabled && "opacity-80")}
                  >
                    <td className="px-3 py-2">
                      <input
                        type="checkbox"
                        checked={checked && !disabled}
                        disabled={disabled}
                        onChange={(event) => toggle(step.student.id, event.target.checked)}
                        aria-label={`Promote ${step.student.name}`}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <p className="font-medium text-ink">{step.student.name}</p>
                      <p className="font-mono text-[11px] text-muted">
                        {step.student.roll} · Sec {step.student.section}
                      </p>
                    </td>
                    <td className="px-3 py-2 text-ink">{step.student.deptCode}</td>
                    <td className="px-3 py-2 text-muted">
                      Sem {step.fromSem} · Year {step.fromYear}
                    </td>
                    <td className="px-3 py-2">
                      {step.action === "graduate" ? (
                        <Badge tone="navy">Passed out</Badge>
                      ) : step.action === "keep" ? (
                        <Badge tone="warning">Stays back</Badge>
                      ) : (
                        <span className="text-ink">
                          Sem {step.toSem} · Year {step.toYear}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-[11.5px] text-muted">
                      {step.notes.length > 0 ? (
                        <span className="text-rose-700">{step.notes.join(" · ")}</span>
                      ) : step.holdsSession ? (
                        "Session stays"
                      ) : (
                        "New session"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {visible.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-muted">
            No student matches this filter. Clear the search to see everyone.
          </p>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2.5 text-xs text-muted">
            <span>
              Page {currentPage} of {totalPages} · {number(visible.length)} students
            </span>
            <span className="flex gap-2">
              <button
                type="button"
                className={SECONDARY_BUTTON}
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className={SECONDARY_BUTTON}
                disabled={currentPage >= totalPages}
                onClick={() => setPage(currentPage + 1)}
              >
                Next
              </button>
            </span>
          </div>
        )}
      </SectionCard>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard
          title={`Alumni register (${number(alumni)})`}
          description="Passed-out students keep their roll number, marks and receipts — and are listed in Alumni & Certificates."
          action={
            <Link
              href="/admin/alumni"
              className="rounded border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-navy hover:bg-page"
            >
              Open register
            </Link>
          }
        >
          {alumni === 0 ? (
            <p className="text-sm text-muted">
              No student has passed out yet. Final-semester students appear here after a promotion.
            </p>
          ) : (
            <ul className="max-h-72 divide-y divide-line overflow-y-auto text-sm">
              {students
                .filter((student) => student.status === "Passed out")
                .slice(0, 50)
                .map((student) => (
                  <li key={student.id} className="flex items-center justify-between gap-2 py-1.5">
                    <span className="text-ink">{student.name}</span>
                    <span className="font-mono text-[11px] text-muted">
                      {student.roll} · {student.deptCode} ·{" "}
                      {student.passOutSession ? `left ${student.passOutSession}` : "left in this session"}
                    </span>
                  </li>
                ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Promotion history"
          description="Last 25 runs — stored in this browser"
          action={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className={SECONDARY_BUTTON}
                disabled={!canUndo}
                onClick={undoLatest}
              >
                Undo last promotion
              </button>
              <button type="button" className={DANGER_BUTTON} onClick={resetEverything}>
                Reset session
              </button>
            </div>
          }
        >
          {state.history.length === 0 ? (
            <p className="text-sm text-muted">No promotion has been run yet.</p>
          ) : (
            <ul className="divide-y divide-line text-sm">
              {state.history.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <div>
                    <p className="font-medium text-ink">
                      Promotion run
                      <span className="ml-2 text-[11px] font-normal text-muted">
                        {item.mode === "semester" ? "semester-wise" : "year-wise"} · session{" "}
                        {item.fromSession}
                        {item.crossesYear ? ` · crossed into ${nextSessionLabel(item.fromSession)}` : ""}
                      </span>
                    </p>
                    <p className="text-[11px] text-muted">
                      {item.at} · by {item.actor}
                    </p>
                  </div>
                  <p className="text-xs text-muted">
                    {number(item.promoted)} promoted · {number(item.graduated)} passed out
                    {item.retained > 0 ? ` · ${number(item.retained)} held back` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      {confirming ? (
        <Modal
          title="Confirm promotion"
          description={`${MODES.find((item) => item.value === mode)?.title} · session ${state.currentSession} stays`}
          onClose={() => setConfirming(false)}
          footer={
            <>
              <button type="button" className={SECONDARY_BUTTON} onClick={() => setConfirming(false)}>
                Cancel
              </button>
              <button type="button" className={PRIMARY_BUTTON} onClick={run}>
                Yes, promote {number(movingSteps.length)} students
              </button>
            </>
          }
        >
          <ul className="space-y-1.5 text-sm text-ink">
            <li>
              <strong>{number(willPromote)}</strong> students move to the next semester
            </li>
            <li>
              <strong>{number(willGraduate)}</strong> final-semester students are marked{" "}
              <strong>Passed out</strong>
            </li>
            {heldCount > 0 ? (
              <li className="text-rose-700">
                <strong>{number(heldCount)}</strong> students stay back because of the attendance /
                fee rules
              </li>
            ) : null}
            <li>
              Session stays <strong>{state.currentSession}</strong>
              {crossesYear ? (
                <>
                  {" "}
                  — students cross into the next year, so{" "}
                  <strong>{nextSession}</strong> can be opened next
                </>
              ) : (
                " (mid-year semester step)"
              )}
            </li>
          </ul>
          <p className="mt-3 rounded border border-line bg-page px-3 py-2 text-[11.5px] text-muted">
            Roll numbers, admission year, attendance, marks and fee receipts stay on the same
            student record. Changed your mind? <strong className="text-ink">Undo last promotion</strong>{" "}
            in the session card puts every student back.
          </p>
        </Modal>
      ) : null}
    </>
  );
}
