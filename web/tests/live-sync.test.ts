import { test } from "node:test";
import assert from "node:assert/strict";
import { buildProjectFingerprint, shouldApplyLiveSync } from "../src/lib/portal/live-sync";

const old = { updated_at: "2026-12-29T09:00:00.123455+07:00" };
const latest = { updated_at: "2026-12-29T02:00:00.123456Z" };
const detail = {
  project: { version: 3, ...old },
  tasks: [latest, old],
  docs: [],
  comments: [old],
};

test("displayed fingerprint agrees with count and newest timestamp regardless of row order", () => {
  const expected = buildProjectFingerprint({
    project: detail.project,
    tasks: { count: 2, latest: latest.updated_at },
    docs: { count: 0, latest: null },
    comments: { count: 1, latest: "2026-12-29T02:00:00.123455Z" },
  });
  assert.equal(buildProjectFingerprint(detail), expected);
  assert.equal(buildProjectFingerprint({ ...detail, tasks: [old, latest] }), expected);
});

test("project edits, removed rows and sub-millisecond changes affect the fingerprint", () => {
  const initial = buildProjectFingerprint(detail);
  for (const change of [
    { project: { ...detail.project, version: 4 } },
    { project: { ...detail.project, ...latest } },
    { tasks: [latest] },
    { tasks: [old, old] },
    { docs: [old] },
    { comments: [latest] },
  ]) {
    assert.notEqual(buildProjectFingerprint({ ...detail, ...change }), initial);
  }
});

test("live sync ignores identical data, refreshes idle projects and defers during edits", () => {
  assert.equal(shouldApplyLiveSync("a", "a", false), "unchanged");
  assert.equal(shouldApplyLiveSync("a", "a", true), "unchanged");
  assert.equal(shouldApplyLiveSync("a", "b", false), "refresh");
  assert.equal(shouldApplyLiveSync("a", "b", true), "defer");
});
