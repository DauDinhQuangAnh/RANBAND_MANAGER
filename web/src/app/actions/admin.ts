"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { usernameToInternalEmail } from "@/lib/supabase/env";
import { getPortalViewer } from "@/lib/portal/auth";
import {
  MIN_PASSWORD_LENGTH,
  MAX_PASSWORD_LENGTH,
  MEMBER_CODE_PATTERN,
  fail,
  saved,
  field,
  writeError,
} from "./shared";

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
