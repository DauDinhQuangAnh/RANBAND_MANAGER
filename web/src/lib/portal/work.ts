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
