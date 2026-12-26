import { FeeReceiptButton, FeeStatementButton } from "@/components/download-buttons";
import { FeePayment } from "@/components/fee-payment";
import { requireRole } from "@/lib/auth";
import { currentStudent } from "@/lib/current-student";
import { DataTable, KeyValue, PageHeader, SectionCard, StatCard, statusTone, Badge } from "@/components/ui";
import { FEE_STRUCTURE, getFee, INSTITUTION } from "@/lib/data";
import { inr, prettyDate } from "@/lib/format";

export default async function StudentFeesPage() {
  await requireRole("student");
  const { student } = await currentStudent();
  const fee = getFee(student.id);

  if (!fee) {
    return (
      <PageHeader
        title="Fees"
        subtitle="No fee record found for this student."
        breadcrumbs={[{ label: "Home", href: "/student" }, { label: "Fees" }]}
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Fees & Payments"
        subtitle={`${INSTITUTION.academicYear} · ${INSTITUTION.term} · Due date ${prettyDate(fee.dueDate)}`}
        breadcrumbs={[{ label: "Home", href: "/student" }, { label: "Fees" }]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={statusTone(fee.status)}>{fee.status}</Badge>
            <FeeStatementButton
              student={{
                name: student.name,
                roll: student.roll,
                programme: student.deptName,
                year: student.year,
                section: student.section,
                guardian: student.guardian,
              }}
              fee={{
                total: fee.total,
                paid: fee.paid,
                due: fee.due,
                status: fee.status,
                dueDate: prettyDate(fee.dueDate),
                structure: FEE_STRUCTURE,
              }}
            />
          </div>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Total demand" value={inr(fee.total)} hint="Semester fee as per structure" />
        <StatCard label="Paid" value={inr(fee.paid)} accent="green" hint={`${fee.transactions.length} transaction(s) recorded`} />
        <StatCard
          label="Outstanding"
          value={inr(fee.due)}
          accent={fee.due > 0 ? "danger" : "green"}
          hint={fee.due > 0 ? `Pay before ${prettyDate(fee.dueDate)}` : "No dues pending"}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionCard
            title="Online fee payment"
            description="Secure payment through the institute fee gateway (demonstration mode)."
          >
            <FeePayment total={fee.total} paid={fee.paid} />
          </SectionCard>

          <div className="mt-5">
            <SectionCard
              title="Receipts & transactions"
              description="All payments are recorded against your roll number."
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
                rows={fee.transactions.map((txn) => [
                  prettyDate(txn.date),
                  <span key={`${txn.ref}-ref`} className="font-mono text-xs">{txn.ref}</span>,
                  txn.mode,
                  inr(txn.amount),
                  <span key={`${txn.ref}-status`} className="text-xs font-semibold text-emerald-700">
                    Success
                  </span>,
                  <FeeReceiptButton
                    key={`${txn.ref}-pdf`}
                    student={{
                      name: student.name,
                      roll: student.roll,
                      programme: student.deptName,
                      year: student.year,
                      section: student.section,
                      guardian: student.guardian,
                    }}
                    fee={{
                      total: fee.total,
                      paid: fee.paid,
                      due: fee.due,
                      status: fee.status,
                      dueDate: prettyDate(fee.dueDate),
                      structure: FEE_STRUCTURE,
                    }}
                    transaction={{
                      date: prettyDate(txn.date),
                      amount: txn.amount,
                      mode: txn.mode,
                      ref: txn.ref,
                    }}
                  />,
                ])}
                empty="No payment has been recorded yet. Use the payment panel above to clear your dues."
              />
            </SectionCard>
          </div>
        </div>

        <div className="space-y-5">
          <SectionCard title="Fee structure" description="Per semester">
            <ul className="divide-y divide-line text-sm">
              {FEE_STRUCTURE.map((item) => (
                <li key={item.head} className="flex items-center justify-between py-1.5">
                  <span className="text-muted">{item.head}</span>
                  <span className="text-ink">{inr(item.amount)}</span>
                </li>
              ))}
              <li className="flex items-center justify-between pt-2 font-semibold">
                <span className="text-ink">Total</span>
                <span className="text-navy">{inr(fee.total)}</span>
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
                { label: "Class", value: `${student.deptCode} · Year ${student.year} · Sec ${student.section}` },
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
