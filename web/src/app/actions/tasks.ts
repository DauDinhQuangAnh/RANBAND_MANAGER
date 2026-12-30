"use server";

import { parseVietnamDatetimeInput, TASK_KIND, TASK_STATUS_META } from "@/lib/portal/format";
import type { ProjectTaskRow, TaskStatus } from "@/types/database";
import { type ActionState, fail, saved, field, writeError, getProjectContext } from "./shared";

export async function saveTask(data: FormData): Promise<ActionState & { task?: ProjectTaskRow }> {
  const ctx = await getProjectContext(data);
  if (!ctx) return fail("Không thể xác nhận quyền sửa dự án.");
  const { db, projectId } = ctx;
  const id = field(data, "task_id"),
    title = field(data, "title"),
    kind = field(data, "kind") || "task",
    status = data.has("status") ? field(data, "status") : "todo",
    description = field(data, "description");
  const due_at = parseVietnamDatetimeInput(field(data, "due_at"));
  if (!Object.hasOwn(TASK_STATUS_META, status)) return fail("Cột tiến độ không hợp lệ.");
  if (description.length > 2000) return fail("Mô tả tối đa 2.000 ký tự.");
  if (!title || title.length > 200 || !Object.hasOwn(TASK_KIND, kind))
    return fail("Tên hoặc loại việc không hợp lệ.");
  if ((kind !== "task" || field(data, "due_at")) && !due_at) return fail("Cần ngày giờ hợp lệ.");
  const assignee_id = field(data, "assignee_id") || null;
  if (!ctx.viewer.workflows) {
    if (kind !== "task") return fail("Cần nâng cấp dữ liệu để phân loại lịch.");
    if (ctx.project.status === "done") return fail("Mở lại dự án trước khi sửa công việc.");
    if (assignee_id) {
      const person = await db
        .from("profiles")
        .select("system_role, team_members(team_id)")
        .eq("id", assignee_id)
        .eq("is_active", true)
        .maybeSingle();
      if (
        person.error ||
        !person.data ||
        (person.data.system_role !== "lead" &&
          !person.data.team_members.some(
            (m: { team_id: string }) => m.team_id === ctx.project.team_id,
          ))
      )
        return fail("Hãy chọn thành viên trong Ban hoặc Lead.");
    }
  }
  const payload = {
    title,
    ...(ctx.viewer.workflows ? { kind } : {}),
    due_at,
    assignee_id,
    // Older edit forms don't submit Kanban fields. Keep their existing values.
    ...(!id || data.has("description") ? { description } : {}),
    ...(!id || data.has("status") ? { status, is_done: status === "done" } : {}),
  };
  const q = id
    ? db
        .from("project_tasks")
        .update(payload)
        .eq("id", id)
        .eq("project_id", projectId)
        .eq("updated_at", field(data, "stamp"))
    : db.from("project_tasks").insert({ ...payload, project_id: projectId });
  const r = await q.select("*").maybeSingle();
  if (r.error || !r.data) return writeError(r.error);
  return { ...saved("Đã lưu công việc."), task: r.data as ProjectTaskRow };
}

type MovedTask = Pick<ProjectTaskRow, "id" | "status" | "is_done" | "sort_order" | "updated_at">;
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export async function moveTask(input: {
  projectId: string;
  taskId: string;
  targetStatus: TaskStatus;
  targetIndex: number;
}): Promise<ActionState & { task?: MovedTask }> {
  if (
    !input ||
    typeof input.projectId !== "string" ||
    typeof input.taskId !== "string" ||
    !UUID.test(input.projectId) ||
    !UUID.test(input.taskId)
  )
    return fail("Mã dự án hoặc thẻ không hợp lệ.");
  const { projectId, taskId, targetStatus, targetIndex } = input;
  if (typeof targetStatus !== "string" || !Object.hasOwn(TASK_STATUS_META, targetStatus))
    return fail("Cột tiến độ không hợp lệ.");
  if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex > 2147483647)
    return fail("Vị trí thẻ không hợp lệ.");

  const ctx = await getProjectContext(projectId);
  if (!ctx) return fail("Không thể xác nhận quyền chuyển thẻ trong dự án này.");
  const closed = "Mở lại dự án trước khi chuyển công việc ra khỏi cột Hoàn thành.";
  if (ctx.project.status === "done" && targetStatus !== "done") return fail(closed);
  const { data, error } = await ctx.db
    .rpc("move_project_task", {
      p_project_id: projectId,
      p_task_id: taskId,
      p_target_status: targetStatus,
      p_target_index: targetIndex,
    })
    .single<MovedTask>();
  if (error?.message === "project_closed") return fail(closed);
  if (error || !data) return writeError(error);
  return { ...saved("Đã cập nhật tiến độ."), task: data };
}

export async function toggleTask(data: FormData) {
  const ctx = await getProjectContext(data);
  if (!ctx) return fail("Không thể xác nhận quyền cập nhật.");
  if (ctx.project.status === "done" && field(data, "next_done") !== "true")
    return fail("Mở lại dự án trước khi mở lại việc.");
  const r = await ctx.db
    .from("project_tasks")
    .update({ is_done: field(data, "next_done") === "true" })
    .eq("id", field(data, "task_id"))
    .eq("project_id", ctx.projectId)
    .eq("updated_at", field(data, "stamp"))
    .select("id,updated_at")
    .maybeSingle();
  return r.error || !r.data ? writeError(r.error) : { ...saved(), stamp: r.data.updated_at };
}
