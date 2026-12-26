import { LeaveBoard } from "@/components/records/leave-board";
import { PageHeader } from "@/components/ui";
import { FACULTY } from "@/lib/data";
import { getLiveSession } from "@/lib/session-server";

export default async function AdminLeavePage() {
  const session = await getLiveSession();

  return (
    <>
      <PageHeader
        title="Faculty Leave"
        subtitle={`Leave applications, approvals and who is away today — ${session.term}.`}
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Faculty Leave" }]}
      />
      <LeaveBoard
        faculty={FACULTY.map((member) => ({
          id: member.id,
          name: member.name,
          designation: member.designation,
        }))}
      />
    </>
  );
}
