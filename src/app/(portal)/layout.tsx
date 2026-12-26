import { PortalShell } from "@/components/shell";
import { requireSession } from "@/lib/auth";
import { NAV } from "@/lib/nav";
import { getLiveSession } from "@/lib/session-server";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();
  const academic = await getLiveSession();

  return (
    <PortalShell session={session} nav={NAV[session.role]} academicTerm={academic.term}>
      {children}
    </PortalShell>
  );
}
