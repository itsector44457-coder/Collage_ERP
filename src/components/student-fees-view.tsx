"use client";

import { FeePayment } from "@/components/fee-payment";
import { FeeReceiptButton, FeeStatementButton } from "@/components/download-buttons";
import { Badge, DataTable, KeyValue, SectionCard, StatCard, statusTone } from "@/components/ui";
import { useAcademic } from "@/lib/academic";
import { FEE_STRUCTURE, INSTITUTION } from "@/lib/data";
import { feeAccount, SEED_SESSION, useFeeStore } from "@/lib/fees";
import { inr, prettyDate } from "@/lib/format";
import type { FeeRecord, Student } from "@/lib/types";

/** Student fee account, live from the fee store for the current session. */
export function StudentFeesView({ student, base }: { student: Student; base: FeeRecord }) {
  const { state } = useAcademic();
  const session = state.currentSession;
  const { paymentsFor } = useFeeStore();

  const account = feeAccount({
    base,
    payments: paymentsFor(student.id, session),
    session,
  });

  const pdfStudent = {
    name: student.name,
    roll: student.roll,
    programme: student.deptName,
    year: student.year,
    section: student.section,
    guardian: student.guardian,
  };
  const pdfFee = {
    total: account.total,
    paid: account.paid,
    due: account.due,
    status: account.status,
    dueDate: prettyDate(base.dueDate),
    structure: FEE_STRUCTURE,
  };

  if (student.status === "Passed out") {
    return (
      <SectionCard
        title="Alumnus — no current fee demand"
        description="Your programme is complete and the institute has closed your account for the session."
      >
        <KeyValue
          columns={2}
          items={[
            { label: "Student", value: student.name },
            { label: "Roll number", value: student.roll },
            { label: "Programme", value: student.deptName },
            {
              label: "Passed out",
              value: student.passOutSession
                ? `${student.passOutSession}${student.passOutDate ? ` · ${prettyDate(student.passOutDate)}` : ""}`
                : "Recorded in the alumni register",
            },
            { label: "Fee status", value: "Cleared — no dues for the current session" },
            { label: "Receipts", value: `${account.transactions.length} receipt(s) on file` },
          ]}
        />
        <div className="mt-3">
          <FeeStatementButton student={pdfStudent} fee={pdfFee} />
        </div>
        <p className="mt-3 rounded border border-line bg-page px-3 py-2 text-xs text-muted">
          For a transfer, character or migration certificate, contact the office — every certificate
          is issued from the alumni register with a serial number.
        </p>
      </SectionCard>
    );
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge tone={statusTone(account.status)}>{account.status}</Badge>
        <span className="text-xs text-muted">
          Session {session}
          {session !== SEED_SESSION ? ` · receipts from ${SEED_SESSION} are kept in your file` : ""}
        </span>
        <div className="ml-auto">
          <FeeStatementButton student={pdfStudent} fee={pdfFee} />
        </div>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Total demand" value={inr(account.total)} hint="All-inclusive semester fee" />
        <StatCard
          label="Paid"
          value={inr(account.paid)}
          accent="green"
          hint={`${account.transactions.length} transaction(s) recorded`}
        />
        <StatCard
          label="Outstanding"
          value={inr(account.due)}
          accent={account.due > 0 ? "danger" : "green"}
          hint={account.due > 0 ? `Pay before ${prettyDate(base.dueDate)}` : "No dues pending"}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionCard
            title="Online fee payment"
            description={`Secure payment through the institute fee gateway (demonstration mode) · ${session}`}
          >
            <FeePayment
              studentId={student.id}
              session={session}
              total={account.total}
              paid={account.paid}
            />
          </SectionCard>

          <div className="mt-5">
            <SectionCard
              title="Receipts & transactions"
              description={`Payments recorded against ${student.roll} in this session`}
              bodyClassName="px-0 py-0"
            >
              <DataTable
                columns={[
                  { label: "Date" },
                  { label: "Reference" },
                  { label: "Mode" },
                  { label: "Amount", align: "right" },
                  { label: "Status", align: "right" },
                  { label: "PDF", align: "right" },
                ]}
                rows={account.transactions.map((txn) => [
                  prettyDate(txn.date),
                  <span key={`${txn.ref}-ref`} className="font-mono text-xs">{txn.ref}</span>,
                  txn.mode,
                  inr(txn.amount),
                  <span key={`${txn.ref}-status`} className="text-xs font-semibold text-emerald-700">
                    Success
                  </span>,
                  <FeeReceiptButton
                    key={`${txn.ref}-pdf`}
                    student={pdfStudent}
                    fee={pdfFee}
                    transaction={{
                      date: prettyDate(txn.date),
                      amount: txn.amount,
                      mode: txn.mode,
                      ref: txn.ref,
                    }}
                  />,
                ])}
                empty="No payment has been recorded in this session yet. Use the payment panel above."
              />
            </SectionCard>
          </div>
        </div>

        <div className="space-y-5">
          <SectionCard title="Fee structure" description="Per semester, all-inclusive">
            <ul className="divide-y divide-line text-sm">
              {FEE_STRUCTURE.map((item) => (
                <li key={item.head} className="flex items-center justify-between py-1.5">
                  <span className="text-muted">{item.head}</span>
                  <span className="text-ink">{inr(item.amount)}</span>
                </li>
              ))}
              <li className="flex items-center justify-between pt-2 font-semibold">
                <span className="text-ink">Total</span>
                <span className="text-navy">{inr(account.total)}</span>
              </li>
            </ul>
            <p className="mt-3 rounded border border-line bg-page px-3 py-2 text-[11px] leading-5 text-muted">
              One all-inclusive semester fee — tuition, computer lab, library &amp; internet,
              university examination, activity fee and the refundable caution deposit. No other
              charges are collected during the semester.
            </p>
          </SectionCard>

          <SectionCard title="Student particulars">
            <KeyValue
              columns={1}
              items={[
                { label: "Student", value: student.name },
                { label: "Roll number", value: student.roll },
                {
                  label: "Class",
                  value: `${student.deptCode} · Year ${student.year} · Sec ${student.section}`,
                },
                { label: "Guardian", value: `${student.guardian} (${student.guardianPhone})` },
              ]}
            />
          </SectionCard>

          <SectionCard title="Need help?">
            <p className="text-sm leading-6 text-muted">
              For payment failures or duplicate debits contact the accounts section at{" "}
              <span className="text-ink">{INSTITUTION.email}</span> with your roll number and
              transaction reference. Refunds of the caution deposit are processed after the final
              semester.
            </p>
          </SectionCard>
        </div>
      </div>
    </>
  );
}
