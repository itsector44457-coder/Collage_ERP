"use client";

import { useMemo, useState } from "react";
import { Badge, Progress, SectionCard, StatCard } from "@/components/ui";
import {
  DANGER_BUTTON,
  Field,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  SelectInput,
  TextInput,
} from "@/components/records/form-kit";
import {
  applyPromotion,
  buildPromotionPlan,
  DEFAULT_OPTIONS,
  groupPlan,
  nextSessionLabel,
  useAcademic,
  type PromotionOptions,
  type PromotionRow,
} from "@/lib/academic";
import { DEPARTMENTS, FEES, getStudentAttendance, STUDENTS } from "@/lib/data";
import { mergeList, useRecords } from "@/lib/records";
import { number } from "@/lib/format";
import type { Student } from "@/lib/types";

const feeByStudent = new Map(FEES.map((fee) => [fee.studentId, fee]));

const deptYears = Object.fromEntries(DEPARTMENTS.map((dept) => [dept.id, dept.years])) as Record<string, number>;

function attendanceOf(student: Student): number {
  return getStudentAttendance(student.id).percent;
}

function dueOf(student: Student): number {
  return feeByStudent.get(student.id)?.due ?? 0;
}

export function PromotionConsole({ actor }: { actor: string }) {
  const records = useRecords();
  const students = useMemo(() => mergeList<Student>(STUDENTS, records.students), [records.students]);
  const { state, reset } = useAcademic();

  const [options, setOptions] = useState<PromotionOptions>(DEFAULT_OPTIONS);
  const [skipped, setSkipped] = useState<Record<string, boolean>>({});
  const [forced, setForced] = useState<Record<string, boolean>>({});
  const [groupFilter, setGroupFilter] = useState("");
  const [result, setResult] = useState<{ run: ReturnType<typeof applyPromotion> } | null>(null);

  const plan = useMemo(
    () =>
      buildPromotionPlan({
        students,
        deptYears,
        attendanceOf,
        dueOf,
        options,
      }),
    [students, options],
  );

  const groups = useMemo(() => groupPlan(plan), [plan]);
  const filteredGroups = groupFilter ? groups.filter((group) => group.deptId === groupFilter) : groups;

  const alumni = students.filter((student) => student.status === "Passed out").length;
  const activeStudents = students.filter((student) => student.status !== "Passed out");

  /** Rows that will actually be applied on Run. */
  const selectedRows = useMemo(() => {
    const rows: PromotionRow[] = [];
    for (const group of groups) {
      if (skipped[group.key]) continue;
      for (const row of group.rows) {
        if (row.eligible) {
          rows.push(row);
          continue;
        }
        if (forced[row.student.id] && row.action === "retain") {
          const isFinalYear = row.fromYear >= (deptYears[row.student.deptId] ?? 3);
          if (isFinalYear && !options.graduateFinalYear) continue;
          rows.push({
            ...row,
            eligible: true,
            action: isFinalYear ? "graduate" : "promote",
            toYear: isFinalYear ? row.fromYear : row.fromYear + 1,
            reason: "Included by the office despite a pending check",
          });
        }
      }
    }
    return rows;
  }, [groups, skipped, forced, options.graduateFinalYear]);

  const selectedIds = new Set(selectedRows.map((row) => row.student.id));
  const retainedRows = plan.filter((row) => !selectedIds.has(row.student.id));

  const planned = {
    promote: selectedRows.filter((row) => row.action === "promote").length,
    graduate: selectedRows.filter((row) => row.action === "graduate").length,
    retained: retainedRows.length,
  };

  const exceptions = plan.filter((row) => !row.eligible);
  const nextSession = nextSessionLabel(state.currentSession);

  function run() {
    if (selectedRows.length === 0) return;
    const confirmText = `Promote ${planned.promote} students, graduate ${planned.graduate} and retain ${planned.retained}? The session will move from ${state.currentSession} to ${nextSession}.`;
    if (typeof window !== "undefined" && !window.confirm(confirmText)) return;
    const run = applyPromotion({
      promotionRows: selectedRows,
      retainedRows,
      fromSession: state.currentSession,
      actor,
    });
    setResult({ run });
    setSkipped({});
    setForced({});
  }

  return (
    <>
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Current session"
          value={state.currentSession}
          hint={`Next session ${nextSession}`}
          accent="navy"
        />
        <StatCard
          label="Students on roll"
          value={number(activeStudents.length)}
          hint="Across all programmes and years"
          accent="saffron"
        />
        <StatCard
          label="Graduating this run"
          value={number(planned.graduate)}
          hint={`${number(plan.filter((row) => row.action === "graduate").length)} final-year students in plan`}
          accent="green"
        />
        <StatCard
          label="Retained / alumni"
          value={`${number(planned.retained)} / ${number(alumni)}`}
          hint="Retained this run / passed out so far"
          accent="danger"
        />
      </div>

      <SectionCard
        title="Promotion rules"
        description="Attendance and fee checks decide who moves up. Final-year students are marked passed out instead of being promoted."
        action={
          <button
            type="button"
            className={SECONDARY_BUTTON}
            onClick={() => {
              setOptions(DEFAULT_OPTIONS);
              setSkipped({});
              setForced({});
              setResult(null);
            }}
          >
            Reset rules
          </button>
        }
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Minimum attendance %" hint="Students below this are retained">
            <TextInput
              type="number"
              min={0}
              max={100}
              value={options.minAttendance}
              onChange={(event) =>
                setOptions({ ...options, minAttendance: Number(event.target.value) || 0 })
              }
            />
          </Field>
          <Field label="Programme filter" hint="Narrows the preview table only">
            <SelectInput
              value={groupFilter}
              onChange={(event) => setGroupFilter(event.target.value)}
            >
              <option value="">All programmes</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.code} — {dept.name}
                </option>
              ))}
            </SelectInput>
          </Field>
          <div className="flex flex-col justify-end gap-2 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={options.requireFees}
                onChange={(event) => setOptions({ ...options, requireFees: event.target.checked })}
              />
              Hold promotion until fee dues are cleared
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={options.graduateFinalYear}
                onChange={(event) =>
                  setOptions({ ...options, graduateFinalYear: event.target.checked })
                }
              />
              Mark final-year students as passed out
            </label>
          </div>
        </div>
        <p className="mt-3 rounded border border-line bg-page px-3 py-2 text-xs text-muted">
          Roll numbers and admission year never change. Attendance registers, marks and fee
          receipts stay attached to the same student record after promotion.
        </p>
      </SectionCard>

      <SectionCard
        title={`Promotion preview (${number(plan.length)} students)`}
        description="Uncheck a section to leave it out of this run. Students flagged below are retained unless you include them."
        bodyClassName="px-0 py-0"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-page text-[11px] tracking-wide text-muted uppercase">
              <tr>
                <th className="px-4 py-2 font-semibold">Include</th>
                <th className="px-4 py-2 font-semibold">Programme</th>
                <th className="px-4 py-2 font-semibold">Year</th>
                <th className="px-4 py-2 text-right font-semibold">Students</th>
                <th className="px-4 py-2 text-right font-semibold">Eligible</th>
                <th className="px-4 py-2 text-right font-semibold">Held back</th>
                <th className="px-4 py-2 font-semibold">Action</th>
                <th className="px-4 py-2 font-semibold">Avg. attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredGroups.map((group) => {
                const eligible = group.rows.filter((row) => row.eligible).length;
                const avg =
                  group.rows.reduce((sum, row) => sum + row.attendance, 0) /
                  Math.max(1, group.rows.length);
                return (
                  <tr key={group.key}>
                    <td className="px-4 py-2">
                      <input
                        type="checkbox"
                        checked={!skipped[group.key]}
                        onChange={(event) =>
                          setSkipped((current) => ({ ...current, [group.key]: !event.target.checked }))
                        }
                        aria-label={`Include ${group.deptName} year ${group.year}`}
                      />
                    </td>
                    <td className="px-4 py-2 text-ink">{group.deptName}</td>
                    <td className="px-4 py-2 text-ink">Year {group.year}</td>
                    <td className="px-4 py-2 text-right text-ink">{number(group.rows.length)}</td>
                    <td className="px-4 py-2 text-right text-emerald-700">{number(eligible)}</td>
                    <td className="px-4 py-2 text-right text-rose-700">
                      {number(group.rows.length - eligible)}
                    </td>
                    <td className="px-4 py-2">
                      <Badge tone={group.action === "graduate" ? "info" : "success"}>
                        {group.action === "graduate" ? "Pass out" : `To year ${group.year + 1}`}
                      </Badge>
                    </td>
                    <td className="px-4 py-2">
                      <Progress value={Math.round(avg)} showLabel tone={avg >= options.minAttendance ? "success" : "warning"} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredGroups.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-muted">No students in this programme.</p>
        ) : null}
      </SectionCard>

      <SectionCard
        title={`Held-back students (${number(exceptions.length)})`}
        description="These students do not move up unless you tick Include anyway. Reasons are shown per student."
      >
        {exceptions.length === 0 ? (
          <p className="text-sm text-emerald-700">
            Every student clears the attendance and fee checks — the whole session can move up.
          </p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {exceptions.slice(0, 40).map((row) => (
              <li key={row.student.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <div>
                  <p className="font-medium text-ink">
                    {row.student.name}{" "}
                    <span className="text-xs text-muted">· {row.student.roll} · Year {row.fromYear}</span>
                  </p>
                  <p className="text-[11px] text-rose-700">{row.reason}</p>
                </div>
                <label className="flex items-center gap-2 text-xs text-ink">
                  <input
                    type="checkbox"
                    checked={Boolean(forced[row.student.id])}
                    onChange={(event) =>
                      setForced((current) => ({ ...current, [row.student.id]: event.target.checked }))
                    }
                  />
                  Include anyway
                </label>
              </li>
            ))}
          </ul>
        )}
        {exceptions.length > 40 ? (
          <p className="mt-2 text-xs text-muted">Showing the first 40 of {exceptions.length}.</p>
        ) : null}
      </SectionCard>

      <SectionCard
        title="Run promotion"
        description={`${number(planned.promote)} promotions · ${number(planned.graduate)} pass-outs · ${number(planned.retained)} retained`}
        action={
          <button
            type="button"
            onClick={run}
            className={PRIMARY_BUTTON}
            disabled={selectedRows.length === 0}
          >
            {selectedRows.length === 0
              ? "Nothing selected"
              : `Promote ${number(selectedRows.length)} students`}
          </button>
        }
      >
        {result ? (
          <div className="rounded border border-emerald-200 bg-emerald-50 px-3 py-3 text-sm text-emerald-800">
            <p className="font-semibold">
              Session {result.run.fromSession} closed — {result.run.toSession} started.
            </p>
            <p className="mt-1">
              {number(result.run.promoted)} students promoted · {number(result.run.graduated)} marked
              passed out · {number(result.run.retained)} retained. The students list and class allotment now read the new year; fee receipts and
              attendance history stay attached to the same record, and the Fee Collection desk
              opens a fresh {result.run.toSession} demand for every promoted student.
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted">
            Nothing changes until you run the promotion. A confirmation dialog shows the exact
            numbers before anything is written.
          </p>
        )}
      </SectionCard>

      <SectionCard
        title={`Alumni register (${number(alumni)})`}
        description="Students marked passed out keep their roll number, attendance history and fee receipts."
      >
        {alumni === 0 ? (
          <p className="text-sm text-muted">
            No student has passed out yet. Graduating students appear here after a promotion run.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-page text-[11px] tracking-wide text-muted uppercase">
                <tr>
                  <th className="px-3 py-2 font-semibold">Roll no.</th>
                  <th className="px-3 py-2 font-semibold">Name</th>
                  <th className="px-3 py-2 font-semibold">Programme</th>
                  <th className="px-3 py-2 font-semibold">Admitted</th>
                  <th className="px-3 py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {students
                  .filter((student) => student.status === "Passed out")
                  .slice(0, 50)
                  .map((student) => (
                    <tr key={student.id}>
                      <td className="px-3 py-2 font-mono text-xs text-ink">{student.roll}</td>
                      <td className="px-3 py-2 text-ink">{student.name}</td>
                      <td className="px-3 py-2 text-muted">{student.deptCode}</td>
                      <td className="px-3 py-2 text-muted">{student.admissionYear}</td>
                      <td className="px-3 py-2">
                        <Badge tone="navy">Passed out</Badge>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
            {alumni > 50 ? (
              <p className="px-3 py-2 text-xs text-muted">Showing the first 50 of {alumni}.</p>
            ) : null}
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Promotion history"
        description="Last 25 runs — stored in this browser"
        action={
          <button
            type="button"
            className={DANGER_BUTTON}
            onClick={() => {
              if (typeof window !== "undefined" && window.confirm("Reset the session and clear promotion history?")) {
                reset();
                setResult(null);
              }
            }}
          >
            Reset session
          </button>
        }
      >
        {state.history.length === 0 ? (
          <p className="text-sm text-muted">No promotion has been run yet.</p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {state.history.map((run) => (
              <li key={run.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <div>
                  <p className="font-medium text-ink">
                    {run.fromSession} → {run.toSession}
                  </p>
                  <p className="text-[11px] text-muted">
                    {run.at} · by {run.actor}
                  </p>
                </div>
                <p className="text-xs text-muted">
                  {number(run.promoted)} promoted · {number(run.graduated)} passed out ·{" "}
                  {number(run.retained)} retained
                </p>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </>
  );
}
