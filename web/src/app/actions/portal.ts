"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured, usernameToInternalEmail } from "@/lib/supabase/env";
import { canEditTeam, getPortalViewer } from "@/lib/portal/auth";
import {
  parseVietnamDatetimeInput,
  sanitizeHttpUrl,
  TASK_KIND,
  TASK_STATUS_META,
} from "@/lib/portal/format";
import type { ProjectTaskRow, TaskStatus } from "@/types/database";

export interface ActionState {
  ok: boolean;
  message: string;
  path?: string;
  stamp?: string;
}

const VALID_STATUSES: ReadonlySet<string> = new Set(["planned", "in_progress", "review", "done"]);

const VALID_DOC_TYPES: ReadonlySet<string> = new Set(["note", "link", "script"]);

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;
const MEMBER_CODE_PATTERN = /^RB[0-9]{4}$/;

export async function signInAction(
  _prev: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message: "Chưa cấu hình biến môi trường Supabase (.env.local).",
    };
  }

  const rawInput = String(formData.get("username") ?? "").trim();
  const normalized = rawInput.toLowerCase();
  const upperCode = rawInput.toUpperCase();
  const password = String(formData.get("password") ?? "");
  const nextPath = String(formData.get("next") ?? "/portal");

  if (!/^[a-z0-9_]{3,32}$/.test(normalized) || !password) {
    return { ok: false, message: "Vui lòng nhập đầy đủ mã số thành viên (MSTV) và mật khẩu." };
  }

  let resolvedUsername = normalized;
  if (process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) {
    const admin = createAdminClient();
    const lookup = MEMBER_CODE_PATTERN.test(upperCode)
      ? await admin
          .from("profiles")
          .select("username")
          .eq("member_code", upperCode)
          .maybeSingle()
      : await admin
          .from("profiles")
          .select("username")
          .eq("username", normalized)
          .maybeSingle();
    if (lookup.data?.username) {
      resolvedUsername = lookup.data.username;
    }
  } else if (upperCode === "RB0001") {
    resolvedUsername = "quanganh";
  }

  const supabase = await createClient();
  const email = usernameToInternalEmail(resolvedUsername);

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    if (error?.status === 429)
      return { ok: false, message: "Bạn thử đăng nhập quá nhiều lần. Vui lòng chờ một lát." };
    if (!error?.status || error.status >= 500 || error.status === 401 || error.status === 403)
      return { ok: false, message: "Chưa kết nối được dịch vụ đăng nhập. Vui lòng thử lại sau." };
    return {
      ok: false,
      message: "Sai mã số thành viên hoặc mật khẩu. Nhắn Lead Quang Anh nếu bạn quên mật khẩu nhé!",
    };
  }

  // Đảm bảo tài khoản có hồ sơ active trong bảng profiles và kiểm tra cờ đổi mật khẩu lần đầu
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_active, must_change_password")
    .eq("id", data.user.id)
    .maybeSingle();

  if (!profile || !profile.is_active) {
    await supabase.auth.signOut({ scope: "local" });
    return {
      ok: false,
      message: profileError
        ? "Chưa tải được hồ sơ. Vui lòng thử lại."
        : "Tài khoản này đang tạm khóa hoặc chưa được Lead kích hoạt.",
    };
  }

  revalidatePath("/portal", "layout");
  if (profile.must_change_password) {
    redirect("/portal/change-password");
  }

  const safeRedirect =
    /^\/portal(?:\/|\?|$)/.test(nextPath) &&
    !nextPath.startsWith("/portal/login") &&
    !nextPath.startsWith("/portal/change-password")
      ? nextPath
      : "/portal";
  redirect(safeRedirect);
}

export async function changeOwnPasswordAction(
  _prev: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  if (!isSupabaseConfigured()) {
    return fail("Chưa cấu hình biến môi trường Supabase.");
  }

  const viewer = await getPortalViewer();
  if (!viewer) {
    return fail("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
  }

  const isForced = viewer.profile.must_change_password;
  const currentPassword = String(formData.get("current_password") ?? "");
  const newPassword = String(formData.get("new_password") ?? "");
  const confirmPassword = String(formData.get("confirm_password") ?? "");

  if (newPassword.length < MIN_PASSWORD_LENGTH || newPassword.length > MAX_PASSWORD_LENGTH) {
    return fail(`Mật khẩu mới cần từ ${MIN_PASSWORD_LENGTH} đến ${MAX_PASSWORD_LENGTH} ký tự.`);
  }
  if (newPassword !== confirmPassword) {
    return fail("Hai lần nhập mật khẩu mới không khớp nhau.");
  }
  if (isForced && !process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) {
    return fail("Chưa cấu hình quyền xác nhận đổi mật khẩu trên máy chủ.");
  }

  const supabase = await createClient();

  if (!isForced) {
    if (!currentPassword) {
      return fail("Vui lòng nhập mật khẩu hiện tại.");
    }
    if (newPassword === currentPassword) {
      return fail("Mật khẩu mới phải khác mật khẩu hiện tại.");
    }
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: usernameToInternalEmail(viewer.profile.username),
      password: currentPassword,
    });
    if (verifyError) {
      return fail("Mật khẩu hiện tại không đúng.");
    }
  }

  const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
  if (updateError) {
    if (/same|different/i.test(updateError.message)) {
      return fail("Mật khẩu mới phải khác mật khẩu tạm trước đó.");
    }
    return fail("Không cập nhật được mật khẩu. Vui lòng thử mật khẩu khác mạnh hơn.");
  }

  if (isForced) {
    const { error: flagError } = await createAdminClient()
      .from("profiles")
      .update({ must_change_password: false })
      .eq("id", viewer.profile.id);
    if (flagError) {
      return fail("Đã đổi mật khẩu nhưng chưa cập nhật trạng thái tài khoản. Hãy thử lại.");
    }
  }

  revalidatePath("/portal", "layout");
  redirect("/portal");
}

export async function signOutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut({ scope: "local" });
  }
  revalidatePath("/portal", "layout");
  redirect("/portal/login");
}

const fail = (message: string): ActionState => ({ ok: false, message });
function saved(message = "Đã lưu.", path?: string): ActionState {
  revalidatePath("/portal", "layout");
  return { ok: true, message, path };
}
function field(data: FormData, key: string) {
  return String(data.get(key) ?? "").trim();
}
function writeError(e: { message: string; code?: string } | null) {
  const known: Record<string, string> = {
    unfinished_tasks: "Còn việc chưa xong. Hoàn tất các việc trước khi đóng dự án.",
    invalid_assignee: "Hãy chọn thành viên đang hoạt động trong Ban phụ trách hoặc Lead.",
    forbidden: "Bạn không có quyền chuyển thẻ trong dự án này.",
    task_not_found: "Không tìm thấy thẻ trong dự án này. Hãy tải lại bảng.",
    invalid_task_status: "Cột tiến độ không hợp lệ.",
    project_closed: "Mở lại dự án trước khi thêm hoặc mở lại công việc.",
    schedule_required: "Chọn ngày giờ cho lịch hoạt động.",
    invalid_teams: "Trưởng Ban phải là thành viên của Ban đó.",
    invalid_member_code: "Mã số thành viên cần đúng định dạng RB0001–RB9999.",
  };
  if (!e) return fail("Dữ liệu đã thay đổi hoặc bạn không còn quyền sửa. Hãy tải lại.");
  if (e.code === "23505") return fail("Dữ liệu đã tồn tại. Kiểm tra lại thông tin.");
  return fail(known[e.message] ?? "Không lưu được. Kiểm tra dữ liệu, quyền truy cập và thử lại.");
}

async function context(data: FormData | string, edit = true) {
  const viewer = await getPortalViewer();
  if (!viewer || viewer.profile.must_change_password) return null;
  const db = await createClient();
  const projectId = typeof data === "string" ? data : field(data, "project_id");
  const { data: p, error } = await db
    .from("projects")
    .select("id,team_id,status")
    .eq("id", projectId)
    .maybeSingle();
  if (error || !p || (edit && !canEditTeam(viewer, p.team_id))) return null;
  return { db, viewer, projectId, project: p };
}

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

export async function saveTask(data: FormData): Promise<ActionState & { task?: ProjectTaskRow }> {
  const ctx = await context(data);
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

  const ctx = await context(projectId);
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
  const ctx = await context(data);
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

export async function saveDoc(data: FormData) {
  const ctx = await context(data);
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
  const ctx = await context(data, false);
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
  const ctx = await context(data, table !== "project_comments");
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

export async function saveTeam(data: FormData) {
  const viewer = await getPortalViewer();
  if (!viewer?.isLead || viewer.profile.must_change_password)
    return fail("Chỉ Lead có quyền quản lý Ban.");
  const id = field(data, "id"),
    name = field(data, "name"),
    slug = field(data, "slug"),
    badge_color = field(data, "badge_color");
  if (name.length < 2 || name.length > 80 || !/^#[a-f0-9]{6}$/i.test(badge_color))
    return fail("Kiểm tra tên và màu Ban.");
  const db = await createClient(),
    values = { name, badge_color, description: field(data, "description") };
  const q = id
    ? db.from("teams").update(values).eq("id", id)
    : db.from("teams").insert({ ...values, slug });
  const r = await q.select("id").maybeSingle();
  return r.error || !r.data ? writeError(r.error) : saved("Đã lưu Ban.");
}

export async function saveMember(data: FormData) {
  const viewer = await getPortalViewer();
  if (!viewer?.isLead || viewer.profile.must_change_password)
    return fail("Chỉ Lead có quyền quản lý tài khoản.");
  if (!viewer.workflows) return fail("Cần nâng cấp dữ liệu để phân Ban.");
  const db = await createClient();
  const full_name = field(data, "display_name");
  const rawMemberCode = field(data, "member_code").toUpperCase();
  const rawUsername = field(data, "username").toLowerCase();
  const teams = Array.from(new Set(data.getAll("team_ids").map(String)));
  const heads = Array.from(new Set(data.getAll("head_ids").map(String)));
  if (full_name.length < 2 || full_name.length > 80) return fail("Tên cần từ 2 đến 80 ký tự.");
  if (rawMemberCode && !MEMBER_CODE_PATTERN.test(rawMemberCode))
    return fail("Mã số thành viên cần đúng định dạng RB0001–RB9999.");
  if (heads.some((id) => !teams.includes(id)))
    return fail("Hãy chọn Ban tương ứng cho Trưởng Ban.");
  const params = {
    full_name,
    alias_name: field(data, "nickname"),
    instrument: field(data, "instrument_role"),
    team_ids: teams,
    head_ids: heads,
    ...(rawMemberCode ? { new_member_code: rawMemberCode } : {}),
  };
  const member_id = field(data, "user_id");
  if (member_id) {
    const r = await db.rpc("save_portal_member", { member_id, ...params });
    return r.error ? writeError(r.error) : saved("Đã lưu thông tin và phân Ban.");
  }
  const password = String(data.get("password") ?? "");
  const username = rawUsername || rawMemberCode.toLowerCase();
  if (
    !MEMBER_CODE_PATTERN.test(rawMemberCode) ||
    !/^[a-z0-9_]{3,32}$/.test(username) ||
    password.length < MIN_PASSWORD_LENGTH ||
    password.length > MAX_PASSWORD_LENGTH
  )
    return fail(
      `Kiểm tra MSTV (VD: RB0014) và mật khẩu tạm (${MIN_PASSWORD_LENGTH}–${MAX_PASSWORD_LENGTH} ký tự).`,
    );
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY?.trim())
    return fail("Chưa cấu hình quyền cấp tài khoản.");
  const admin = createAdminClient();
  const { data: created, error } = await admin.auth.admin.createUser({
    email: usernameToInternalEmail(username),
    password,
    email_confirm: true,
  });
  if (error || !created.user)
    return fail("Không cấp được tài khoản. Kiểm tra MSTV có bị trùng không.");
  const result = await db.rpc("save_portal_member", {
    ...params,
    member_id: created.user.id,
    new_username: username,
    new_member_code: rawMemberCode,
    require_password_change: true,
  });
  if (result.error) {
    // A lost response can mean the transaction was committed. Check before rollback.
    const check = await admin.from("profiles").select("id").eq("id", created.user.id).maybeSingle();
    if (check.error)
      return fail("Chưa xác định được trạng thái hồ sơ. Kiểm tra Auth và hồ sơ trước khi thử lại.");
    if (!check.data) {
      const rollback = await admin.auth.admin.deleteUser(created.user.id);
      return rollback.error
        ? fail("Chưa tạo được hồ sơ. Hãy kiểm tra tài khoản còn lại trong Auth.")
        : writeError(result.error);
    }
  }
  return saved(`Đã cấp tài khoản ${rawMemberCode} và phân Ban.`);
}

export async function changePassword(data: FormData) {
  const viewer = await getPortalViewer();
  if (!viewer?.isLead || viewer.profile.must_change_password)
    return fail("Chỉ Lead được đặt lại mật khẩu.");
  const password = String(data.get("password") ?? "");
  if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH)
    return fail(`Mật khẩu cần từ ${MIN_PASSWORD_LENGTH} đến ${MAX_PASSWORD_LENGTH} ký tự.`);
  const id = field(data, "user_id");
  const db = await createClient();
  const check = await db.from("profiles").select("id").eq("id", id).maybeSingle();
  if (!check.data || check.error) return fail("Không tìm thấy thành viên.");
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY?.trim())
    return fail("Chưa cấu hình quyền đổi mật khẩu.");
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(id, { password });
  if (error) return fail("Không đổi được mật khẩu.");
  // Nếu Lead cấp lại mật khẩu cho thành viên khác -> yêu cầu thành viên tự đổi khi đăng nhập lại
  if (id !== viewer.profile.id) {
    await admin.from("profiles").update({ must_change_password: true }).eq("id", id);
  }
  return saved(
    id !== viewer.profile.id
      ? "Đã đặt lại mật khẩu tạm. Thành viên sẽ tự đổi mật khẩu riêng ở lần đăng nhập kế tiếp."
      : "Đã đổi mật khẩu.",
  );
}

export async function toggleActive(data: FormData) {
  const viewer = await getPortalViewer();
  const id = field(data, "user_id");
  if (!viewer?.isLead || viewer.profile.must_change_password || id === viewer.profile.id)
    return fail("Không thể thay đổi trạng thái này.");
  const db = await createClient();
  const next = field(data, "next") === "true";
  const r = await db
    .from("profiles")
    .update({ is_active: next })
    .eq("id", id)
    .eq("is_active", !next)
    .select("id")
    .maybeSingle();
  return r.error || !r.data
    ? writeError(r.error)
    : saved(next ? "Đã mở khóa." : "Đã khóa tài khoản.");
}

export async function markReviewed(data: FormData) {
  const viewer = await getPortalViewer();
  if (!viewer?.isLead || viewer.profile.must_change_password)
    return fail("Chỉ Lead được duyệt thư.");
  const db = await createClient();
  const r = await db
    .from("public_suggestions")
    .update({ is_reviewed: field(data, "next") === "true" })
    .eq("id", field(data, "id"))
    .select("id")
    .maybeSingle();
  return r.error || !r.data ? writeError(r.error) : saved();
}

export async function markActivityReadAction(): Promise<ActionState & { readAt?: string }> {
  const viewer = await getPortalViewer();
  if (!viewer || viewer.profile.must_change_password) {
    return fail("Phiên đăng nhập đã hết hạn.");
  }
  if (!viewer.hasActivityReadTracking) {
    return fail("Chưa kích hoạt theo dõi trạng thái đã đọc trên cơ sở dữ liệu.");
  }
  const db = await createClient();
  const { data, error } = await db.rpc("mark_activity_read");
  if (error) return writeError(error);
  revalidatePath("/portal", "layout");
  return {
    ok: true,
    message: "Đã đánh dấu thông báo là đã đọc.",
    readAt: typeof data === "string" ? data : new Date().toISOString(),
  };
}
