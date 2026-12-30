"use server";

import { revalidatePath } from "next/cache";
import { getPortalViewer } from "@/lib/portal/auth";
import { createClient } from "@/lib/supabase/server";
import { encodeShowcase, parseShowcase } from "@/lib/member-showcase";
import type { ActionState } from "./shared";

export async function publishShowcase(input: unknown, stamp: string): Promise<ActionState> {
  const viewer = await getPortalViewer();
  if (!viewer || viewer.profile.must_change_password)
    return { ok: false, message: "Bạn cần đăng nhập và hoàn tất đổi mật khẩu." };
  if (typeof stamp !== "string" || !Number.isFinite(Date.parse(stamp)))
    return { ok: false, message: "Hãy tải lại hồ sơ trước khi đăng." };
  let content;
  try {
    content = input === null ? null : encodeShowcase(parseShowcase(input));
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Hồ sơ không hợp lệ." };
  }
  const db = await createClient();
  const { data, error } = await db
    .from("member_showcases")
    .update({ content })
    .eq("owner_id", viewer.profile.id)
    .eq("updated_at", stamp)
    .select("updated_at")
    .maybeSingle();
  if (error) return { ok: false, message: "Chưa thể lưu hồ sơ. Vui lòng thử lại." };
  if (!data)
    return {
      ok: false,
      message: "Hồ sơ đã thay đổi hoặc không còn liên kết. Hãy tải lại trước khi sửa tiếp.",
    };
  revalidatePath("/portal/settings/profile");
  return {
    ok: true,
    stamp: data.updated_at,
    message: content
      ? "Đã công khai hồ sơ trên trang Rắn Band."
      : "Đã gỡ nội dung cá nhân. Trang công khai dùng lại hồ sơ gốc.",
  };
}
