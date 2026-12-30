"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock, LogIn } from "lucide-react";
import { signInAction } from "@/app/actions/auth";
import { BAND_META } from "@/config/band-data";

export function LoginForm() {
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next") ?? "/portal";
  const reason = searchParams.get("reason");
  const nextPath =
    rawNext.startsWith("/portal") && !rawNext.startsWith("//") && rawNext !== "/portal/login"
      ? rawNext
      : "/portal";

  const [state, formAction, isPending] = useActionState(signInAction, null);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="indie-paper-bg flex min-h-dvh items-center justify-center px-4 py-12 text-zinc-900">
      <div className="indie-card w-full max-w-md overflow-hidden rounded-3xl bg-white">
        {/* Thanh tiêu đề Poster Indie đồng bộ Landing Page */}
        <div className="flex items-center justify-between gap-2.5 border-b-2 border-zinc-900 bg-[#facc15] px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border-2 border-zinc-900 bg-[#fbebca] shadow-[2px_2px_0px_#18181b]">
              <img
                src={BAND_META.logoPath}
                alt=""
                width={40}
                height={40}
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-base font-extrabold leading-tight text-zinc-900 sm:text-lg">
                Cổng Nội bộ Rắn Band
              </h1>
              <p className="truncate text-xs font-semibold text-zinc-800">
                Dành riêng cho thành viên trong nhóm
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border-2 border-zinc-900 bg-zinc-900 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#facc15]">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Nội bộ
          </span>
        </div>

        <div className="p-6 sm:p-7">
          <form action={formAction} className="space-y-4">
            <input type="hidden" name="next" value={nextPath} />

            <div>
              <label
                htmlFor="login-username"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-zinc-800"
              >
                Mã số thành viên (MSTV)
              </label>
              <input
                id="login-username"
                name="username"
                type="text"
                required
                autoComplete="username"
                autoCapitalize="characters"
                spellCheck={false}
                placeholder="VD: RB0001"
                className="w-full rounded-xl border-2 border-zinc-900 bg-[#fffdf7] px-3.5 py-3 text-base font-semibold uppercase text-zinc-900 placeholder:font-normal placeholder:normal-case placeholder:text-zinc-400 focus:border-[#ff5722] focus:bg-white focus:shadow-[2px_2px_0px_#18181b] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-zinc-800"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full rounded-xl border-2 border-zinc-900 bg-[#fffdf7] px-3.5 py-3 pr-11 text-base font-medium text-zinc-900 placeholder:text-zinc-400 focus:border-[#ff5722] focus:bg-white focus:shadow-[2px_2px_0px_#18181b] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-600 hover:bg-[#fef9c3] hover:text-zinc-900"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {state && !state.ok ? (
              <div
                role="alert"
                className="rounded-xl border-2 border-rose-700 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-800"
              >
                {state.message}
              </div>
            ) : reason === "expired" || reason === "session" ? (
              <div
                role="status"
                className="rounded-xl border-2 border-zinc-900 bg-[#fef08a] px-3.5 py-2.5 text-xs font-bold text-zinc-900"
              >
                Phiên đăng nhập đã hết hạn hoặc không còn hiệu lực. Vui lòng đăng nhập lại.
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isPending}
              className="indie-btn inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff5722] px-4 py-3 text-base font-extrabold text-white hover:bg-[#ea580c] disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{isPending ? "Đang đăng nhập..." : "Đăng nhập"}</span>
            </button>
          </form>

          <div className="mt-6 border-t-2 border-zinc-900/10 pt-4 text-center">
            <p className="text-xs leading-relaxed text-zinc-600">
              Đăng nhập lần đầu sẽ tự chuyển sang bước đặt mật khẩu riêng. Quên mật khẩu hãy nhắn
              Lead cấp lại.
            </p>
            <Link
              href="/"
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-[#fffdf7] px-3 py-1.5 text-xs font-extrabold text-zinc-900 shadow-[2px_2px_0px_#18181b] transition hover:bg-[#fef9c3]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Quay về Trang Công khai
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
