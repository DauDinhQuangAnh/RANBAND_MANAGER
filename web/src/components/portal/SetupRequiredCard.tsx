import Link from "next/link";
import { ArrowLeft, Database, ShieldCheck, Terminal } from "lucide-react";

export function SetupRequiredCard() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4 py-12 text-slate-900">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white">
            <Database className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">
              Cổng Nội bộ Rắn Band — Chờ kết nối Supabase
            </h1>
            <p className="text-xs text-slate-500">
              Hoàn tất 3 bước cấu hình bên dưới để kích hoạt đăng nhập 12 thành viên & phân quyền Ban
            </p>
          </div>
        </div>

        <ol className="mt-6 space-y-3 text-sm text-slate-700">
          <li className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="font-semibold text-slate-900">
              1. Tạo project Supabase Free & chạy SQL Migration
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Chạy file <code className="rounded bg-white px-1.5 py-0.5">web/supabase/migrations/001_init_schema_and_rls.sql</code>{" "}
              (và <code className="rounded bg-white px-1.5 py-0.5">web/supabase/seed.sql</code> để có sẵn Ban mẫu + Project Giới thiệu Band).
            </p>
          </li>
          <li className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="font-semibold text-slate-900">
              2. Điền biến môi trường vào <code className="rounded bg-white px-1.5 py-0.5">web/.env.local</code>
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Sao chép từ <code className="rounded bg-white px-1.5 py-0.5">web/.env.example</code> và điền{" "}
              <code className="rounded bg-white px-1 py-0.5">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
              <code className="rounded bg-white px-1 py-0.5">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>,{" "}
              <code className="rounded bg-white px-1 py-0.5">SUPABASE_SERVICE_ROLE_KEY</code>.
            </p>
          </li>
          <li className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="font-semibold text-slate-900">
              3. Khởi tạo tài khoản Lead <code className="rounded bg-white px-1.5 py-0.5">quanganh</code>
            </p>
            <div className="mt-1.5 flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100">
              <Terminal className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>$env:LEAD_INIT_PASSWORD=&quot;MatKhauManh!&quot;; npm run seed:members</span>
            </div>
          </li>
        </ol>

        <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>
            Mọi mật khẩu được băm trên Supabase Auth, tuyệt đối không lưu trong repo GitHub Public.
          </span>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Quay về Trang Công khai (/)
          </Link>
        </div>
      </div>
    </div>
  );
}
