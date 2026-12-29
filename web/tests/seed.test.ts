import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";

// Exercise the real script and SDK over a loopback-only test server. Never load .env.local.
test("bootstrap creates only the Lead and does not rewrite an existing account", async () => {
  const id = randomUUID();
  let users = 0;
  const profiles: {
    username: string;
    member_code?: string;
    system_role: string;
    must_change_password?: boolean;
    id: string;
  }[] = [];
  const requests: string[] = [];
  const server = createServer(async (req, res) => {
    const endpoint = new URL(req.url ?? "/", "http://localhost").pathname;
    requests.push(req.method + " " + endpoint);
    let raw = "";
    for await (const chunk of req) raw += chunk;
    res.setHeader("content-type", "application/json");
    if (endpoint === "/rest/v1/profiles" && req.method === "GET") {
      res.end(JSON.stringify(profiles));
      return;
    }
    if (endpoint === "/auth/v1/admin/users" && req.method === "POST") {
      users++;
      res.end(JSON.stringify({ id, email: "quanganh@example.test", user_metadata: {} }));
      return;
    }
    if (endpoint === "/rest/v1/profiles" && req.method === "POST") {
      profiles.push(JSON.parse(raw));
      res.statusCode = 201;
      res.end();
      return;
    }
    res.statusCode = 400;
    res.end("{}");
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const addr = server.address();
    assert(addr && typeof addr !== "string");
    const env = {
      ...process.env,
      NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:" + addr.port,
      SUPABASE_SERVICE_ROLE_KEY: randomUUID(),
      AUTH_INTERNAL_EMAIL_DOMAIN: "example.test",
      LEAD_INIT_PASSWORD: randomUUID(),
    };
    for (let n = 0; n < 2; n++) {
      const child = spawn(process.execPath, ["--import", "tsx", "scripts/seed-members.ts"], {
        env,
        windowsHide: true,
        stdio: "ignore",
      });
      const [status] = await once(child, "exit");
      assert.equal(status, 0);
    }
    assert.equal(users, 1);
    assert.equal(profiles.length, 1);
    assert.equal(profiles[0].username, "quanganh");
    assert.equal(profiles[0].member_code, "RB0001");
    assert.equal(profiles[0].system_role, "lead");
    assert.equal(profiles[0].must_change_password, false);
    assert.deepEqual(requests, [
      "GET /rest/v1/profiles",
      "POST /auth/v1/admin/users",
      "POST /rest/v1/profiles",
      "GET /rest/v1/profiles",
    ]);
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
