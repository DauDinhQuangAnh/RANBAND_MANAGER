import "@/styles/portal.css";
import "@/styles/navigation.css";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getPortalViewer } from "@/lib/portal/auth";
import { countUnreadPersonalActivity } from "@/lib/portal/queries";
import { PortalShell } from "@/components/portal/PortalShell";
import { SetupRequiredCard } from "@/components/portal/SetupRequiredCard";

export const dynamic = "force-dynamic";

export default async function PortalWorkspaceLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    return <SetupRequiredCard />;
  }

  const viewer = await getPortalViewer();
  if (!viewer) {
    redirect("/portal/login?reason=session");
  }
  if (viewer.profile.must_change_password) {
    redirect("/portal/change-password");
  }

  const unreadActivityCount =
    viewer.workflows && viewer.hasActivityReadTracking
      ? await countUnreadPersonalActivity(viewer.profile.id, viewer.activityReadAt)
      : 0;

  return (
    <PortalShell
      workflows={viewer.workflows}
      profile={viewer.profile}
      userTeamIds={Array.from(viewer.teamIds)}
      teams={viewer.teams}
      unreadActivityCount={unreadActivityCount}
    >
      {children}
    </PortalShell>
  );
}
