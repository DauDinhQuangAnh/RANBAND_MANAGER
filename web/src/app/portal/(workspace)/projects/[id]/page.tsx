import "@/styles/kanban.css";
import "@/styles/task-card.css";
import { notFound } from "next/navigation";
import { canEditTeam, getPortalViewer } from "@/lib/portal/auth";
import { getProjectDetail, getRevisions } from "@/lib/portal/queries";
import { ProjectWorkspaceClient } from "@/components/portal/ProjectWorkspaceClient";

export default async function ProjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; history?: string; page?: string }>;
}) {
  const [{ id }, qs, viewer] = await Promise.all([params, searchParams, getPortalViewer()]);
  if (!viewer) return null;
  const detail = await getProjectDetail(id, viewer.teams);
  if (!detail) notFound();
  const tab = qs.tab === "docs" || qs.tab === "discussion" ? qs.tab : "tasks";
  const historyId =
    tab === "docs" && viewer.workflows
      ? (detail.docs.find((d) => d.id === qs.history)?.id ?? "")
      : "";
  const page = Math.max(0, Math.min(10000, Math.floor(Number(qs.page) || 0)));
  const revisions = historyId ? await getRevisions(historyId, page) : [];
  return (
    <ProjectWorkspaceClient
      key={id}
      now={Date.now()}
      detail={detail}
      canEdit={canEditTeam(viewer, detail.project.team_id)}
      currentUserId={viewer.profile.id}
      isLead={viewer.isLead}
      tab={tab}
      historyId={historyId}
      page={page}
      revisions={revisions}
    />
  );
}
