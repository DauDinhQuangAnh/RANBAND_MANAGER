"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Lock, LogIn } from "lucide-react";
import { signInAction } from "@/app/actions/portal";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next") ?? "/portal";
  const nextPath =
    rawNext.startsWith("/portal") && !rawNext.startsWith("//") && rawNext !== "/portal/login"
      ? rawNext
      : "/portal";

  const [redirectingSession, setRedirectingSession] = useState(false);
  const [state, formAction, isPending] = useActionState(signInAction, null);

  useEffect(() => {
    // Nếu trình duyệt đã có cookie phiên Supabase, tự động chuyển thẳng vào Cổng nội bộ.
    const hasSessionCookie = document.cookie
      .split(";")
      .some((part) => {
        const name = part.trim().split("=")[0] ?? "";
        return name.startsWith("sb-") && name.includes("-auth-token");
      });

    if (hasSessionCookie) {
      setRedirectingSession(true);
      router.replace(nextPath);
    }
  }, [nextPath, router]);

  if (redirectingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4 text-slate-900">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
          <p className="text-xs font-semibold text-slate-600">
            Đang vào Cổng nội bộ Rắn Band...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4 py-12 text-slate-900">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold text-slate-900">
              Cổng Nội bộ Rắn Band
            </h1>
            <p className="text-xs text-slate-500">Dành riêng cho thành viên trong nhóm</p>
          </div>
        </div>

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="next" value={nextPath} />

          <div>
            <label htmlFor="login-username" className="mb-1 block text-xs font-semibold text-slate-700">
              Tên đăng nhập (do Lead cấp)
            </label>
            <input
              id="login-username"
              name="username"
              type="text"
              required
              autoComplete="username"
              placeholder="VD: quanganh"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1 block text-xs font-semibold text-slate-700">
              Mật khẩu
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          {state && !state.ok ? (
            <div role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {state.message}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>{isPending ? "Đang đăng nhập..." : "Đăng nhập"}</span>
          </button>
        </form>

        <div className="mt-5 border-t border-slate-100 pt-4 text-center">
          <p className="text-[11px] text-slate-500">
            Cổng không mở đăng ký công khai. Quên mật khẩu hãy nhắn Lead cấp lại.
          </p>
          <Link
            href="/"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Quay về Trang Công khai
          </Link>
        </div>
      </div>
    </div>
  );
}
