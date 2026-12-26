import { PageHeader } from "@/components/ui";
import { PromotionConsole } from "@/components/records/promotion-console";
import { INSTITUTION } from "@/lib/data";

export default function AdminSessionPage() {
  return (
    <>
      <PageHeader
        title="Session & Promotion"
        subtitle="Close the academic year: promote every section to the next year, mark final-year students as passed out, and carry attendance, marks and fee records forward."
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Session & Promotion" }]}
      />
      <PromotionConsole actor={INSTITUTION.principal === "Office of the Director" ? "Director's office" : INSTITUTION.principal} />
    </>
  );
}
