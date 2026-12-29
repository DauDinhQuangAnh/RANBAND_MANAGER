import { createClient } from "@/lib/supabase/server";
import type {
  Activity,
  ProfileRow,
  ProjectCommentRow,
  ProjectDocRow,
  ProjectRow,
  ProjectTaskRow,
  PublicSuggestionRow,
  Revision,
  TeamMemberRow,
  TeamRow,
} from "@/types/database";
import { canAssign, normalizeTask, type Person, type Membership } from "./work";
export { assemblePortalDashboardData, type ProjectSummaryView } from "./work";

type Client = Awaited<ReturnType<typeof createClient>>;
function checked<T>(res: { error: unknown; data: T | null }): T {
  if (res.error || !res.data) throw new Error("Không tải được dữ liệu Portal.");
  return res.data;
}

// Stable pages below the PostgREST row limit, without a COUNT(*) per request.
export async function all<T>(db: Client, table: string, columns = "*", projectId?: string) {
  const rows: T[] = [];
  const limit = 500;
  while (true) {
    const q = db.from(table).select(columns);
    if (projectId) q.eq("project_id", projectId);
    if (table === "project_tasks") {
      // Project boards follow manual order. Keep dashboard deadlines chronological.
      if (projectId) q.order("sort_order");
      q.order("due_at", { nullsFirst: false });
    }
    if (table === "projects") q.order("deadline", { nullsFirst: false });
    const res = await q.order("id").range(rows.length, rows.length + limit - 1);
    const batch = checked(res) as T[];
    rows.push(...batch);
    if (batch.length < limit) return rows;
  }
}
async function directory(db: Client) {
  const [people, memberships] = await Promise.all([
    all<Person>(db, "profiles", "id,member_code,display_name,username,is_active,system_role,nickname"),
    db
      .from("team_members")
      .select("team_id,user_id,team_role")
      .then((r) => checked(r) as Membership[]),
  ]);
  return {
    people: people.sort((a, b) =>
      (a.member_code ?? "").localeCompare(b.member_code ?? "") ||
      a.display_name.localeCompare(b.display_name, "vi"),
    ),
    memberships,
  };
}
export async function fetchPortalRawCollections() {
  const db = await createClient();
  const [projects, tasks, comments, users] = await Promise.all([
    all<ProjectRow>(db, "projects"),
    all<ProjectTaskRow>(db, "project_tasks"),
    all<{ project_id: string }>(db, "project_comments", "project_id"),
    directory(db),
  ]);
  return { projects, tasks, comments, ...users };
}
export async function listResources() {
  const db = await createClient();
  return all<Pick<ProjectDocRow, "id" | "title" | "project_id" | "doc_type" | "updated_at">>(
    db,
    "project_docs",
    "id,title,project_id,doc_type,updated_at",
  );
}
export async function listActivity() {
  const db = await createClient();
  return checked(
    await db
      .from("portal_activity")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
  ) as Activity[];
}

export async function listPersonalActivity(userId: string) {
  const db = await createClient();
  return checked(
    await db
      .from("portal_activity")
      .select("*")
      .contains("recipients", [userId])
      .or(`actor_id.is.null,actor_id.neq.${userId}`)
      .order("created_at", { ascending: false })
      .limit(100),
  ) as Activity[];
}

export async function countUnreadPersonalActivity(userId: string, readAt: string | null) {
  if (!readAt) return 0;
  const db = await createClient();
  const { count, error } = await db
    .from("portal_activity")
    .select("id", { count: "exact", head: true })
    .contains("recipients", [userId])
    .or(`actor_id.is.null,actor_id.neq.${userId}`)
    .gt("created_at", readAt);
  if (error) return 0;
  return count ?? 0;
}

export async function getProjectDetail(projectId: string, knownTeams?: TeamRow[]) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(projectId))
    return null;
  const db = await createClient();
  const res = await db.from("projects").select("*").eq("id", projectId).maybeSingle();
  if (res.error) throw new Error("Không tải được dự án.");
  if (!res.data) return null;
  const project = res.data as ProjectRow;
  const [teams, tasks, docs, comments, { people, memberships }] = await Promise.all([
    knownTeams ?? all<TeamRow>(db, "teams"),
    all<ProjectTaskRow>(db, "project_tasks", "*", projectId),
    all<ProjectDocRow>(db, "project_docs", "*", projectId),
    all<ProjectCommentRow>(db, "project_comments", "*", projectId),
    directory(db),
  ]);
  const team = teams.find((t) => t.id === project.team_id);
  const person = (id: string | null) => people.find((p) => p.id === id);
  const members = people.filter((p) => canAssign(p, project.team_id, memberships));
  return {
    project,
    team,
    members,
    participants: people.filter((p) => p.is_active),
    tasks: tasks.map((t) => ({
      ...normalizeTask(t),
      assignee: person(t.assignee_id),
      invalid: !!t.assignee_id && !members.some((m) => m.id === t.assignee_id),
    })),
    docs: docs
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
      .map((d) => ({ ...d, updater: person(d.updated_by) })),
    comments: comments
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map((c) => ({
        ...c,
        author: person(c.author_id),
        authorTeams: teams.filter((t) =>
          memberships.some((m) => m.team_id === t.id && m.user_id === c.author_id),
        ),
      })),
  };
}
export type ProjectDetailView = NonNullable<Awaited<ReturnType<typeof getProjectDetail>>>;
export async function getRevisions(docId: string, page: number) {
  const db = await createClient();
  return checked(
    await db
      .from("doc_revisions")
      .select("*")
      .eq("doc_id", docId)
      .order("updated_at", { ascending: false })
      .order("id")
      .range(page * 10, page * 10 + 10),
  ) as Revision[];
}
export async function getAdminOverviewData() {
  const db = await createClient();
  const [teams, profiles, memberships, suggestions] = await Promise.all([
    all<TeamRow>(db, "teams"),
    all<ProfileRow>(db, "profiles"),
    db
      .from("team_members")
      .select("*")
      .then((r) => checked(r) as TeamMemberRow[]),
    all<PublicSuggestionRow>(db, "public_suggestions"),
  ]);
  return {
    teams: teams.sort((a, b) => a.name.localeCompare(b.name, "vi")),
    profiles: profiles.sort(
      (a, b) =>
        a.member_code.localeCompare(b.member_code) ||
        a.display_name.localeCompare(b.display_name, "vi"),
    ),
    memberships,
    suggestions: suggestions.sort(
      (a, b) =>
        Number(a.is_reviewed) - Number(b.is_reviewed) || b.created_at.localeCompare(a.created_at),
    ),
  };
}
