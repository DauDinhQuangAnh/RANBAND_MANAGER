import { getPortalViewer } from "@/lib/portal/auth";
import { buildProjectFingerprint } from "@/lib/portal/live-sync";
import { createClient } from "@/lib/supabase/server";

function json(body: { fingerprint: string } | { error: string }, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const viewer = await getPortalViewer();
    if (!viewer || viewer.profile.must_change_password) return json({ error: "unauthorized" }, 401);
    const { id } = await params;
    if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id))
      return json({ error: "invalid_project_id" }, 400);

    const db = await createClient();
    // The exact total detects deletions even when the newest row didn't change.
    async function summary(table: "project_tasks" | "project_docs" | "project_comments") {
      const { data, count, error } = await db
        .from(table)
        .select("updated_at", { count: "exact" })
        .eq("project_id", id)
        .order("updated_at", { ascending: false })
        .limit(1);
      if (error || count === null || (count && !data?.[0]?.updated_at))
        throw new Error("Missing project summary");
      return { count, latest: data?.[0]?.updated_at ?? null };
    }

    const [result, tasks, docs, comments] = await Promise.all([
      db.from("projects").select("version,updated_at").eq("id", id).maybeSingle(),
      summary("project_tasks"),
      summary("project_docs"),
      summary("project_comments"),
    ]);
    if (result.error) throw result.error;
    if (!result.data) return json({ error: "not_found" }, 404);
    const fingerprint = buildProjectFingerprint({ project: result.data, tasks, docs, comments });
    return json({ fingerprint });
  } catch {
    return json({ error: "fingerprint_unavailable" }, 503);
  }
}
