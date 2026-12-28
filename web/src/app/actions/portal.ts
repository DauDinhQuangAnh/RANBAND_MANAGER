"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured, usernameToInternalEmail } from "@/lib/supabase/env";
import { canEditTeam, getPortalViewer } from "@/lib/portal/auth";
import { parseVietnamDatetimeInput, sanitizeHttpUrl } from "@/lib/portal/format";
import type { DocType, ProjectStatus } from "@/types/database";

export interface ActionState {
  ok: boolean;
  message: string;
}

const VALID_STATUSES: ReadonlySet<string> = new Set([
  "planned",
  "in_progress",
  "review",
  "done",
]);

const VALID_DOC_TYPES: ReadonlySet<string> = new Set(["note", "link", "script"]);

function revalidatePortalRoutes(projectId?: string, teamSlug?: string) {
  revalidatePath("/portal");
  if (projectId) revalidatePath(`/portal/projects/${projectId}`);
  if (teamSlug) revalidatePath(`/portal/teams/${teamSlug}`);
  revalidatePath("/portal/admin");
}

export async function signInAction(
  _prev: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message: "Chưa cấu hình biến môi trường Supabase (.env.local).",
    };
  }

  const rawUsername = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const nextPath = String(formData.get("next") ?? "/portal");

  if (!rawUsername || !password) {
    return { ok: false, message: "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu." };
  }

  const supabase = await createClient();
  const email = usernameToInternalEmail(rawUsername);

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return {
      ok: false,
      message: "Sai tên đăng nhập hoặc mật khẩu. Nhắn Lead Quang Anh nếu bạn quên mật khẩu nhé!",
    };
  }

  // Đảm bảo tài khoản có hồ sơ active trong bảng profiles
  const { data: profile } = await supabase
    .from("profiles")
    .select("is_active")
    .eq("id", data.user.id)
    .maybeSingle();

  if (!profile || !profile.is_active) {
    await supabase.auth.signOut({ scope: "local" });
    return {
      ok: false,
      message: "Tài khoản này đang tạm khóa hoặc chưa được Lead kích hoạt.",
    };
  }

  const safeRedirect =
    nextPath.startsWith("/portal") && !nextPath.startsWith("//") ? nextPath : "/portal";
  redirect(safeRedirect);
}

export async function signOutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut({ scope: "local" });
  }
  redirect("/portal/login");
}

export async function createProjectAction(
  _prev: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const viewer = await getPortalViewer();
  if (!viewer) return { ok: false, message: "Vui lòng đăng nhập lại." };

  const teamId = String(formData.get("team_id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const summary = String(formData.get("summary") ?? "").trim();
  const rawStatus = String(formData.get("status") ?? "planned").trim();
  const deadline = parseVietnamDatetimeInput(String(formData.get("deadline") ?? ""));

  if (!teamId || title.length < 2 || title.length > 160) {
    return { ok: false, message: "Tên Project cần từ 2 đến 160 ký tự và phải chọn Ban phụ trách." };
  }
  if (!VALID_STATUSES.has(rawStatus)) {
    return { ok: false, message: "Trạng thái Project không hợp lệ." };
  }
  if (!canEditTeam(viewer, teamId)) {
    return { ok: false, message: "Chỉ thành viên thuộc Ban này hoặc Lead mới được tạo Project." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .insert({
      team_id: teamId,
      title,
      summary,
      status: rawStatus as ProjectStatus,
      deadline,
      created_by: viewer.profile.id,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, message: `Không tạo được Project: ${error?.message ?? "Lỗi không xác định"}` };
  }

  revalidatePortalRoutes(data.id);
  redirect(`/portal/projects/${data.id}`);
}

export async function updateProjectAction(
  _prev: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const viewer = await getPortalViewer();
  if (!viewer) return { ok: false, message: "Vui lòng đăng nhập lại." };

  const projectId = String(formData.get("project_id") ?? "").trim();
  const teamId = String(formData.get("team_id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const summary = String(formData.get("summary") ?? "").trim();
  const rawStatus = String(formData.get("status") ?? "in_progress").trim();
  const deadline = parseVietnamDatetimeInput(String(formData.get("deadline") ?? ""));
  const currentVersion = Number(formData.get("version") ?? 1);

  if (!projectId || !teamId || title.length < 2 || title.length > 160) {
    return { ok: false, message: "Dữ liệu cập nhật Project không hợp lệ." };
  }
  if (!VALID_STATUSES.has(rawStatus)) {
    return { ok: false, message: "Trạng thái không hợp lệ." };
  }
  if (!canEditTeam(viewer, teamId)) {
    return { ok: false, message: "Bạn không thuộc Ban phụ trách Project này nên chỉ có quyền xem và Comment." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .update({
      title,
      summary,
      status: rawStatus as ProjectStatus,
      deadline,
      version: currentVersion + 1,
    })
    .eq("id", projectId)
    .eq("version", currentVersion)
    .select("id")
    .maybeSingle();

  if (error) {
    return { ok: false, message: `Không thể lưu thay đổi: ${error.message}` };
  }
  if (!data) {
    return {
      ok: false,
      message: "Project vừa được thành viên khác cập nhật hoặc bạn không có quyền sửa. Hãy tải lại trang.",
    };
  }

  revalidatePortalRoutes(projectId);
  return { ok: true, message: "Đã lưu cập nhật Project thành công." };
}

export async function deleteProjectAction(formData: FormData): Promise<void> {
  const viewer = await getPortalViewer();
  if (!viewer) redirect("/portal/login");

  const projectId = String(formData.get("project_id") ?? "").trim();
  const teamId = String(formData.get("team_id") ?? "").trim();
  if (!projectId || !canEditTeam(viewer, teamId)) {
    redirect(`/portal/projects/${projectId}`);
  }

  const supabase = await createClient();
  await supabase.from("projects").delete().eq("id", projectId);

  revalidatePortalRoutes();
  redirect("/portal");
}

export async function createTaskAction(
  _prev: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const viewer = await getPortalViewer();
  if (!viewer) return { ok: false, message: "Vui lòng đăng nhập lại." };

  const projectId = String(formData.get("project_id") ?? "").trim();
  const teamId = String(formData.get("team_id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const assigneeId = String(formData.get("assignee_id") ?? "").trim() || null;
  const dueAt = parseVietnamDatetimeInput(String(formData.get("due_at") ?? ""));

  if (!projectId || title.length < 1 || title.length > 200) {
    return { ok: false, message: "Tên đầu việc không được để trống (tối đa 200 ký tự)." };
  }
  if (!canEditTeam(viewer, teamId)) {
    return { ok: false, message: "Chỉ thành viên Ban phụ trách mới được thêm đầu việc." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("project_tasks").insert({
    project_id: projectId,
    title,
    assignee_id: assigneeId,
    due_at: dueAt,
  });

  if (error) return { ok: false, message: `Lỗi thêm đầu việc: ${error.message}` };

  revalidatePortalRoutes(projectId);
  return { ok: true, message: "Đã thêm đầu việc mới." };
}

export async function toggleTaskAction(formData: FormData): Promise<void> {
  const viewer = await getPortalViewer();
  if (!viewer) return;

  const taskId = String(formData.get("task_id") ?? "").trim();
  const projectId = String(formData.get("project_id") ?? "").trim();
  const teamId = String(formData.get("team_id") ?? "").trim();
  const nextDone = String(formData.get("next_done") ?? "") === "true";

  if (!taskId || !projectId || !canEditTeam(viewer, teamId)) return;

  const supabase = await createClient();
  await supabase.from("project_tasks").update({ is_done: nextDone }).eq("id", taskId);
  revalidatePortalRoutes(projectId);
}

export async function deleteTaskAction(formData: FormData): Promise<void> {
  const viewer = await getPortalViewer();
  if (!viewer) return;

  const taskId = String(formData.get("task_id") ?? "").trim();
  const projectId = String(formData.get("project_id") ?? "").trim();
  const teamId = String(formData.get("team_id") ?? "").trim();
  if (!taskId || !projectId || !canEditTeam(viewer, teamId)) return;

  const supabase = await createClient();
  await supabase.from("project_tasks").delete().eq("id", taskId);
  revalidatePortalRoutes(projectId);
}

export async function createDocAction(
  _prev: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const viewer = await getPortalViewer();
  if (!viewer) return { ok: false, message: "Vui lòng đăng nhập lại." };

  const projectId = String(formData.get("project_id") ?? "").trim();
  const teamId = String(formData.get("team_id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const rawDocType = String(formData.get("doc_type") ?? "note").trim();
  const contentMd = String(formData.get("content_md") ?? "").trim();
  const rawExternalUrl = String(formData.get("external_url") ?? "").trim();

  if (!projectId || title.length < 2 || title.length > 160) {
    return { ok: false, message: "Tiêu đề tài liệu cần từ 2 đến 160 ký tự." };
  }
  if (!VALID_DOC_TYPES.has(rawDocType)) {
    return { ok: false, message: "Loại tài liệu không hợp lệ." };
  }
  if (!canEditTeam(viewer, teamId)) {
    return { ok: false, message: "Chỉ thành viên Ban phụ trách mới được thêm tài liệu." };
  }

  let safeUrl: string | null = null;
  if (rawExternalUrl) {
    safeUrl = sanitizeHttpUrl(rawExternalUrl);
    if (!safeUrl) {
      return { ok: false, message: "Đường link tài liệu phải bắt đầu bằng https:// hoặc http://." };
    }
  }

  const supabase = await createClient();
  const { error } = await supabase.from("project_docs").insert({
    project_id: projectId,
    title,
    doc_type: rawDocType as DocType,
    content_md: contentMd,
    external_url: safeUrl,
    updated_by: viewer.profile.id,
  });

  if (error) return { ok: false, message: `Không thêm được tài liệu: ${error.message}` };

  revalidatePortalRoutes(projectId);
  return { ok: true, message: "Đã lưu tài liệu vào Project." };
}

export async function deleteDocAction(formData: FormData): Promise<void> {
  const viewer = await getPortalViewer();
  if (!viewer) return;

  const docId = String(formData.get("doc_id") ?? "").trim();
  const projectId = String(formData.get("project_id") ?? "").trim();
  const teamId = String(formData.get("team_id") ?? "").trim();
  if (!docId || !projectId || !canEditTeam(viewer, teamId)) return;

  const supabase = await createClient();
  await supabase.from("project_docs").delete().eq("id", docId);
  revalidatePortalRoutes(projectId);
}

export async function createCommentAction(
  _prev: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const viewer = await getPortalViewer();
  if (!viewer) return { ok: false, message: "Vui lòng đăng nhập lại." };

  const projectId = String(formData.get("project_id") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();

  if (!projectId || body.length < 1 || body.length > 2000) {
    return { ok: false, message: "Nội dung bình luận cần từ 1 đến 2000 ký tự." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("project_comments").insert({
    project_id: projectId,
    author_id: viewer.profile.id,
    body,
  });

  if (error) return { ok: false, message: `Không gửi được bình luận: ${error.message}` };

  revalidatePortalRoutes(projectId);
  return { ok: true, message: "Đã gửi góp ý!" };
}

export async function deleteCommentAction(formData: FormData): Promise<void> {
  const viewer = await getPortalViewer();
  if (!viewer) return;

  const commentId = String(formData.get("comment_id") ?? "").trim();
  const projectId = String(formData.get("project_id") ?? "").trim();
  if (!commentId || !projectId) return;

  const supabase = await createClient();
  // RLS đảm bảo chỉ tác giả hoặc Lead mới xóa được bình luận này.
  await supabase.from("project_comments").delete().eq("id", commentId);
  revalidatePortalRoutes(projectId);
}

// ============================================================================
// LEAD-ONLY ADMIN ACTIONS (/portal/admin)
// ============================================================================

export async function createTeamAction(
  _prev: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const viewer = await getPortalViewer();
  if (!viewer?.isLead) return { ok: false, message: "Chỉ Lead mới có quyền tạo Ban." };

  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "")
    .trim()
    .toLowerCase();
  const description = String(formData.get("description") ?? "").trim();
  const badgeColor = String(formData.get("badge_color") ?? "#2563EB").trim();

  if (name.length < 2 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return {
      ok: false,
      message: "Tên Ban tối thiểu 2 ký tự và slug chỉ gồm chữ thường không dấu + gạch ngang (VD: truyen-thong).",
    };
  }
  if (!/^#[0-9A-Fa-f]{6}$/.test(badgeColor)) {
    return { ok: false, message: "Mã màu không hợp lệ (định dạng #RRGGBB)." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("teams").insert({
    name,
    slug,
    description,
    badge_color: badgeColor,
  });

  if (error) return { ok: false, message: `Lỗi tạo Ban: ${error.message}` };

  revalidatePortalRoutes();
  return { ok: true, message: `Đã tạo ${name}.` };
}

export async function createMemberAccountAction(
  _prev: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const viewer = await getPortalViewer();
  if (!viewer?.isLead) return { ok: false, message: "Chỉ Lead mới được cấp tài khoản thành viên." };

  const username = String(formData.get("username") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const displayName = String(formData.get("display_name") ?? "").trim();
  const nickname = String(formData.get("nickname") ?? "").trim();
  const instrumentRole = String(formData.get("instrument_role") ?? "").trim();
  const systemRole = String(formData.get("system_role") ?? "member") === "lead" ? "lead" : "member";
  const selectedTeamIds = formData
    .getAll("team_ids")
    .map((v) => String(v).trim())
    .filter(Boolean);

  if (!/^[a-z0-9_]{3,32}$/.test(username)) {
    return {
      ok: false,
      message: "Username cần 3–32 ký tự (chữ thường không dấu, số hoặc dấu gạch dưới _).",
    };
  }
  if (password.length < 8) {
    return { ok: false, message: "Mật khẩu cấp cho thành viên cần tối thiểu 8 ký tự." };
  }
  if (displayName.length < 2 || displayName.length > 80) {
    return { ok: false, message: "Tên hiển thị cần từ 2 đến 80 ký tự." };
  }

  try {
    const admin = createAdminClient();
    const email = usernameToInternalEmail(username);

    const { data: created, error: authErr } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authErr || !created.user) {
      return { ok: false, message: `Không tạo được tài khoản Auth: ${authErr?.message ?? "Lỗi"}` };
    }

    const { error: profileErr } = await admin.from("profiles").insert({
      id: created.user.id,
      username,
      display_name: displayName,
      nickname,
      instrument_role: instrumentRole,
      system_role: systemRole,
      is_active: true,
    });

    if (profileErr) {
      await admin.auth.admin.deleteUser(created.user.id);
      return { ok: false, message: `Không tạo được hồ sơ: ${profileErr.message}` };
    }

    if (selectedTeamIds.length > 0) {
      await admin.from("team_members").insert(
        selectedTeamIds.map((teamId) => ({
          team_id: teamId,
          user_id: created.user.id,
          team_role: "member",
        }))
      );
    }

    revalidatePortalRoutes();
    return { ok: true, message: `Đã cấp tài khoản @${username} cho ${displayName}.` };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Thiếu cấu hình SUPABASE_SERVICE_ROLE_KEY.",
    };
  }
}

export async function updateMemberTeamsAction(formData: FormData): Promise<void> {
  const viewer = await getPortalViewer();
  if (!viewer?.isLead) return;

  const userId = String(formData.get("user_id") ?? "").trim();
  const teamIds = formData
    .getAll("team_ids")
    .map((v) => String(v).trim())
    .filter(Boolean);

  if (!userId) return;

  const supabase = await createClient();
  await supabase.from("team_members").delete().eq("user_id", userId);
  if (teamIds.length > 0) {
    await supabase.from("team_members").insert(
      teamIds.map((teamId) => ({
        team_id: teamId,
        user_id: userId,
        team_role: "member",
      }))
    );
  }
  revalidatePortalRoutes();
}

export async function resetMemberPasswordAction(
  _prev: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const viewer = await getPortalViewer();
  if (!viewer?.isLead) return { ok: false, message: "Chỉ Lead mới được đặt lại mật khẩu." };

  const userId = String(formData.get("user_id") ?? "").trim();
  const newPassword = String(formData.get("new_password") ?? "");

  if (!userId || newPassword.length < 8) {
    return { ok: false, message: "Mật khẩu mới cần tối thiểu 8 ký tự." };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin.auth.admin.updateUserById(userId, {
      password: newPassword,
    });
    if (error) return { ok: false, message: `Lỗi đặt lại mật khẩu: ${error.message}` };
    return { ok: true, message: "Đã đặt lại mật khẩu thành công." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Thiếu SUPABASE_SERVICE_ROLE_KEY.",
    };
  }
}

export async function toggleMemberActiveAction(formData: FormData): Promise<void> {
  const viewer = await getPortalViewer();
  if (!viewer?.isLead) return;

  const userId = String(formData.get("user_id") ?? "").trim();
  const nextActive = String(formData.get("next_active") ?? "") === "true";
  if (!userId || userId === viewer.profile.id) return; // Tránh Lead tự khóa chính mình

  const supabase = await createClient();
  await supabase.from("profiles").update({ is_active: nextActive }).eq("id", userId);
  revalidatePortalRoutes();
}

export async function markSuggestionReviewedAction(formData: FormData): Promise<void> {
  const viewer = await getPortalViewer();
  if (!viewer?.isLead) return;

  const suggestionId = String(formData.get("suggestion_id") ?? "").trim();
  const nextReviewed = String(formData.get("next_reviewed") ?? "") === "true";
  if (!suggestionId) return;

  const supabase = await createClient();
  await supabase
    .from("public_suggestions")
    .update({ is_reviewed: nextReviewed })
    .eq("id", suggestionId);
  revalidatePortalRoutes();
}
