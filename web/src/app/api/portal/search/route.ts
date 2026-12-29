import { getPortalViewer } from "@/lib/portal/auth";
import { all } from "@/lib/portal/queries";
import type { PaletteData } from "@/lib/portal/search";
import { createClient } from "@/lib/supabase/server";

const headers = { "Cache-Control": "private, no-store" };
const MAX_OPEN_TASKS = 1000;
const TASK_BATCH = 500;
type TaskMatch = Omit<PaletteData["tasks"][number], "assignee_name"> & {
  assignee: { display_name: string } | null;
};

async function listOpenSearchTasks(db: Awaited<ReturnType<typeof createClient>>) {
  const rows: TaskMatch[] = [];
  while (rows.length < MAX_OPEN_TASKS) {
    const remaining = Math.min(TASK_BATCH, MAX_OPEN_TASKS - rows.length);
    const res = await db
      .from("project_tasks")
      .select("id,project_id,title,status,due_at,assignee:profiles!assignee_id(display_name)")
      .eq("is_done", false)
      .order("updated_at", { ascending: false })
      .order("id")
      .range(rows.length, rows.length + remaining - 1)
      .returns<TaskMatch[]>();
    if (res.error) throw res.error;
    rows.push(...res.data);
    if (res.data.length < remaining) break;
  }
  return rows;
}

export async function GET() {
  try {
    const viewer = await getPortalViewer();
    if (!viewer || viewer.profile.must_change_password) {
      return Response.json({ error: "unauthorized" }, { status: 401, headers });
    }

    const db = await createClient();
    const [projects, tasks] = await Promise.all([
      all<PaletteData["projects"][number]>(db, "projects", "id,title,work_code,status,team_id"),
      listOpenSearchTasks(db),
    ]);
    const data: PaletteData = {
      teams: viewer.teams.map(({ id, name, slug }) => ({ id, name, slug })),
      projects: projects.map(({ id, title, work_code, status, team_id }) => ({
        id,
        title,
        work_code,
        status,
        team_id,
      })),
      tasks: tasks.map(({ id, project_id, title, status, due_at, assignee }) => ({
        id,
        project_id,
        title,
        status,
        due_at,
        assignee_name: assignee?.display_name ?? null,
      })),
    };
    return Response.json(data, { headers });
  } catch {
    return Response.json({ error: "search_unavailable" }, { status: 500, headers });
  }
}
