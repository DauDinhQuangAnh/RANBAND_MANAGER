import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getPortalViewer } from "@/lib/portal/auth";
import { listTeams } from "@/lib/portal/queries";
import { PortalShell } from "@/components/portal/PortalShell";
import { SetupRequiredCard } from "@/components/portal/SetupRequiredCard";

export const dynamic = "force-dynamic";

export default async function PortalWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    return <SetupRequiredCard />;
  }

  const viewer = await getPortalViewer();
  if (!viewer) {
    redirect("/portal/login");
  }

  const teams = await listTeams();

  return (
    <PortalShell
      profile={viewer.profile}
      userTeamIds={Array.from(viewer.teamIds)}
      teams={teams}
    >
      {children}
    </PortalShell>
  );
}
