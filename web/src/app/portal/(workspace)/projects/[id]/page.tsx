import { notFound } from "next/navigation";
import { canEditTeam, getPortalViewer } from "@/lib/portal/auth";
import { getProjectDetail } from "@/lib/portal/queries";
import { ProjectWorkspaceClient } from "@/components/portal/ProjectWorkspaceClient";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [viewer, detail] = await Promise.all([
    getPortalViewer(),
    getProjectDetail(id),
  ]);

  if (!viewer || !detail) {
    notFound();
  }

  return (
    <ProjectWorkspaceClient
      detail={detail}
      canEdit={canEditTeam(viewer, detail.project.team_id)}
      currentUserId={viewer.profile.id}
      isLead={viewer.isLead}
    />
  );
}
