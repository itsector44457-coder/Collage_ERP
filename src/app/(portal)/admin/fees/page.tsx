import { getLiveSession } from "@/lib/session-server";
import Link from "next/link";
import { FeeDeskLink } from "@/components/records/fee-desk-link";
import { FeeStatementButton } from "@/components/download-buttons";
import { PrintButton } from "@/components/print-button";
import { FilterBar } from "@/components/filter-bar";
import {
  Badge,
  DataTable,
  PageHeader,
  Pagination,
  Progress,
  SectionCard,
  StatCard,
  statusTone,
} from "@/components/ui";
import {
  classLabel,
  DEPARTMENTS,
  FEES,
  FEE_STRUCTURE,
  getClass,
  getDepartment,
  getStudent,
} from "@/lib/data";
import { compactInr, inr, number, prettyDate } from "@/lib/format";
import { first, pageHref, pageNumber, paginate, type SearchParams } from "@/lib/query";

const PER_PAGE = 15;

export default async function AdminFeesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const session = await getLiveSession();
  const q = first(params.q).trim().toLowerCase();
  const status = first(params.status);
  const dept = first(params.dept);

  const filtered = FEES.filter((fee) => {
    if (q && !`${fee.name} ${fee.roll}`.toLowerCase().includes(q)) return false;
    if (status && fee.status !== status) return false;
    if (dept && fee.deptId !== dept) return false;
    return true;
  }).sort((a, b) => b.due - a.due);

  const paged = paginate(filtered, pageNumber(params.page), PER_PAGE);

  const billed = FEES.reduce((sum, f) => sum + f.total, 0);
  const collected = FEES.reduce((sum, f) => sum + f.paid, 0);
  const outstanding = billed - collected;
  const rate = Math.round((collected / billed) * 1000) / 10;

  const defaulters = FEES.filter((fee) => fee.due > 0).sort((a, b) => b.due - a.due);
  const reminderList = defaulters.slice(0, 12);
  const overdueCount = FEES.filter((fee) => fee.status === "Overdue").length;

  const recentTransactions = FEES.flatMap((fee) =>
    fee.transactions.map((txn) => ({
      ...txn,
      student: fee.name,
      roll: fee.roll,
      classId: fee.classId,
    })),
  )
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);

  return (
    <>
      <FeeDeskLink />
      <PageHeader
        title="Fees & Accounts"
        subtitle={`Semester fee demand and collection · Academic Year ${session.label}`}
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Fees & Accounts" }]}
      />

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total demand" value={compactInr(billed)} hint={`${number(FEES.length)} students billed`} />
        <StatCard
          label="Collected"
          value={compactInr(collected)}
          hint={`${rate}% of total demand`}
          accent="green"
          footer={<Progress value={rate} tone="success" />}
        />
        <StatCard label="Outstanding" value={compactInr(outstanding)} hint={`${number(FEES.filter((f) => f.due > 0).length)} students with dues`} accent="danger" />
        <StatCard
          label="Overdue accounts"
          value={number(FEES.filter((f) => f.status === "Overdue").length)}
          hint="Past the 31 Oct 2026 due date"
          accent="saffron"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <FilterBar
            defaults={params}
            fields={[
              { name: "q", label: "Search", kind: "text", placeholder: "Student name or roll number" },
              {
                name: "status",
                label: "Status",
                kind: "select",
                options: [
                  { value: "", label: "All statuses" },
                  { value: "Paid", label: "Paid" },
                  { value: "Partial", label: "Partially paid" },
                  { value: "Pending", label: "Pending" },
                  { value: "Overdue", label: "Overdue" },
                ],
              },
              {
                name: "dept",
                label: "Programme",
                kind: "select",
                options: [
                  { value: "", label: "All programmes" },
                  ...DEPARTMENTS.map((d) => ({ value: d.id, label: d.code })),
                ],
              },
            ]}
          />

          <SectionCard
            title={`Student ledger (${filtered.length})`}
            description="Amounts are in Indian Rupees. Click a student in the student module for the full profile."
            bodyClassName="px-0 py-0"
          >
            <DataTable
              columns={[
                { label: "Roll No." },
                { label: "Student" },
                { label: "Class" },
                { label: "Demand", align: "right" },
                { label: "Paid", align: "right" },
                { label: "Due", align: "right" },
                { label: "Status" },
                { label: "PDF", align: "right" },
              ]}
              rows={paged.rows.map((fee) => [
                <span key={`${fee.studentId}-roll`} className="font-mono text-xs">{fee.roll}</span>,
                <div key={`${fee.studentId}-name`}>
                  <p className="font-medium text-ink">{fee.name}</p>
                  <p className="text-[11px] text-muted">{fee.deptCode}</p>
                </div>,
                classLabel(fee.classId),
                inr(fee.total),
                <span key={`${fee.studentId}-paid`} className="text-emerald-700">{inr(fee.paid)}</span>,
                <span key={`${fee.studentId}-due`} className={fee.due > 0 ? "font-semibold text-rose-700" : "text-muted"}>
                  {inr(fee.due)}
                </span>,
                <Badge key={`${fee.studentId}-status`} tone={statusTone(fee.status)}>
                  {fee.status}
                </Badge>,
                <FeeStatementButton
                  key={`${fee.studentId}-pdf`}
                  student={{
                    name: fee.name,
                    roll: fee.roll,
                    programme: getDepartment(fee.deptId)?.name ?? fee.deptCode,
                    year: getClass(fee.classId)?.year ?? 1,
                    section: getClass(fee.classId)?.section ?? "A",
                    guardian: undefined,
                  }}
                  fee={{
                    total: fee.total,
                    paid: fee.paid,
                    due: fee.due,
                    status: fee.status,
                    dueDate: prettyDate(fee.dueDate),
                    structure: FEE_STRUCTURE,
                  }}
                />,
              ])}
              empty="No fee record matches the selected filters."
            />
            <div className="border-t border-line px-4 py-3 sm:px-5">
              <Pagination
                page={paged.page}
                totalPages={paged.totalPages}
                hrefFor={(page) => pageHref("/admin/fees", params, page)}
              />
            </div>
          </SectionCard>
        </div>

        <div className="space-y-5">
          <SectionCard title="Fee structure" description={`Per student, per semester`}>
            <ul className="divide-y divide-line text-sm">
              {FEE_STRUCTURE.map((item) => (
                <li key={item.head} className="flex items-center justify-between py-1.5">
                  <span className="text-muted">{item.head}</span>
                  <span className="text-ink">{inr(item.amount)}</span>
                </li>
              ))}
              <li className="flex items-center justify-between pt-2 text-sm font-semibold">
                <span className="text-ink">Total</span>
                <span className="text-navy">{inr(FEE_STRUCTURE.reduce((s, i) => s + i.amount, 0))}</span>
              </li>
            </ul>
            <p className="mt-3 rounded border border-line bg-page px-3 py-2 text-[11px] leading-5 text-muted">
              One all-inclusive semester fee — tuition, computer lab, library &amp; internet,
              university examination, activity fee and the refundable caution deposit. No other
              charges are collected during the semester.
            </p>
          </SectionCard>

          <SectionCard title="Recent receipts" description="Last transactions recorded">
            <ul className="divide-y divide-line text-sm">
              {recentTransactions.map((txn) => (
                <li key={`${txn.ref}`} className="py-2 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium text-ink">{txn.student}</span>
                    <span className="text-emerald-700">{inr(txn.amount)}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {prettyDate(txn.date)} · {txn.mode} · {txn.ref}
                  </p>
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard title="Defaulter follow-up" description="Accounts past due date">
            <p className="text-sm leading-6 text-muted">
              {number(FEES.filter((f) => f.status === "Overdue").length)} students have crossed the
              due date of 31 October 2026. A consolidated defaulter list is forwarded to the
              Heads of Departments for guardian counselling.
            </p>
          </SectionCard>
        </div>
      </div>

      <div className="mt-5">
        <SectionCard
          title={`Fee defaulters & reminder list (${number(defaulters.length)})`}
          description="Highest outstanding balances first. Print this page to hand the reminder list to the accounts office."
          action={<PrintButton label="Print reminder list" />}
          bodyClassName="px-0 py-0"
        >
          <DataTable
            columns={[
              { label: "Roll No." },
              { label: "Student" },
              { label: "Class" },
              { label: "Guardian contact" },
              { label: "Due", align: "right" },
              { label: "Due date" },
              { label: "Status" },
            ]}
            rows={reminderList.map((fee, index) => {
              return [
                <span key={`${fee.studentId}-roll`} className="font-mono text-xs">{fee.roll}</span>,
                <div key={`${fee.studentId}-name`}>
                  <p className="font-medium text-ink">
                    <Link href={`/admin/students/${fee.studentId}`} className="hover:underline">
                      {fee.name}
                    </Link>
                  </p>
                  <p className="text-[11px] text-muted">#{index + 1} on the reminder list</p>
                </div>,
                classLabel(fee.classId),
                <span key={`${fee.studentId}-contact`} className="text-xs text-muted">
                  {getStudent(fee.studentId)?.guardianPhone ?? "—"}
                  <span className="block text-[11px]">
                    {getStudent(fee.studentId)?.guardian ?? "Guardian not recorded"}
                  </span>
                </span>,
                <span key={`${fee.studentId}-due`} className="font-semibold text-rose-700">{inr(fee.due)}</span>,
                prettyDate(fee.dueDate),
                <Badge key={`${fee.studentId}-status`} tone={statusTone(fee.status)}>
                  {fee.status}
                </Badge>,
              ];
            })}
            empty="Every account is settled — no defaulters."
            footer={
              <span>
                {number(overdueCount)} accounts are past the due date · {inr(defaulters.reduce((sum, fee) => sum + fee.due, 0))} outstanding
              </span>
            }
          />
        </SectionCard>
      </div>
    </>
  );
}
