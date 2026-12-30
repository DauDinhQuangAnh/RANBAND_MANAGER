"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getPortalViewer } from "@/lib/portal/auth";
import { type ActionState, fail, writeError } from "./shared";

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
