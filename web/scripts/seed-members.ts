/**
 * Script khởi tạo 12 tài khoản mẫu tạm thời (chạy CỤC BỘ, KHÔNG commit mật khẩu vào Git!)
 *
 * Cách dùng trên máy local sau khi có .env.local (NEXT_PUBLIC_SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY):
 *   $env:LEAD_INIT_PASSWORD="MatKhauLeadManh123!"
 *   $env:MEMBER_DEMO_PASSWORD="MatKhauThanhVien123!"
 *   npm run seed:members
 */

import { createClient } from "@supabase/supabase-js";

interface SampleMemberSeed {
  username: string;
  display_name: string;
  nickname: string;
  instrument_role: string;
  system_role: "lead" | "member";
  teamSlugs: string[];
}

const SAMPLE_MEMBERS: SampleMemberSeed[] = [
  {
    username: "quanganh",
    display_name: "Quang Anh",
    nickname: "Lead ver4",
    instrument_role: "Lead / Điều hành & Kỹ thuật AI",
    system_role: "lead",
    teamSlugs: ["truyen-thong"],
  },
  {
    username: "tt_bien_tap",
    display_name: "Thành viên 02 (Mẫu)",
    nickname: "Biên tập Trend",
    instrument_role: "Vocal phụ / Kịch bản & Content",
    system_role: "member",
    teamSlugs: ["truyen-thong"],
  },
  {
    username: "tt_quay_dung",
    display_name: "Thành viên 03 (Mẫu)",
    nickname: "Tay máy Pocket 4",
    instrument_role: "Quay DJI Pocket 4 & Thu Mic Mini 3",
    system_role: "member",
    teamSlugs: ["truyen-thong"],
  },
  {
    username: "tt_truc_page",
    display_name: "Thành viên 04 (Mẫu)",
    nickname: "Admin Trực Page",
    instrument_role: "Quản trị Fanpage & TikTok",
    system_role: "member",
    teamSlugs: ["truyen-thong"],
  },
  {
    username: "an_guitar_1",
    display_name: "Thành viên 05 (Mẫu)",
    nickname: "Guitar Chính",
    instrument_role: "Guitar Acoustic / Lead",
    system_role: "member",
    teamSlugs: ["am-nhac"],
  },
  {
    username: "an_guitar_2",
    display_name: "Thành viên 06 (Mẫu)",
    nickname: "Guitar Đệm",
    instrument_role: "Guitar Rhythm / Hát bè",
    system_role: "member",
    teamSlugs: ["am-nhac"],
  },
  {
    username: "an_cajon",
    display_name: "Thành viên 07 (Mẫu)",
    nickname: "Trống Cajon",
    instrument_role: "Cajon / Giữ nhịp",
    system_role: "member",
    teamSlugs: ["am-nhac"],
  },
  {
    username: "an_organ",
    display_name: "Thành viên 08 (Mẫu)",
    nickname: "Phím Organ",
    instrument_role: "Organ / Hòa âm",
    system_role: "member",
    teamSlugs: ["am-nhac"],
  },
  {
    username: "an_vocal_1",
    display_name: "Thành viên 09 (Mẫu)",
    nickname: "Vocal Chính",
    instrument_role: "Vocal chính",
    system_role: "member",
    teamSlugs: ["am-nhac"],
  },
  {
    username: "an_vocal_2",
    display_name: "Thành viên 10 (Mẫu)",
    nickname: "Vocal & Host Review",
    instrument_role: "Vocal / Dẫn chuyện Review Đồng Nai",
    system_role: "member",
    teamSlugs: ["am-nhac", "truyen-thong"],
  },
  {
    username: "hc_dia_diem",
    display_name: "Thành viên 11 (Mẫu)",
    nickname: "Thổ địa Đồng Nai",
    instrument_role: "Khảo sát địa điểm Review Đồng Nai",
    system_role: "member",
    teamSlugs: ["hau-can"],
  },
  {
    username: "hc_thiet_bi",
    display_name: "Thành viên 12 (Mẫu)",
    nickname: "Hậu cần & Thiện nguyện",
    instrument_role: "Nhạc cụ, Thiết bị & Tầm nhìn Thiện nguyện",
    system_role: "member",
    teamSlugs: ["hau-can"],
  },
];

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const domain = process.env.AUTH_INTERNAL_EMAIL_DOMAIN || "ranband.local";
  const leadPassword = process.env.LEAD_INIT_PASSWORD;
  const memberPassword = process.env.MEMBER_DEMO_PASSWORD || leadPassword;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      "Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY trong môi trường."
    );
    process.exit(1);
  }

  if (!leadPassword || leadPassword.length < 8) {
    console.error(
      'Vui lòng truyền mật khẩu tối thiểu 8 ký tự qua LEAD_INIT_PASSWORD (ví dụ: $env:LEAD_INIT_PASSWORD="...")'
    );
    process.exit(1);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const [{ data: existingList, error: listError }, { data: teamsData }] = await Promise.all([
    admin.auth.admin.listUsers({ perPage: 200 }),
    admin.from("teams").select("id, slug"),
  ]);

  if (listError) {
    console.error("Không thể kiểm tra danh sách users:", listError.message);
    process.exit(1);
  }

  const emailToId = new Map(
    existingList.users
      .filter((u) => u.email)
      .map((u) => [u.email!.toLowerCase(), u.id])
  );
  const slugToTeamId = new Map((teamsData ?? []).map((t) => [t.slug, t.id]));

  for (const member of SAMPLE_MEMBERS) {
    const email = `${member.username}@${domain}`.toLowerCase();
    const pwd = member.system_role === "lead" ? leadPassword : memberPassword!;

    let userId = emailToId.get(email);
    if (!userId) {
      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email,
        password: pwd,
        email_confirm: true,
      });
      if (createError || !created.user) {
        console.error(`Lỗi tạo ${member.username}:`, createError?.message);
        continue;
      }
      userId = created.user.id;
      console.log(`+ Tạo tài khoản: @${member.username}`);
    } else {
      console.log(`= Đã có tài khoản: @${member.username}`);
    }

    await admin.from("profiles").upsert({
      id: userId,
      username: member.username,
      display_name: member.display_name,
      nickname: member.nickname,
      instrument_role: member.instrument_role,
      system_role: member.system_role,
      is_active: true,
    });

    for (const slug of member.teamSlugs) {
      const teamId = slugToTeamId.get(slug);
      if (!teamId) continue;
      await admin.from("team_members").upsert({
        team_id: teamId,
        user_id: userId,
        team_role: member.system_role === "lead" ? "head" : "member",
      });
    }
  }

  console.log("Hoàn tất đồng bộ 12 tài khoản mẫu tạm thời!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
