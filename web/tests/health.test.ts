import { test } from "node:test";
import assert from "node:assert/strict";
import { GET } from "../src/app/api/health/route";

test("health checks use no account or rows and distinguish a staged rollout", async (t) => {
  const env = { ...process.env };
  t.after(() => {
    process.env = env;
  });
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.test";
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "test-only";
  const requests: URL[] = [];
  let upgraded = false;
  const fetchMock = t.mock.method(globalThis, "fetch", async (url: URL) => {
    requests.push(url);
    if (url.pathname === "/auth/v1/settings") return Response.json({ disable_signup: true });
    if (url.pathname.endsWith("portal_activity") && !upgraded)
      return Response.json({ code: "PGRST205" }, { status: 404 });
    return Response.json({ code: "42501" }, { status: 401 });
  });
  assert.deepEqual(await (await GET()).json(), { auth: true, database: true, workflows: false });
  upgraded = true;
  assert.deepEqual(await (await GET()).json(), { auth: true, database: true, workflows: true });
  assert.equal(requests.length, 6);
  for (const url of requests) {
    assert.equal(url.origin, "https://example.test");
    if (url.pathname.startsWith("/rest/")) assert.equal(url.searchParams.get("limit"), "0");
  }
  fetchMock.mock.mockImplementation(async () => Response.json({ code: "invalid" }, { status: 401 }));
  assert.equal((await GET()).status, 503);
});
