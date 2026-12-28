import { createClient } from "@/lib/supabase/server";
import type {
  ProfileRow,
  ProjectCommentRow,
  ProjectDocRow,
  ProjectRow,
  ProjectTaskRow,
  PublicSuggestionRow,
  TeamMemberRow,
  TeamRow,
} from "@/types/database";

export interface ProjectSummaryView extends ProjectRow {
  team: TeamRow | null;
  taskTotal: number;
  taskDone: number;
  commentCount: number;
}

export interface ProjectDetailView {
  project: ProjectRow;
  team: TeamRow | null;
  tasks: Array<ProjectTaskRow & { assignee: Pick<ProfileRow, "id" | "display_name" | "nickname"> | null }>;
  docs: Array<ProjectDocRow & { updater: Pick<ProfileRow, "id" | "display_name"> | null }>;
  comments: Array<
    ProjectCommentRow & {
      author: Pick<ProfileRow, "id" | "display_name" | "nickname" | "system_role"> | null;
      authorTeams: Array<Pick<TeamRow, "id" | "name" | "badge_color">>;
    }
  >;
  members: Array<Pick<ProfileRow, "id" | "display_name" | "nickname" | "username" | "system_role">>;
}

export async function listTeams(): Promise<TeamRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("teams")
    .select("id, slug, name, description, badge_color, created_at")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Không tải được danh sách Ban: ${error.message}`);
  }
  return (data ?? []) as TeamRow[];
}

export async function fetchPortalRawCollections(): Promise<{
  projects: ProjectRow[];
  tasks: Array<{ project_id: string; is_done: boolean }>;
  comments: Array<{ project_id: string }>;
}> {
  const supabase = await createClient();
  const [projectsRes, tasksRes, commentsRes] = await Promise.all([
    supabase
      .from("projects")
      .select(
        "id, team_id, title, summary, status, deadline, created_by, version, created_at, updated_at"
      )
      .order("deadline", { ascending: true, nullsFirst: false })
      .order("updated_at", { ascending: false }),
    supabase.from("project_tasks").select("project_id, is_done"),
    supabase.from("project_comments").select("project_id"),
  ]);

  if (projectsRes.error) throw new Error(projectsRes.error.message);

  return {
    projects: (projectsRes.data ?? []) as ProjectRow[],
    tasks: (tasksRes.data ?? []) as Array<{ project_id: string; is_done: boolean }>,
    comments: (commentsRes.data ?? []) as Array<{ project_id: string }>,
  };
}

export function assemblePortalDashboardData(
  teams: TeamRow[],
  raw: {
    projects: ProjectRow[];
    tasks: Array<{ project_id: string; is_done: boolean }>;
    comments: Array<{ project_id: string }>;
  },
  teamSlug?: string
): {
  teams: TeamRow[];
  activeTeam: TeamRow | null;
  projects: ProjectSummaryView[];
  upcomingProjects: ProjectSummaryView[];
} {
  const teamMap = new Map(teams.map((t) => [t.id, t]));

  const taskTotals = new Map<string, { total: number; done: number }>();
  for (const row of raw.tasks) {
    const current = taskTotals.get(row.project_id) ?? { total: 0, done: 0 };
    current.total += 1;
    if (row.is_done) current.done += 1;
    taskTotals.set(row.project_id, current);
  }

  const commentCounts = new Map<string, number>();
  for (const row of raw.comments) {
    commentCounts.set(row.project_id, (commentCounts.get(row.project_id) ?? 0) + 1);
  }

  const activeTeam = teamSlug ? teams.find((t) => t.slug === teamSlug) ?? null : null;

  const allEnriched: ProjectSummaryView[] = raw.projects.map((p) => {
    const counts = taskTotals.get(p.id) ?? { total: 0, done: 0 };
    return {
      ...p,
      team: teamMap.get(p.team_id) ?? null,
      taskTotal: counts.total,
      taskDone: counts.done,
      commentCount: commentCounts.get(p.id) ?? 0,
    };
  });

  const filteredProjects = activeTeam
    ? allEnriched.filter((p) => p.team_id === activeTeam.id)
    : allEnriched;

  const sevenDaysAhead = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const upcomingProjects = filteredProjects.filter((p) => {
    if (p.status === "done" || !p.deadline) return false;
    return new Date(p.deadline).getTime() <= sevenDaysAhead;
  });

  return {
    teams,
    activeTeam,
    projects: filteredProjects,
    upcomingProjects,
  };
}

export async function listPortalDashboardData(
  teamSlug?: string,
  cachedTeams?: TeamRow[]
): Promise<{
  teams: TeamRow[];
  activeTeam: TeamRow | null;
  projects: ProjectSummaryView[];
  upcomingProjects: ProjectSummaryView[];
}> {
  const [teams, raw] = await Promise.all([
    cachedTeams ? Promise.resolve(cachedTeams) : listTeams(),
    fetchPortalRawCollections(),
  ]);
  return assemblePortalDashboardData(teams, raw, teamSlug);
}

export async function getProjectDetail(projectId: string): Promise<ProjectDetailView | null> {
  const supabase = await createClient();

  const { data: project, error: projectErr } = await supabase
    .from("projects")
    .select(
      "id, team_id, title, summary, status, deadline, created_by, version, created_at, updated_at"
    )
    .eq("id", projectId)
    .maybeSingle();

  if (projectErr || !project) {
    return null;
  }

  const [teamsRes, tasksRes, docsRes, commentsRes, profilesRes, membershipsRes] =
    await Promise.all([
      supabase.from("teams").select("id, slug, name, description, badge_color, created_at"),
      supabase
        .from("project_tasks")
        .select(
          "id, project_id, title, assignee_id, due_at, is_done, sort_order, created_at, updated_at"
        )
        .eq("project_id", projectId)
        .order("is_done", { ascending: true })
        .order("sort_order", { ascending: true })
        .order("due_at", { ascending: true, nullsFirst: false }),
      supabase
        .from("project_docs")
        .select(
          "id, project_id, title, doc_type, content_md, external_url, updated_by, created_at, updated_at"
        )
        .eq("project_id", projectId)
        .order("updated_at", { ascending: false }),
      supabase
        .from("project_comments")
        .select("id, project_id, author_id, body, created_at, updated_at")
        .eq("project_id", projectId)
        .order("created_at", { ascending: true }),
      supabase
        .from("profiles")
        .select("id, username, display_name, nickname, system_role")
        .eq("is_active", true)
        .order("display_name", { ascending: true }),
      supabase.from("team_members").select("team_id, user_id, team_role"),
    ]);

  const teams = (teamsRes.data ?? []) as TeamRow[];
  const teamMap = new Map(teams.map((t) => [t.id, t]));

  const profiles = (profilesRes.data ?? []) as Array<
    Pick<ProfileRow, "id" | "username" | "display_name" | "nickname" | "system_role">
  >;
  const profileMap = new Map(profiles.map((p) => [p.id, p]));

  const userTeamsMap = new Map<string, Array<Pick<TeamRow, "id" | "name" | "badge_color">>>();
  for (const row of (membershipsRes.data ?? []) as Array<Pick<TeamMemberRow, "team_id" | "user_id">>) {
    const team = teamMap.get(row.team_id);
    if (!team) continue;
    const list = userTeamsMap.get(row.user_id) ?? [];
    list.push({ id: team.id, name: team.name, badge_color: team.badge_color });
    userTeamsMap.set(row.user_id, list);
  }

  return {
    project: project as ProjectRow,
    team: teamMap.get(project.team_id) ?? null,
    tasks: ((tasksRes.data ?? []) as ProjectTaskRow[]).map((t) => {
      const p = t.assignee_id ? profileMap.get(t.assignee_id) ?? null : null;
      return {
        ...t,
        assignee: p ? { id: p.id, display_name: p.display_name, nickname: p.nickname } : null,
      };
    }),
    docs: ((docsRes.data ?? []) as ProjectDocRow[]).map((d) => {
      const u = d.updated_by ? profileMap.get(d.updated_by) ?? null : null;
      return {
        ...d,
        updater: u ? { id: u.id, display_name: u.display_name } : null,
      };
    }),
    comments: ((commentsRes.data ?? []) as ProjectCommentRow[]).map((c) => {
      const a = profileMap.get(c.author_id) ?? null;
      return {
        ...c,
        author: a
          ? {
              id: a.id,
              display_name: a.display_name,
              nickname: a.nickname,
              system_role: a.system_role,
            }
          : null,
        authorTeams: userTeamsMap.get(c.author_id) ?? [],
      };
    }),
    members: profiles,
  };
}

export async function getAdminOverviewData(): Promise<{
  teams: TeamRow[];
  profiles: ProfileRow[];
  memberships: TeamMemberRow[];
  suggestions: PublicSuggestionRow[];
}> {
  const supabase = await createClient();
  const [teamsRes, profilesRes, membershipsRes, suggestionsRes] = await Promise.all([
    supabase
      .from("teams")
      .select("id, slug, name, description, badge_color, created_at")
      .order("name", { ascending: true }),
    supabase
      .from("profiles")
      .select(
        "id, username, display_name, nickname, instrument_role, system_role, is_active, created_at, updated_at"
      )
      .order("system_role", { ascending: true })
      .order("display_name", { ascending: true }),
    supabase.from("team_members").select("team_id, user_id, team_role, joined_at"),
    supabase
      .from("public_suggestions")
      .select("id, category, sender_name, content, location_hint, is_reviewed, created_at")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  if (teamsRes.error) throw new Error(teamsRes.error.message);
  if (profilesRes.error) throw new Error(profilesRes.error.message);

  return {
    teams: (teamsRes.data ?? []) as TeamRow[],
    profiles: (profilesRes.data ?? []) as ProfileRow[],
    memberships: (membershipsRes.data ?? []) as TeamMemberRow[],
    suggestions: (suggestionsRes.data ?? []) as PublicSuggestionRow[],
  };
}
