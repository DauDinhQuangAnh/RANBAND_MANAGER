import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Bảo vệ & làm mới phiên cho toàn bộ khu vực nội bộ (/portal, /portal/teams/*, /portal/projects/*, /portal/admin).
     * Bỏ qua /portal/login để trang đăng nhập được phát trực tiếp dạng tĩnh (Static CDN) không tốn cold start.
     */
    "/portal",
    "/portal/((?!login).*)",
  ],
};
