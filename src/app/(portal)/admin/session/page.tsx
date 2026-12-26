import { PageHeader } from "@/components/ui";
import { PromotionConsole } from "@/components/records/promotion-console";
import { DEPARTMENTS, INSTITUTION } from "@/lib/data";

export default function AdminSessionPage() {
  const departments = DEPARTMENTS.map((dept) => ({
    id: dept.id,
    code: dept.code,
    name: dept.name,
    years: dept.years,
    semesters: dept.semesters,
  }));

  return (
    <>
      <PageHeader
        title="Session & Promotion"
        subtitle="One screen, one button: pick the students and move them to the next semester (or year). Semester-wise BCA runs Sem 1 → 6, then passes out."
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Session & Promotion" }]}
      />
      <PromotionConsole
        actor={
          INSTITUTION.principal === "Office of the Director"
            ? "Director's office"
            : INSTITUTION.principal
        }
        departments={departments}
      />
    </>
  );
}
