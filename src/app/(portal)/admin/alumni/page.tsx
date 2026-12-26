import { AlumniRegister } from "@/components/records/alumni-register";
import { PageHeader } from "@/components/ui";
import { getLiveSession } from "@/lib/session-server";

export default async function AdminAlumniPage() {
  const session = await getLiveSession();

  return (
    <>
      <PageHeader
        title="Alumni & Certificates"
        subtitle={`Every passed-out student stays on record with the session they left in. Issue transfer, character, migration or bonafide certificates — ${session.term}.`}
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Alumni & Certificates" }]}
      />
      <AlumniRegister />
    </>
  );
}
