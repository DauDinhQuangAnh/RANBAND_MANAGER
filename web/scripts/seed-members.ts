import { createClient } from "@supabase/supabase-js";

async function main() {
  if (process.argv.includes("--help")) {
    console.log("Khởi tạo Lead duy nhất. Xem web/README.md để cấu hình.");
    return;
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const domain = (process.env.AUTH_INTERNAL_EMAIL_DOMAIN || "ranband.local").trim().toLowerCase();
  const password = process.env.LEAD_INIT_PASSWORD;
  if (!url || !key) throw new Error("Thiếu cấu hình Supabase.");
  const db = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data, error } = await db
    .from("profiles")
    .select("username")
    .or("username.eq.quanganh,system_role.eq.lead")
    .limit(1);
  if (error) throw error;
  if (data.length) {
    console.log("Đã có Lead hoặc hồ sơ quanganh. Giữ nguyên tài khoản và quyền hiện tại.");
    return;
  }
  if (!password || password.length < 8)
    throw new Error("Cần LEAD_INIT_PASSWORD ít nhất 8 ký tự.");
  const { data: created, error: createError } = await db.auth.admin.createUser({
    email: "quanganh@" + domain,
    password,
    email_confirm: true,
  });
  if (createError || !created.user) throw createError ?? new Error("Không tạo được Lead.");
  const result = await db.from("profiles").insert({
    id: created.user.id,
    username: "quanganh",
    member_code: "RB0001",
    display_name: "Đậu Đình Quang Anh",
    system_role: "lead",
    must_change_password: false,
  });
  if (result.error) {
    // A dropped response may hide a successful insert.
    const verify = await db.from("profiles").select("id").eq("id", created.user.id).maybeSingle();
    if (verify.error)
      throw new Error("Không xác nhận được hồ sơ. Kiểm tra Auth và profiles trước khi thử lại.");
    if (verify.data) {
      console.log("Đã xác nhận hồ sơ Lead.");
      return;
    }
    const rollback = await db.auth.admin.deleteUser(created.user.id);
    if (rollback.error) throw new Error("Tạo hồ sơ thất bại. Cần kiểm tra tài khoản Auth vừa tạo.");
    throw result.error;
  }
  console.log("Đã tạo duy nhất tài khoản Lead. Cấp các tài khoản riêng trong Quản trị.");
}
main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
