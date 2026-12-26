import { PageHeader } from "@/components/ui";
import { FeeDesk, type FeeDeskRow } from "@/components/records/fee-desk";
import { DEPARTMENTS, FEES, getStudent, INSTITUTION } from "@/lib/data";

export default function AdminCollectionPage() {
  const rows: FeeDeskRow[] = FEES.flatMap((fee) => {
    const student = getStudent(fee.studentId);
    return student ? [{ student, base: fee }] : [];
  });

  return (
    <>
      <PageHeader
        title="Fee Collection"
        subtitle="Session-wise fee demand with instant collection: search a student, receive a payment, print the receipt. Payments persist in this browser and every new session starts with a fresh demand."
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Fee Collection" }]}
      />
      <FeeDesk
        baseRows={rows}
        departments={DEPARTMENTS.map((dept) => ({ id: dept.id, code: dept.code }))}
        actor={INSTITUTION.principal === "Office of the Director" ? "Accounts desk" : INSTITUTION.principal}
      />
    </>
  );
}
