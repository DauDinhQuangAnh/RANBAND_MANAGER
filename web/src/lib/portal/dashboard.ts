import { filterCalendarTasks, sortCalendarItems, type ProjectSummaryView } from "./work";
import type { Activity, ProjectDocRow, ProjectTaskRow, TeamRow } from "@/types/database";
import { isWithinWeek, TASK_KIND } from "./format";

export const sections: Record<string, string> = {
  mine: "Việc của tôi",
  projects: "Dự án",
  calendar: "Lịch hoạt động",
  docs: "Kho tài liệu",
  activity: "Thông báo",
  overview: "Tổng quan",
};
type DashboardTask = Pick<
  ProjectTaskRow,
  | "id"
  | "project_id"
  | "title"
  | "status"
  | "is_done"
  | "kind"
  | "due_at"
  | "assignee_id"
  | "updated_at"
> & { assignee?: string; needsAssignment: boolean };

type DashboardActivityItem = Omit<Activity, "actor_id" | "recipients"> & {
  forMe: boolean;
  actorName: string;
};

export interface DashboardProps {
  now: number;
  me: string;
  teams: TeamRow[];
  editableTeamIds: string[];
  projects: ProjectSummaryView[];
  tasks: DashboardTask[];
  docs: Pick<ProjectDocRow, "id" | "project_id" | "title" | "doc_type" | "updated_at">[];
  personalActivity: DashboardActivityItem[];
  activity: DashboardActivityItem[];
  activityReadAt: string | null;
  canTrackActivityRead: boolean;
}

export const projectPath = (id: string) => "/portal/projects/" + id;
export function getDashboardModel(
  props: DashboardProps,
  params: Pick<URLSearchParams, "get">,
  workflows: boolean,
) {
  const { now, me, teams, editableTeamIds, projects: allProjects, tasks: allTasks } = props;
  const requested = params.get("view") ?? "";
  const view =
    Object.hasOwn(sections, requested) && (workflows || requested !== "activity")
      ? requested
      : "overview";
  const team = params.get("team") ?? "";
  const code = workflows ? (params.get("code") ?? "") : "";
  const query = params.get("q") ?? "";
  const q = query.trim().toLowerCase();
  const filter = !workflows && view === "calendar" ? "" : (params.get("filter") ?? "");
  const calendarDone = view === "calendar" && params.get("history") === "1";

  const projects = allProjects.filter(
    (p) => (!team || p.team?.slug === team) && (!code || p.work_code === code),
  );
  const byId = new Map(projects.map((p) => [p.id, p]));
  const codes = [...new Set(allProjects.flatMap((p) => (p.work_code ? [p.work_code] : [])))].sort();
  const tasks = allTasks.filter((t) => byId.has(t.project_id));
  const open = tasks.filter((t) => !t.is_done);
  const urgent = open.filter((t) => isWithinWeek(t.due_at, now));
  const unassigned = open.filter((t) => t.needsAssignment);
  const late = open.filter((t) => !!t.due_at && Date.parse(t.due_at) < now);
  const mine = open.filter((t) => t.assignee_id === me);
  const editable = teams.filter((t) => editableTeamIds.includes(t.id));
  const matching = (s: string) => s.toLowerCase().includes(q);
  const route = (v: string, f = "", extra?: Record<string, string>) => {
    const url = new URLSearchParams({ view: v });
    if (q) url.set("q", query);
    if (team) url.set("team", team);
    if (code) url.set("code", code);
    if (f) url.set("filter", f);
    if (extra) {
      for (const [k, val] of Object.entries(extra)) {
        if (val) url.set(k, val);
      }
    }
    return "/portal?" + url;
  };
  const overview = view === "overview";
  function taskMatches(t: DashboardTask) {
    const p = byId.get(t.project_id)!;
    return matching([t.title, t.assignee, p.title, p.work_code, TASK_KIND[t.kind]].join(" "));
  }
  return {
    view,
    team,
    code,
    query,
    q,
    filter,
    calendarDone,
    projects,
    byId,
    codes,
    tasks,
    open,
    urgent,
    unassigned,
    late,
    mine,
    editable,
    matching,
    route,
    overview,
    taskMatches,
    now,
    me,
    teams,
    editableTeamIds,
    workflows,
  };
}
export type DashboardModel = ReturnType<typeof getDashboardModel>;

export function getQueueItems(model: DashboardModel) {
  const {
    overview,
    view,
    filter,
    tasks,
    taskMatches,
    projects,
    matching,
    calendarDone,
    unassigned,
    late,
    urgent,
    me,
    now,
    byId,
  } = model;
  let rows: DashboardTask[] = [];
  let projectRows: ProjectSummaryView[] = [];
  let deadlineCount = 0;
  let upcomingCalendarTotal = 0;
  let doneCalendarTotal = 0;
  if (overview) {
    const deadlines = projects.filter(
      (p) => p.status !== "done" && isWithinWeek(p.deadline, now) && matching(p.title),
    );
    deadlineCount = deadlines.length;
    if (!filter || filter === "active") projectRows = deadlines;
    const selected = filter === "unassigned" ? unassigned : filter === "late" ? late : urgent;
    rows = selected.filter(taskMatches);
  } else if (view === "mine") {
    rows = tasks.filter(
      (t) => t.assignee_id === me && t.is_done === (filter === "done") && taskMatches(t),
    );
  } else if (view === "calendar") {
    const scheduled = filter ? [] : projects.filter((p) => p.deadline && matching(p.title));
    function calendar(showDone: boolean) {
      const events = filterCalendarTasks(tasks, { showDone, kindFilter: filter }).filter(
        taskMatches,
      );
      const deadlines = scheduled.filter((p) => (p.status === "done") === showDone);
      return { events, deadlines, total: events.length + deadlines.length };
    }
    const upcoming = calendar(false);
    const done = calendar(true);
    upcomingCalendarTotal = upcoming.total;
    doneCalendarTotal = done.total;
    const selected = calendarDone ? done : upcoming;
    rows = selected.events;
    projectRows = selected.deadlines;
  }
  const items = sortCalendarItems(
    [
      ...rows.map((t) => ({ date: t.due_at, task: t, project: byId.get(t.project_id)! })),
      ...projectRows.map((p) => ({ date: p.deadline, task: null, project: p })),
    ],
    calendarDone,
  );
  return { items, deadlineCount, upcomingCalendarTotal, doneCalendarTotal };
}
