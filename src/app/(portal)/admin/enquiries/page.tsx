import { EnquiriesBoard } from "@/components/records/enquiries-board";
import { PageHeader } from "@/components/ui";

export default function AdminEnquiriesPage() {
  return (
    <>
      <PageHeader
        title="Admission enquiries"
        subtitle="Enquiries submitted from the public admissions form. Stored in this browser for the demo."
        breadcrumbs={[
          { label: "Home", href: "/admin" },
          { label: "Admission enquiries" },
        ]}
      />
      <EnquiriesBoard />
    </>
  );
}
