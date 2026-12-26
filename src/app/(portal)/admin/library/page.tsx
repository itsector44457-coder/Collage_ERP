import { LibraryBoard } from "@/components/records/library-board";
import { PageHeader } from "@/components/ui";
import { getLiveSession } from "@/lib/session-server";

export default async function AdminLibraryPage() {
  const session = await getLiveSession();

  return (
    <>
      <PageHeader
        title="Library"
        subtitle={`Book catalogue, issue and return register with ₹2 per day fine — ${session.term}.`}
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Library" }]}
      />
      <LibraryBoard />
    </>
  );
}
