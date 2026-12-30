"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured, usernameToInternalEmail } from "@/lib/supabase/env";
import { getPortalViewer } from "@/lib/portal/auth";
import {
  type ActionState,
  MIN_PASSWORD_LENGTH,
  MAX_PASSWORD_LENGTH,
  MEMBER_CODE_PATTERN,
  fail,
} from "./shared";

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
      ? await admin.from("profiles").select("username").eq("member_code", upperCode).maybeSingle()
      : await admin.from("profiles").select("username").eq("username", normalized).maybeSingle();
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
