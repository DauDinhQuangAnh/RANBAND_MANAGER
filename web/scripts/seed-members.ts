/**
 * Script tạo tài khoản khởi tạo cho Lead Quang Anh (chạy CỤC BỘ, KHÔNG commit mật khẩu!)
 *
 * Cách dùng trên máy local sau khi đã có .env.local (chứa NEXT_PUBLIC_SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY):
 *   $env:LEAD_INIT_PASSWORD="MatKhauManhCuaBan123!"; npm run seed:members
 *
 * Script sẽ:
 *   1. Tạo tài khoản Lead `quanganh` (nếu chưa có) trên Supabase Auth (đã xác nhận email tự động).
 *   2. Upsert hồ sơ vào bảng `public.profiles` với `system_role = 'lead'`.
 *   3. Gắn `quanganh` vào Ban Truyền thông (nếu bảng `teams` đã seed).
 *   4. Sau khi đăng nhập `/portal/admin`, Lead có thể tạo tiếp 11 tài khoản thành viên còn lại trực tiếp trên web!
 */

import { createClient } from "@supabase/supabase-js";

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const domain = process.env.AUTH_INTERNAL_EMAIL_DOMAIN || "ranband.local";
  const initialPassword = process.env.LEAD_INIT_PASSWORD;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      "Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY trong môi trường."
    );
    process.exit(1);
  }

  if (!initialPassword || initialPassword.length < 8) {
    console.error(
      'Vui lòng truyền mật khẩu khởi tạo tối thiểu 8 ký tự qua biến môi trường LEAD_INIT_PASSWORD (ví dụ: $env:LEAD_INIT_PASSWORD="...")'
    );
    process.exit(1);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const username = "quanganh";
  const email = `${username}@${domain}`;

  const { data: existingList, error: listError } = await admin.auth.admin.listUsers();
  if (listError) {
    console.error("Không thể kiểm tra danh sách users:", listError.message);
    process.exit(1);
  }

  let userId = existingList.users.find((u) => u.email?.toLowerCase() === email)?.id;

  if (!userId) {
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email,
      password: initialPassword,
      email_confirm: true,
    });
    if (createError || !created.user) {
      console.error("Lỗi tạo tài khoản Lead:", createError?.message);
      process.exit(1);
    }
    userId = created.user.id;
    console.log(`Đã tạo tài khoản Supabase Auth cho Lead: ${username}`);
  } else {
    console.log(`Tài khoản ${username} đã tồn tại (${userId}), cập nhật hồ sơ...`);
  }

  const { error: profileError } = await admin.from("profiles").upsert({
    id: userId,
    username,
    display_name: "Quang Anh",
    nickname: "Lead",
    instrument_role: "Lead / Điều hành",
    system_role: "lead",
    is_active: true,
  });

  if (profileError) {
    console.error("Lỗi tạo profile Lead:", profileError.message);
    process.exit(1);
  }

  const { data: mediaTeam } = await admin
    .from("teams")
    .select("id")
    .eq("slug", "truyen-thong")
    .maybeSingle();

  if (mediaTeam) {
    await admin.from("team_members").upsert({
      team_id: mediaTeam.id,
      user_id: userId,
      team_role: "head",
    });
  }

  console.log("Hoàn tất! Bạn có thể đăng nhập /portal/login bằng username: quanganh");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
