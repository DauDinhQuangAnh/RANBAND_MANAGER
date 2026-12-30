import { getDashboardModel, getQueueItems } from "../src/lib/portal/dashboard";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  assemblePortalDashboardData,
  canAssign,
  filterCalendarTasks,
  isActivityUnread,
  partitionProjectsByStatus,
  sortCalendarItems,
  type Person,
} from "../src/lib/portal/work";
import {
  applyOptimisticTaskMove,
  groupTasksByStatus,
  resolveDropIndex,
} from "../src/lib/portal/kanban";
import {
  parseVietnamDatetimeInput,
  toDatetimeLocalInput,
  describeDeadline,
  isWithinWeek,
  sanitizeHttpUrl,
} from "../src/lib/portal/format";
import type { ProjectRow, ProjectTaskRow, TeamRow } from "../src/types/database";
const now = Date.parse("2027-01-01T10:00:00+07:00");
const at = (minutes: number) => new Date(now + minutes * 60000).toISOString();
const person: Person = {
  id: "a",
  display_name: "A",
  username: "member",
  system_role: "member",
  is_active: true,
  nickname: "",
};
const memberships = [
  { team_id: "music", user_id: "a", team_role: "member" as const },
  { team_id: "media", user_id: "a", team_role: "head" as const },
];
const teams = ["music", "media", "ops"].map((id) => ({
  id,
  name: id,
  slug: id,
  badge_color: "#333333",
  description: "",
  created_at: at(0),
})) satisfies TeamRow[];
const project: ProjectRow = {
  id: "p",
  team_id: "music",
  title: "Live session",
  work_code: "LS-01",
  summary: "",
  deadline: at(9 * 1440),
  status: "in_progress",
  version: 1,
  created_by: null,
  created_at: at(0),
  updated_at: at(0),
};
const task: ProjectTaskRow = {
  id: "t",
  project_id: "p",
  title: "Schedule",
  status: "todo",
  description: "",
  kind: "task",
  assignee_id: "a",
  is_done: false,
  sort_order: 1,
  due_at: at(-5),
  updated_at: at(0),
  created_at: at(0),
};
const raw = {
  people: [person],
  projects: [project],
  tasks: [task],
  memberships,
  comments: [{ project_id: "p" }],
};

test("legacy tasks retain completion and default to a regular task without a description", () => {
  const legacy = { ...task };
  Reflect.deleteProperty(legacy, "kind");
  Reflect.deleteProperty(legacy, "status");
  Reflect.deleteProperty(legacy, "description");
  const tasks = [legacy, { ...legacy, id: "old", is_done: true }];
  const result = assemblePortalDashboardData(teams, { ...raw, tasks }, "", now);
  assert.equal(result.tasks[0].kind, "task");
  assert.equal(result.tasks[0].description, "");
  assert.deepEqual(
    result.tasks.map((t) => t.status),
    ["todo", "done"],
  );
  assert.equal(groupTasksByStatus(tasks).done[0].id, "old");
  assert.equal(result.upcomingTasks[0].id, task.id);
});

const board = [
  { ...task, id: "b", sort_order: 2048 },
  { ...task, id: "a", sort_order: 1024 },
  { ...task, id: "c", sort_order: 3072 },
  { ...task, id: "d", status: "review", sort_order: 1024, description: "Check mix" },
] satisfies ProjectTaskRow[];
const ids = (tasks: ProjectTaskRow[]) => tasks.map((t) => t.id);

test("grouping orders cards by position and id and includes empty columns", () => {
  const grouped = groupTasksByStatus([...board, { ...task, id: "aa", sort_order: 2048 }]);
  assert.deepEqual(ids(grouped.todo), ["a", "aa", "b", "c"]);
  assert.deepEqual(ids(grouped.review), ["d"]);
  assert.deepEqual(grouped.in_progress, []);
  assert.deepEqual(grouped.done, []);
});

test("same-column reordering uses the index after removal and preserves the rollback snapshot", () => {
  const original = structuredClone(board);
  const down = applyOptimisticTaskMove(board, "a", "todo", 2);
  assert.deepEqual(ids(groupTasksByStatus(down).todo), ["b", "c", "a"]);
  const up = applyOptimisticTaskMove(down, "a", "todo", 0);
  assert.deepEqual(ids(groupTasksByStatus(up).todo), ["a", "b", "c"]);
  assert.deepEqual(board, original);
});

test("moving into an empty column syncs completion both ways and retains card details", () => {
  const closed = applyOptimisticTaskMove(board, "d", "done", 0);
  const grouped = groupTasksByStatus(closed);
  assert.deepEqual(grouped.review, []);
  assert.deepEqual(grouped.done, [{ ...board[3], status: "done", is_done: true }]);
  const open = applyOptimisticTaskMove(closed, "d", "in_progress", 0);
  assert.equal(groupTasksByStatus(open).in_progress[0].is_done, false);
  assert.equal(board[3].status, "review");
});

test("cross-column moves insert at the start, middle or end of the full target column", () => {
  for (const [index, expected] of [
    [0, ["d", "a", "b", "c"]],
    [1, ["a", "d", "b", "c"]],
    [3, ["a", "b", "c", "d"]],
    [100, ["a", "b", "c", "d"]],
  ] as const) {
    const moved = applyOptimisticTaskMove(board, "d", "todo", index);
    assert.deepEqual(ids(groupTasksByStatus(moved).todo), expected);
    assert.equal(moved.length, board.length);
  }
});

test("a tight gap gets new preview positions without mutating unrelated cards", () => {
  const compact = board.map((t) => ({ ...t, sort_order: t.sort_order / 1024 }));
  const preview = applyOptimisticTaskMove(compact, "d", "todo", 1);
  assert.deepEqual(ids(groupTasksByStatus(preview).todo), ["a", "d", "b", "c"]);
  assert.deepEqual(
    compact.map((t) => t.sort_order),
    [2, 1, 3, 1],
  );
  assert.deepEqual(applyOptimisticTaskMove(board, "unknown", "done", 1), board);
});

test("optimistic moves match RPC rebalancing near integer limits", () => {
  const tasks = [
    { ...task, id: "first", sort_order: -2147483648 },
    { ...task, id: "last", sort_order: 2147483647 },
    board[3],
  ];
  const start = applyOptimisticTaskMove(tasks, "d", "todo", 0);
  assert.deepEqual(
    start.map((t) => t.sort_order),
    [0, 1024, 2048],
  );
  const end = applyOptimisticTaskMove(tasks, "d", "todo", 2);
  assert.deepEqual(
    end.map((t) => t.sort_order),
    [1024, 2048, 3072],
  );
});

test("Vietnam date inputs round-trip across midnight", () => {
  assert.equal(parseVietnamDatetimeInput("2027-01-01T00:30"), "2026-12-31T17:30:00.000Z");
  assert.equal(toDatetimeLocalInput(at(0)), "2027-01-01T10:00");
  for (const val of ["2027-02-29T01:01", "2027-01-02T24:00", "", "invalid"])
    assert.equal(parseVietnamDatetimeInput(val), null);
});
test("deadline labels use minutes, status and exact seven-day boundary", () => {
  assert.equal(describeDeadline(at(-5), "planned", now).label, "Quá hạn 5 phút");
  assert.equal(describeDeadline(at(80), "in_progress", now).label, "Còn 80 phút");
  assert.equal(describeDeadline(at(0), "in_progress", now).label, "Đến hạn");
  assert.equal(describeDeadline(at(-1), "done", now).urgency, "done");
  assert.equal(isWithinWeek(at(7 * 1440), now), true);
  assert.equal(isWithinWeek(at(7 * 1440 + 1), now), false);
  assert.equal(isWithinWeek(null, now), false);
});
test("assignment requires active lead or membership in the responsible team", () => {
  for (const id of ["music", "media"]) assert.equal(canAssign(person, id, memberships), true);
  assert.equal(canAssign(person, "ops", memberships), false);
  assert.equal(canAssign({ ...person, is_active: false }, "music", memberships), false);
  assert.equal(canAssign({ ...person, system_role: "lead" }, "ops", memberships), true);
  assert.equal(canAssign(undefined, "music", memberships), false);
});
test("overdue work remains visible regardless of project deadline or legacy done status", () => {
  for (const p of [
    project,
    { ...project, deadline: null },
    { ...project, status: "done" as const },
  ]) {
    const d = assemblePortalDashboardData(teams, { ...raw, projects: [p] }, undefined, now);
    assert.equal(d.upcomingTasks[0].id, "t");
    assert.equal(d.upcomingProjects.length, 0);
    assert.equal(d.projects[0].commentCount, 1);
  }
});
test("team filter, completion and reassignment after membership changes", () => {
  assert.equal(assemblePortalDashboardData(teams, raw, "ops", now).tasks.length, 0);
  const d = assemblePortalDashboardData(
    teams,
    { ...raw, memberships: [], tasks: [task, { ...task, id: "b", is_done: true, status: "done" }] },
    "music",
    now,
  );
  assert.equal(d.projects[0].taskDone, 1);
  assert.equal(d.projects[0].taskTotal, 2);
  assert.equal(d.upcomingTasks.length, 1);
  assert.equal(d.tasks[0].needsAssignment, true);
});
test("document links only accept absolute HTTP(S)", () => {
  assert.equal(sanitizeHttpUrl("https://example.org"), "https://example.org/");
  assert.equal(sanitizeHttpUrl("file:///no"), null);
  assert.equal(sanitizeHttpUrl(""), null);
});

test("filtered drops use full-column positions, including hidden neighbors", () => {
  const all = ["a", "b", "c", "d", "e"].map((id) => ({ id }));
  const visible = [all[1], all[3]];
  assert.equal(resolveDropIndex(all, visible, 0, true, true), 1);
  assert.equal(resolveDropIndex(all, visible, 1, true, true), 3);
  assert.equal(resolveDropIndex(all, visible, 1, false, true), 5);
  assert.equal(resolveDropIndex(all, [], 0, false, true), 5);
  assert.equal(resolveDropIndex(all, all, 2, false, false), 2);
});

test("projects partition cleanly into active and completed archives", () => {
  const list = [
    { ...project, id: "p1", status: "planned" as const },
    { ...project, id: "p2", status: "done" as const },
    { ...project, id: "p3", status: "in_progress" as const },
    { ...project, id: "p4", status: "review" as const },
    { ...project, id: "p5", status: "done" as const },
  ];
  const { active, done } = partitionProjectsByStatus(list);
  assert.deepEqual(
    active.map((p) => p.id),
    ["p1", "p3", "p4"],
  );
  assert.deepEqual(
    done.map((p) => p.id),
    ["p2", "p5"],
  );
});

test("calendar hides completed history by default and sorts open ascending vs done descending", () => {
  const items = [
    { id: "done-old", due_at: at(-10_000), is_done: true, kind: "rehearsal" as const },
    { id: "done-new", due_at: at(-60), is_done: true, kind: "shoot" as const },
    { id: "open-late", due_at: at(-120), is_done: false, kind: "rehearsal" as const },
    { id: "open-soon", due_at: at(180), is_done: false, kind: "shoot" as const },
    { id: "open-nodate", due_at: null, is_done: false, kind: "task" as const },
  ];
  const upcoming = sortCalendarItems(
    filterCalendarTasks(items, { showDone: false }).map((t) => ({ id: t.id, date: t.due_at })),
    false,
  );
  assert.deepEqual(
    upcoming.map((x) => x.id),
    ["open-late", "open-soon"],
  );
  const completed = sortCalendarItems(
    filterCalendarTasks(items, { showDone: true }).map((t) => ({ id: t.id, date: t.due_at })),
    true,
  );
  assert.deepEqual(
    completed.map((x) => x.id),
    ["done-new", "done-old"],
  );
  const shootsOnly = filterCalendarTasks(items, { showDone: false, kindFilter: "shoot" });
  assert.deepEqual(
    shootsOnly.map((x) => x.id),
    ["open-soon"],
  );
});

test("activity unread helper compares timestamps strictly against read watermark", () => {
  assert.equal(isActivityUnread(at(5), at(0)), true);
  assert.equal(isActivityUnread(at(0), at(0)), false);
  assert.equal(isActivityUnread(at(-5), at(0)), false);
  assert.equal(isActivityUnread(at(5), null), false);
  assert.equal(isActivityUnread(at(5), undefined), false);
});

function dashboard(search: string, workflows = true) {
  const data = assemblePortalDashboardData(
    teams,
    {
      ...raw,
      projects: [{ ...project, deadline: at(70) }],
      tasks: [task, { ...task, id: "finished", is_done: true, status: "done" }],
    },
    "",
    now,
  );
  return getDashboardModel(
    {
      now,
      me: "a",
      teams,
      editableTeamIds: [],
      projects: data.projects,
      tasks: data.tasks,
      docs: [],
      activity: [],
      personalActivity: [],
      activityReadAt: null,
      canTrackActivityRead: false,
    },
    new URLSearchParams(search),
    workflows,
  );
}
test("dashboard keeps filters in links and scopes tasks to matching projects", () => {
  const model = dashboard("team=music&code=LS-01&q=LIVE&filter=late");
  assert.equal(
    model.route("mine", "done"),
    "/portal?view=mine&q=LIVE&team=music&code=LS-01&filter=done",
  );
  const queue = getQueueItems(model);
  assert.equal(queue.deadlineCount, 1);
  assert.deepEqual(
    queue.items.map((item) => item.task?.id),
    ["t"],
  );
  for (const search of ["team=media", "code=OTHER", "q=none"])
    assert.equal(getQueueItems(dashboard(search)).items.length, 0);
  assert.equal(dashboard("view=constructor").view, "overview");
  assert.equal(dashboard("view=activity", false).view, "overview");
});
test("personal and calendar views separate history and include deadlines only without a kind filter", () => {
  const mine = dashboard("view=mine&filter=done");
  assert.deepEqual(
    getQueueItems(mine).items.map((i) => i.task?.id),
    ["finished"],
  );
  assert.equal(getQueueItems({ ...mine, me: "other" }).items.length, 0);
  const history = getQueueItems(dashboard("view=calendar&history=1"));
  assert.equal(history.upcomingCalendarTotal, 2);
  assert.equal(history.doneCalendarTotal, 1);
  assert.equal(history.items[0].task?.id, "finished");
  assert.equal(getQueueItems(dashboard("view=calendar&filter=task")).items.length, 1);
});
