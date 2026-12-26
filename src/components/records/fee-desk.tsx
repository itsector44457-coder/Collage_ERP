"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, SectionCard, StatCard, statusTone } from "@/components/ui";
import {
  Field,
  Modal,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  SelectInput,
  TextArea,
  TextInput,
} from "@/components/records/form-kit";
import { PrintButton } from "@/components/print-button";
import { useAcademic } from "@/lib/academic";
import {
  collectPayment,
  feeAccount,
  PAYMENT_MODES,
  removePayment,
  SEED_SESSION,
  useFeeStore,
  type FeePayment,
} from "@/lib/fees";
import { inr, number, prettyDate } from "@/lib/format";
import { useProgrammes } from "@/lib/programmes";
import { mergeList, useRecords } from "@/lib/records";
import type { FeeRecord, Student } from "@/lib/types";

export interface FeeDeskRow {
  student: Student;
  base: FeeRecord;
}

const PAGE_SIZE = 25;

export function FeeDesk({ baseRows, actor }: { baseRows: FeeDeskRow[]; actor: string }) {
  // Live programme list so a newly added programme is billable too.
  const { programmes } = useProgrammes();
  const departments = programmes.map((dept) => ({ id: dept.id, code: dept.code }));
  const records = useRecords();
  const { state: academic } = useAcademic();
  const session = academic.currentSession;
  const { paymentsFor, entries } = useFeeStore();

  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("");
  const [status, setStatus] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [collecting, setCollecting] = useState<{ student: Student; due: number; account: ReturnType<typeof feeAccount> } | null>(null);
  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState<string>(PAYMENT_MODES[0]);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<{ payment: FeePayment; student: Student; balance: number; total: number } | null>(null);

  const baseById = useMemo(() => new Map(baseRows.map((row) => [row.base.studentId, row.base])), [baseRows]);
  const studentBase = useMemo(() => baseRows.map((row) => row.student), [baseRows]);

  const allStudents = useMemo(
    () => mergeList<Student>(studentBase, records.students),
    [studentBase, records.students],
  );
  // Passed-out students are alumni: their receipts stay on record, but the new
  // session opens no demand for them.
  const alumniCount = allStudents.filter((student) => student.status === "Passed out").length;
  const students = useMemo(
    () => allStudents.filter((student) => student.status !== "Passed out"),
    [allStudents],
  );

  const accounts = useMemo(
    () =>
      students.map((student) => {
        const account = feeAccount({
          base: baseById.get(student.id),
          payments: paymentsFor(student.id, session),
          session,
        });
        return { student, account };
      }),
    [students, baseById, paymentsFor, session],
  );

  const filtered = accounts.filter(({ student, account }) => {
    if (dept && student.deptId !== dept) return false;
    if (status && account.status !== status) return false;
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return `${student.name} ${student.roll} ${student.deptCode} ${student.year}`.toLowerCase().includes(q);
  });

  const billed = accounts.reduce((sum, row) => sum + row.account.total, 0);
  const collected = accounts.reduce((sum, row) => sum + row.account.paid, 0);
  const outstanding = accounts.reduce((sum, row) => sum + row.account.due, 0);
  const defaulters = accounts.filter((row) => row.account.due > 0).length;
  const rate = billed === 0 ? 0 : Math.round((collected / billed) * 1000) / 10;

  const sessionPayments = entries
    .filter((entry) => entry.payment.session === session)
    .sort((a, b) => b.payment.date.localeCompare(a.payment.date));
  const today = new Date().toISOString().slice(0, 10);
  const todayTotal = sessionPayments
    .filter((entry) => entry.payment.date === today)
    .reduce((sum, entry) => sum + entry.payment.amount, 0);

  function openCollect(student: Student, account: ReturnType<typeof feeAccount>) {
    setCollecting({ student, due: account.due, account });
    setAmount(String(account.due));
    setMode(PAYMENT_MODES[0]);
    setNote("");
    setError("");
  }

  function submitCollect() {
    if (!collecting) return;
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }
    if (value > collecting.due) {
      setError(`Amount cannot be more than the outstanding balance (${inr(collecting.due)}).`);
      return;
    }
    const payment = collectPayment({
      studentId: collecting.student.id,
      amount: value,
      mode,
      session,
      note,
      by: actor,
    });
    setReceipt({
      payment,
      student: collecting.student,
      balance: collecting.account.due - value,
      total: collecting.account.total,
    });
    setCollecting(null);
  }

  return (
    <>
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={`Demand · ${session}`}
          value={inr(billed)}
          hint={`${number(accounts.length)} students · ${inr(billed / Math.max(1, accounts.length))} each`}
        />
        <StatCard
          label="Collected"
          value={inr(collected)}
          accent="green"
          hint={`${rate}% of demand · ${inr(todayTotal)} today`}
        />
        <StatCard
          label="Outstanding"
          value={inr(outstanding)}
          accent="danger"
          hint={`${number(defaulters)} students with dues`}
        />
        <StatCard
          label="Receipts this session"
          value={number(sessionPayments.length)}
          accent="saffron"
          hint={session === SEED_SESSION ? "Includes seeded demo receipts" : `New session · seeded ledger closed`}
        />
      </div>

      <SectionCard
        title="Fee collection desk"
        description={
          session === SEED_SESSION
            ? `Collecting against the ${session} demand. Payments are instant and printable.`
            : `Session ${session} — fresh all-inclusive demand of ${inr(billed / Math.max(1, accounts.length))} per student. Receipts from ${SEED_SESSION} stay in history but are not counted.`
        }
        bodyClassName="px-0 py-0"
        action={
          alumniCount > 0 ? (
            <Link
              href="/admin/alumni"
              className="rounded border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-navy hover:bg-page"
            >
              {number(alumniCount)} alumni · no current demand
            </Link>
          ) : undefined
        }
      >
        <div className="grid gap-3 border-b border-line bg-page px-4 py-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Search">
            <TextInput
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Name, roll number or programme"
            />
          </Field>
          <Field label="Programme">
            <SelectInput value={dept} onChange={(event) => setDept(event.target.value)}>
              <option value="">All programmes</option>
              {departments.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.code}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Status">
            <SelectInput value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="">All statuses</option>
              <option value="Paid">Paid</option>
              <option value="Partial">Partial</option>
              <option value="Pending">Pending</option>
              <option value="Overdue">Overdue</option>
            </SelectInput>
          </Field>
          <div className="flex items-end gap-2">
            <button
              type="button"
              className={SECONDARY_BUTTON}
              onClick={() => {
                setQuery("");
                setDept("");
                setStatus("");
              }}
            >
              Clear
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-page text-[11px] tracking-wide text-muted uppercase">
              <tr>
                <th className="px-4 py-2 font-semibold">Roll no.</th>
                <th className="px-4 py-2 font-semibold">Student</th>
                <th className="px-4 py-2 font-semibold">Class</th>
                <th className="px-4 py-2 text-right font-semibold">Demand</th>
                <th className="px-4 py-2 text-right font-semibold">Paid</th>
                <th className="px-4 py-2 text-right font-semibold">Due</th>
                <th className="px-4 py-2 font-semibold">Status</th>
                <th className="px-4 py-2 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.slice(0, limit).map(({ student, account }) => (
                <tr key={student.id}>
                  <td className="px-4 py-2 font-mono text-xs text-ink">{student.roll}</td>
                  <td className="px-4 py-2 text-ink">
                    {student.name}
                    <span className="block text-[11px] text-muted">{student.deptCode}</span>
                  </td>
                  <td className="px-4 py-2 text-muted">
                    Year {student.year} · {student.section}
                  </td>
                  <td className="px-4 py-2 text-right text-ink">{inr(account.total)}</td>
                  <td className="px-4 py-2 text-right text-emerald-700">{inr(account.paid)}</td>
                  <td className={`px-4 py-2 text-right ${account.due > 0 ? "text-rose-700" : "text-muted"}`}>
                    {inr(account.due)}
                  </td>
                  <td className="px-4 py-2">
                    <Badge tone={statusTone(account.status)}>{account.status}</Badge>
                  </td>
                  <td className="px-4 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => openCollect(student, account)}
                      disabled={account.due <= 0}
                      className="rounded border border-line bg-surface px-2 py-1 text-xs font-semibold text-navy hover:bg-page disabled:cursor-not-allowed disabled:text-muted"
                    >
                      {account.due > 0 ? "Collect" : "Cleared"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-muted">No student matches these filters.</p>
        ) : null}
        {filtered.length > limit ? (
          <div className="border-t border-line px-4 py-2 text-center">
            <button type="button" className={SECONDARY_BUTTON} onClick={() => setLimit(limit + PAGE_SIZE)}>
              Show {Math.min(PAGE_SIZE, filtered.length - limit)} more
            </button>
          </div>
        ) : null}
      </SectionCard>

      <SectionCard
        title={`Collections in ${session} (${number(sessionPayments.length)})`}
        description="Every payment recorded on this desk or on the student portal, newest first."
      >
        {sessionPayments.length === 0 ? (
          <p className="text-sm text-muted">
            No payment recorded yet in this session. Use <strong className="text-ink">Collect</strong> in the
            table above.
          </p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {sessionPayments.slice(0, 12).map(({ studentId, payment }) => {
              const student = students.find((item) => item.id === studentId);
              return (
                <li key={payment.ref} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <div>
                    <p className="font-medium text-ink">
                      {inr(payment.amount)}{" "}
                      <span className="text-xs text-muted">
                        · {payment.mode} · {payment.ref}
                      </span>
                    </p>
                    <p className="text-[11px] text-muted">
                      {prettyDate(payment.date)} · {student?.name ?? "Student"}{" "}
                      {student ? `(${student.roll})` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="rounded border border-line bg-surface px-2 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                    onClick={() => removePayment(studentId, payment.ref)}
                  >
                    Delete
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </SectionCard>

      {collecting ? (
        <Modal
          title={`Collect fee — ${collecting.student.name}`}
          description={`${collecting.student.roll} · ${collecting.student.deptCode} Year ${collecting.student.year} · balance ${inr(collecting.due)}`}
          onClose={() => setCollecting(null)}
          footer={
            <>
              <button type="button" className={SECONDARY_BUTTON} onClick={() => setCollecting(null)}>
                Cancel
              </button>
              <button type="button" className={PRIMARY_BUTTON} onClick={submitCollect}>
                Receive payment
              </button>
            </>
          }
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Amount" hint={`Maximum ${inr(collecting.due)}`}>
              <TextInput
                type="number"
                min={1}
                max={collecting.due}
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </Field>
            <Field label="Mode">
              <SelectInput value={mode} onChange={(event) => setMode(event.target.value)}>
                {PAYMENT_MODES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Note" className="sm:col-span-2" hint="Optional — printed on the receipt">
              <TextArea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Second instalment" />
            </Field>
          </div>
          {error ? <p className="mt-2 text-xs font-medium text-rose-700">{error}</p> : null}
        </Modal>
      ) : null}

      {receipt ? (
        <Modal
          title="Payment received"
          description="Hand this receipt to the student — print or note the reference number."
          onClose={() => setReceipt(null)}
          footer={
            <>
              <PrintButton label="Print receipt" />
              <button type="button" className={PRIMARY_BUTTON} onClick={() => setReceipt(null)}>
                Done
              </button>
            </>
          }
        >
          <div className="print-receipt rounded border border-line bg-white p-4">
            <div className="flex items-start justify-between gap-3 border-b border-line pb-2">
              <div>
                <p className="font-serif text-base font-bold text-ink">Grafix Institute, Guna</p>
                <p className="text-[11px] text-muted">Fee receipt · Session {receipt.payment.session}</p>
              </div>
              <p className="font-mono text-xs text-ink">{receipt.payment.ref}</p>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div>
                <dt className="text-[11px] uppercase text-muted">Student</dt>
                <dd className="text-ink">{receipt.student.name}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase text-muted">Roll number</dt>
                <dd className="text-ink">{receipt.student.roll}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase text-muted">Class</dt>
                <dd className="text-ink">
                  {receipt.student.deptCode} · Year {receipt.student.year} · {receipt.student.section}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase text-muted">Date</dt>
                <dd className="text-ink">{prettyDate(receipt.payment.date)}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase text-muted">Amount received</dt>
                <dd className="text-base font-semibold text-ink">{inr(receipt.payment.amount)}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase text-muted">Balance after payment</dt>
                <dd className="text-ink">{inr(receipt.balance)}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase text-muted">Mode</dt>
                <dd className="text-ink">{receipt.payment.mode}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase text-muted">Received by</dt>
                <dd className="text-ink">{receipt.payment.by ?? "Accounts desk"}</dd>
              </div>
            </dl>
            {receipt.payment.note ? (
              <p className="mt-2 text-xs text-muted">Note: {receipt.payment.note}</p>
            ) : null}
            <p className="mt-3 border-t border-line pt-2 text-[10px] text-muted">
              Computer-generated receipt · {SEED_SESSION} and later sessions are kept separately.
            </p>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
