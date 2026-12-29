import assert from "node:assert/strict";
import { test } from "node:test";
import { canReuseDashboard } from "../src/lib/portal/navigation";

const portal = (query = "") => new URL("/portal" + query, "https://example.org");

test("all dashboard views and filters sharing a snapshot can change locally", () => {
  const core = [
    "",
    "?view=overview",
    "?view=mine",
    "?view=projects&code=LS-TET2027#projects",
    "?view=calendar&team=1&q=tet&filter=late",
  ];
  for (const from of core) {
    for (const to of core) assert.ok(canReuseDashboard(portal(from), portal(to)));
  }
});

test("a different server view, path or origin requires navigation", () => {
  for (const view of ["docs", "activity"]) {
    const from = portal("?view=" + view);
    assert.ok(canReuseDashboard(from, portal("?view=" + view + "&q=abc")));
    assert.equal(canReuseDashboard(from, portal()), false);
    assert.equal(canReuseDashboard(portal("?view=mine"), from), false);
  }
  assert.equal(canReuseDashboard(portal("?view=docs"), portal("?view=activity")), false);
  assert.equal(canReuseDashboard(portal("/projects/1"), portal()), false);
  assert.equal(canReuseDashboard(portal(), portal("/admin")), false);
  assert.equal(canReuseDashboard(portal(), new URL("https://other.org/portal")), false);
});
