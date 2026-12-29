import Link from "next/link";
import { ArrowLeft, Database, ShieldCheck, Terminal } from "lucide-react";

export function SetupRequiredCard() {
  return (
    <div className="indie-paper-bg flex min-h-screen items-center justify-center px-4 py-12 text-zinc-900">
      <div className="indie-card w-full max-w-xl overflow-hidden rounded-3xl bg-white">
        <div className="flex items-center gap-3 border-b-2 border-zinc-900 bg-[#facc15] px-6 py-4 sm:px-7">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 bg-[#ff5722] text-white shadow-[2px_2px_0px_#18181b]">
            <Database className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-zinc-900">
              Cổng Nội bộ Rắn Band — Chờ kết nối Supabase
            </h1>
            <p className="text-xs font-semibold text-zinc-800">
              Hoàn tất 3 bước cấu hình bên dưới để kích hoạt đăng nhập 13 thành viên & phân quyền
              Ban
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <ol className="space-y-3 text-sm text-zinc-800">
            <li className="rounded-xl border-2 border-zinc-900 bg-[#fffdf7] p-3.5">
              <p className="font-bold text-zinc-900">
                1. Tạo project Supabase Free & chạy SQL Migration
              </p>
              <p className="mt-1 text-xs text-zinc-600">
                Chạy các migration 001, 002 và 003 theo thứ tự trong{" "}
                <code className="rounded border border-zinc-900/30 bg-white px-1.5 py-0.5">
                  web/supabase/migrations
                </code>
                .
              </p>
            </li>
            <li className="rounded-xl border-2 border-zinc-900 bg-[#fffdf7] p-3.5">
              <p className="font-bold text-zinc-900">
                2. Điền biến môi trường vào{" "}
                <code className="rounded border border-zinc-900/30 bg-white px-1.5 py-0.5">
                  web/.env.local
                </code>
              </p>
              <p className="mt-1 text-xs text-zinc-600">
                Sao chép từ{" "}
                <code className="rounded border border-zinc-900/30 bg-white px-1.5 py-0.5">
                  web/.env.example
                </code>{" "}
                và điền{" "}
                <code className="rounded border border-zinc-900/30 bg-white px-1 py-0.5">
                  NEXT_PUBLIC_SUPABASE_URL
                </code>
                ,{" "}
                <code className="rounded border border-zinc-900/30 bg-white px-1 py-0.5">
                  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
                </code>
                ,{" "}
                <code className="rounded border border-zinc-900/30 bg-white px-1 py-0.5">
                  SUPABASE_SERVICE_ROLE_KEY
                </code>
                .
              </p>
            </li>
            <li className="rounded-xl border-2 border-zinc-900 bg-[#fffdf7] p-3.5">
              <p className="font-bold text-zinc-900">
                3. Khởi tạo tài khoản Lead{" "}
                <code className="rounded border border-zinc-900/30 bg-white px-1.5 py-0.5">
                  RB0001
                </code>
              </p>
              <div className="mt-1.5 flex items-center gap-2 rounded-lg border-2 border-zinc-900 bg-zinc-900 px-3 py-2 font-mono text-xs text-[#fef08a]">
                <Terminal className="h-3.5 w-3.5 shrink-0 text-[#ff5722]" aria-hidden="true" />
                <span>npm run seed:members (xem web/README.md)</span>
              </div>
            </li>
          </ol>

          <div className="mt-5 flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-emerald-100 px-3.5 py-2.5 text-xs font-semibold text-zinc-900">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>
              Mọi mật khẩu được băm trên Supabase Auth, tuyệt đối không lưu trong repo GitHub
              Public.
            </span>
          </div>

          <div className="mt-6 flex items-center justify-between">
            <Link
              href="/"
              className="indie-btn inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-zinc-900 hover:bg-[#fef9c3]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Quay về Trang Công khai (/)
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
