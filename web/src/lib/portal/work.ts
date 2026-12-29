import type {
  ProfileRow,
  ProjectRow,
  ProjectTaskRow,
  TeamMemberRow,
  TeamRow,
} from "@/types/database";
import { isWithinWeek } from "./format";
import { taskStatus } from "./kanban";

export type Person = Pick<
  ProfileRow,
  "id" | "display_name" | "username" | "is_active" | "system_role" | "nickname"
> & { member_code?: string };
export type Membership = Pick<TeamMemberRow, "team_id" | "user_id" | "team_role">;

// Rows from deployments before the workflow and Kanban migrations lack these fields.
export function normalizeTask(t: ProjectTaskRow): ProjectTaskRow {
  return {
    ...t,
    kind: t.kind ?? "task",
    status: taskStatus(t),
    description: t.description ?? "",
  };
}

export function canAssign(person: Person | undefined, teamId: string, memberships: Membership[]) {
  return (
    !!person?.is_active &&
    (person.system_role === "lead" ||
      memberships.some((m) => m.team_id === teamId && m.user_id === person.id))
  );
}

export interface ProjectSummaryView extends ProjectRow {
  team: TeamRow | null;
  taskTotal: number;
  taskDone: number;
  commentCount: number;
}

export function partitionProjectsByStatus<T extends Pick<ProjectRow, "status">>(
  projects: readonly T[],
): { active: T[]; done: T[] } {
  const active: T[] = [];
  const done: T[] = [];
  for (const project of projects) {
    if (project.status === "done") done.push(project);
    else active.push(project);
  }
  return { active, done };
}

export function filterCalendarTasks<
  T extends Pick<ProjectTaskRow, "due_at" | "is_done" | "kind">,
>(tasks: readonly T[], options: { showDone: boolean; kindFilter?: string }): T[] {
  const kindFilter = options.kindFilter ?? "";
  return tasks.filter(
    (t) =>
      !!t.due_at &&
      t.is_done === options.showDone &&
      (!kindFilter || t.kind === kindFilter),
  );
}

export function sortCalendarItems<T extends { date: string | null }>(
  items: readonly T[],
  descending = false,
): T[] {
  return [...items].sort((a, b) => {
    const ta = a.date ? Date.parse(a.date) : descending ? -Infinity : Infinity;
    const tb = b.date ? Date.parse(b.date) : descending ? -Infinity : Infinity;
    return descending ? tb - ta : ta - tb;
  });
}

export function isActivityUnread(createdAt: string, readAt: string | null | undefined): boolean {
  if (!readAt) return false;
  const createdMs = Date.parse(createdAt);
  const readMs = Date.parse(readAt);
  return Number.isFinite(createdMs) && Number.isFinite(readMs) && createdMs > readMs;
}

export function assemblePortalDashboardData(
  teams: TeamRow[],
  raw: {
    projects: ProjectRow[];
    tasks: ProjectTaskRow[];
    comments: { project_id: string }[];
    people: Person[];
    memberships: Membership[];
  },
  teamSlug?: string,
  now = Date.now(),
) {
  const activeTeam = teams.find((t) => t.slug === teamSlug);
  const counts = new Map<string, number>();
  for (const c of raw.comments) counts.set(c.project_id, (counts.get(c.project_id) ?? 0) + 1);
  const projects: ProjectSummaryView[] = raw.projects
    .filter((p) => !teamSlug || p.team_id === activeTeam?.id)
    .map((p) => ({
      ...p,
      team: teams.find((t) => t.id === p.team_id) ?? null,
      taskTotal: 0,
      taskDone: 0,
      commentCount: counts.get(p.id) ?? 0,
    }));
  const byId = new Map(projects.map((p) => [p.id, p]));
  const tasks = raw.tasks.flatMap((t) => {
    const p = byId.get(t.project_id);
    if (!p) return [];
    p.taskTotal++;
    if (t.is_done) p.taskDone++;
    const assignee = raw.people.find((u) => u.id === t.assignee_id);
    return [
      {
        ...normalizeTask(t),
        assignee: assignee?.display_name,
        needsAssignment: !canAssign(assignee, p.team_id, raw.memberships),
      },
    ];
  });
  const open = tasks.filter((t) => !t.is_done);
  return {
    projects,
    activeTeam,
    tasks,
    upcomingProjects: projects.filter((p) => p.status !== "done" && isWithinWeek(p.deadline, now)),
    upcomingTasks: open.filter((t) => isWithinWeek(t.due_at, now)),
  };
}
