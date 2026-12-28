import { test } from "node:test";
import assert from "node:assert/strict";
import { assemblePortalDashboardData, canAssign, type Person } from "../src/lib/portal/work";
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

test("legacy tasks without a kind appear as regular tasks on the dashboard", () => {
  const legacy = { ...task };
  Reflect.deleteProperty(legacy, "kind");
  const result = assemblePortalDashboardData(teams, { ...raw, tasks: [legacy] }, "", now);
  assert.equal(result.tasks[0].kind, "task");
  assert.equal(result.upcomingTasks[0].id, task.id);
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
    { ...raw, memberships: [], tasks: [task, { ...task, id: "b", is_done: true }] },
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
