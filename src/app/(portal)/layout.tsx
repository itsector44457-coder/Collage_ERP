import { PortalShell } from "@/components/shell";
import { requireSession } from "@/lib/auth";
import { NAV } from "@/lib/nav";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();

  return (
    <PortalShell session={session} nav={NAV[session.role]}>
      {children}
    </PortalShell>
  );
}
