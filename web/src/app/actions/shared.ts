import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { canEditTeam, getPortalViewer } from "@/lib/portal/auth";

export interface ActionState {
  ok: boolean;
  message: string;
  path?: string;
  stamp?: string;
}

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;
export const MEMBER_CODE_PATTERN = /^RB[0-9]{4}$/;

export const fail = (message: string): ActionState => ({ ok: false, message });
export function saved(message = "Đã lưu.", path?: string): ActionState {
  revalidatePath("/portal", "layout");
  return { ok: true, message, path };
}
export function field(data: FormData, key: string) {
  return String(data.get(key) ?? "").trim();
}
export function writeError(e: { message: string; code?: string } | null) {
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

export async function getProjectContext(data: FormData | string, edit = true) {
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
