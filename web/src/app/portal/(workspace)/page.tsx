import { getPortalViewer, canEditTeam } from "@/lib/portal/auth";
import {
  assemblePortalDashboardData,
  fetchPortalRawCollections,
  listActivity,
  listPersonalActivity,
  listResources,
} from "@/lib/portal/queries";
import type { Activity } from "@/types/database";
import { PortalDashboardClient } from "@/components/portal/PortalDashboardClient";

export const dynamic = "force-dynamic";

export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  const [viewer, params] = await Promise.all([getPortalViewer(), searchParams]);
  if (!viewer || viewer.profile.must_change_password) return null;
  const view = Array.isArray(params.view) ? params.view[0] : params.view;
  const me = viewer.profile.id;
  const loadActivity = view === "activity" && viewer.workflows;
  const [raw, docs, personalActivity, generalActivity] = await Promise.all([
    fetchPortalRawCollections(),
    view === "docs" ? listResources() : [],
    loadActivity ? listPersonalActivity(me) : [],
    loadActivity ? listActivity() : [],
  ]);
  const now = Date.now();
  const { projects, tasks } = assemblePortalDashboardData(viewer.teams, raw, undefined, now);
  const formatActivity = (rows: Activity[]) =>
    rows.map(({ recipients, actor_id, ...event }) => ({
      ...event,
      forMe: actor_id !== me && recipients.includes(me),
      actorName: raw.people.find((p) => p.id === actor_id)?.display_name ?? "Hệ thống",
    }));

  // Send one unfiltered snapshot. Keep profiles, memberships, notification
  // recipient lists and long task descriptions out of the client payload.
  return (
    <PortalDashboardClient
      now={now}
      me={me}
      teams={viewer.teams}
      editableTeamIds={viewer.teams.filter((t) => canEditTeam(viewer, t.id)).map((t) => t.id)}
      projects={projects}
      tasks={tasks.map((t) => ({
        id: t.id,
        project_id: t.project_id,
        title: t.title,
        status: t.status,
        is_done: t.is_done,
        kind: t.kind,
        due_at: t.due_at,
        assignee_id: t.assignee_id,
        assignee: t.assignee,
        needsAssignment: t.needsAssignment,
        updated_at: t.updated_at,
      }))}
      docs={docs}
      personalActivity={formatActivity(personalActivity)}
      activity={formatActivity(generalActivity)}
      activityReadAt={viewer.activityReadAt}
      canTrackActivityRead={viewer.hasActivityReadTracking}
    />
  );
}
