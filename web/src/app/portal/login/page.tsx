import { Suspense } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "@/components/portal/LoginForm";
import { SetupRequiredCard } from "@/components/portal/SetupRequiredCard";

/**
 * Trang đăng nhập được prerender tĩnh (Static CDN) để bấm nút "Nội bộ" từ trang chủ
 * phản hồi tức thì (<30ms) không bị cold start hay vòng redirect 307.
 * Nếu thành viên đã đăng nhập sẵn, LoginForm sẽ tự chuyển thẳng vào /portal.
 */
export default function PortalLoginPage() {
  if (!isSupabaseConfigured()) {
    return <SetupRequiredCard />;
  }

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
