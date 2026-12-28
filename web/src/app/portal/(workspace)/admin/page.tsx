import { redirect } from "next/navigation";
import { getPortalViewer } from "@/lib/portal/auth";
import { getAdminOverviewData } from "@/lib/portal/queries";
import { AdminPanelClient } from "@/components/portal/AdminPanelClient";

export const dynamic = "force-dynamic";

export default async function PortalAdminPage() {
  const viewer = await getPortalViewer();
  if (!viewer) {
    redirect("/portal/login");
  }
  if (!viewer.isLead) {
    redirect("/portal");
  }

  const data = await getAdminOverviewData();

  return (
    <AdminPanelClient
      teams={data.teams}
      profiles={data.profiles}
      memberships={data.memberships}
      suggestions={data.suggestions}
      currentLeadId={viewer.profile.id}
    />
  );
}
