import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Áp dụng cho các route /portal (cần quản lý & làm mới phiên đăng nhập).
     * Bỏ qua file tĩnh, hình ảnh và trang công khai thuần để giữ tốc độ tối đa cho `/`.
     */
    "/portal/:path*",
  ],
};
