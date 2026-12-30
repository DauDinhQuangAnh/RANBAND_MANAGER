"use server";

import { createClient } from "@/lib/supabase/server";
import { canEditTeam, getPortalViewer } from "@/lib/portal/auth";
import { parseVietnamDatetimeInput, sanitizeHttpUrl } from "@/lib/portal/format";
import { type ActionState, fail, saved, field, writeError, getProjectContext } from "./shared";

const VALID_STATUSES: ReadonlySet<string> = new Set(["planned", "in_progress", "review", "done"]);

const VALID_DOC_TYPES: ReadonlySet<string> = new Set(["note", "link", "script"]);

export async function saveProject(data: FormData): Promise<ActionState> {
  const viewer = await getPortalViewer();
  if (!viewer) return fail("Phiên đã hết hạn.");
  const id = field(data, "project_id"),
    team = field(data, "team_id"),
    title = field(data, "title"),
    status = field(data, "status");
  if (!canEditTeam(viewer, team)) return fail("Bạn không có quyền sửa trong Ban này.");
  const work_code = field(data, "work_code").toUpperCase() || null;
  if (work_code && !/^[A-Z0-9][A-Z0-9_-]{0,31}$/.test(work_code))
    return fail("Mã gồm chữ không dấu, số, gạch ngang hoặc gạch dưới.");
  if (title.length < 2 || title.length > 160 || !VALID_STATUSES.has(status))
    return fail("Tên hoặc trạng thái dự án không hợp lệ.");
  const deadline = parseVietnamDatetimeInput(field(data, "deadline"));
  if (field(data, "deadline") && !deadline) return fail("Hạn dự án không hợp lệ.");
  if (!viewer.workflows && work_code) return fail("Cần nâng cấp dữ liệu để lưu mã đợt.");
  const payload = {
    title,
    status,
    deadline,
    ...(viewer.workflows ? { work_code } : {}),
    summary: field(data, "summary"),
  };
  const db = await createClient();
  if (!viewer.workflows && id && status === "done") {
    const open = await db
      .from("project_tasks")
      .select("id")
      .eq("project_id", id)
      .eq("is_done", false)
      .limit(1);
    if (open.error) return writeError(open.error);
    if (open.data?.length) return fail("Cần hoàn tất các việc trước khi đóng dự án.");
  }
  const version = Number(field(data, "version"));
  if (id && (!Number.isInteger(version) || version < 1)) return fail("Thiếu phiên bản dự án.");
  const q = id
    ? db
        .from("projects")
        .update({ ...payload, version: version + 1 })
        .eq("id", id)
        .eq("team_id", team)
        .eq("version", version)
    : db.from("projects").insert({ ...payload, team_id: team, created_by: viewer.profile.id });
  const result = await q.select("id").maybeSingle();
  if (result.error || !result.data) return writeError(result.error);
  return saved("Đã lưu dự án.", id ? undefined : "/portal/projects/" + result.data.id);
}

export async function saveDoc(data: FormData) {
  const ctx = await getProjectContext(data);
  if (!ctx) return fail("Không thể xác nhận quyền cập nhật.");
  const id = field(data, "doc_id"),
    title = field(data, "title"),
    doc_type = field(data, "doc_type"),
    content_md = field(data, "content_md");
  const raw = field(data, "external_url"),
    external_url = sanitizeHttpUrl(raw);
  if (!VALID_DOC_TYPES.has(doc_type) || title.length < 2 || title.length > 160)
    return fail("Tên hoặc loại tài liệu không hợp lệ.");
  if ((raw || doc_type === "link") && !external_url)
    return fail("Cần liên kết http hoặc https hợp lệ.");
  if (!external_url && !content_md) return fail("Nhập nội dung hoặc liên kết tài liệu.");
  const payload = { title, doc_type, content_md, external_url, updated_by: ctx.viewer.profile.id };
  const q = id
    ? ctx.db
        .from("project_docs")
        .update(payload)
        .eq("id", id)
        .eq("project_id", ctx.projectId)
        .eq("updated_at", field(data, "stamp"))
    : ctx.db.from("project_docs").insert({ ...payload, project_id: ctx.projectId });
  const r = await q.select("id").maybeSingle();
  return r.error || !r.data ? writeError(r.error) : saved("Đã lưu tài liệu.");
}

export async function addComment(data: FormData) {
  const ctx = await getProjectContext(data, false);
  if (!ctx) return fail("Không thể xác nhận quyền góp ý.");
  const body = field(data, "body");
  if (!body || body.length > 2000) return fail("Bình luận cần từ 1 đến 2000 ký tự.");
  const reply_to = field(data, "reply_to") || null;
  if (!ctx.viewer.workflows && reply_to) return fail("Cần nâng cấp dữ liệu để trả lời.");
  const { error } = await ctx.db.from("project_comments").insert({
    body,
    author_id: ctx.viewer.profile.id,
    project_id: ctx.projectId,
    ...(ctx.viewer.workflows ? { reply_to } : {}),
  });
  return error ? writeError(error) : saved("Đã gửi bình luận.");
}

export async function removeItem(data: FormData) {
  const table = field(data, "table");
  if (!["projects", "project_tasks", "project_docs", "project_comments"].includes(table))
    return fail("Loại dữ liệu không hợp lệ.");
  const ctx = await getProjectContext(data, table !== "project_comments");
  if (!ctx) return fail("Không thể xác nhận quyền xóa.");
  const q = ctx.db.from(table).delete().eq("id", field(data, "id"));
  if (table === "projects") q.eq("id", ctx.projectId);
  else q.eq("project_id", ctx.projectId);
  if (table === "project_comments" && !ctx.viewer.isLead) q.eq("author_id", ctx.viewer.profile.id);
  const r = await q.eq("updated_at", field(data, "stamp")).select("id").maybeSingle();
  return r.error || !r.data
    ? writeError(r.error)
    : saved("Đã xóa.", table === "projects" ? "/portal" : undefined);
}
