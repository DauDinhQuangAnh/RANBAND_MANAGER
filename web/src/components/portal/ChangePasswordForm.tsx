"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, KeyRound, LogOut, ShieldCheck } from "lucide-react";
import { changeOwnPasswordAction, signOutAction } from "@/app/actions/portal";

interface ChangePasswordFormProps {
  memberCode: string;
  displayName: string;
  mustChangePassword: boolean;
}

export function ChangePasswordForm({
  memberCode,
  displayName,
  mustChangePassword,
}: ChangePasswordFormProps) {
  const [state, formAction, isPending] = useActionState(changeOwnPasswordAction, null);
  const [showPasswords, setShowPasswords] = useState(false);

  return (
    <div className="indie-paper-bg flex min-h-dvh items-center justify-center px-4 py-12 text-zinc-900">
      <div className="indie-card w-full max-w-md overflow-hidden rounded-3xl bg-white">
        <div className="flex items-center gap-3 border-b-2 border-zinc-900 bg-[#facc15] px-6 py-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 bg-[#ff5722] text-white shadow-[2px_2px_0px_#18181b]">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-lg font-extrabold leading-tight text-zinc-900">
              {mustChangePassword ? "Đặt mật khẩu riêng của bạn" : "Đổi mật khẩu tài khoản"}
            </h1>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs font-bold text-zinc-800">
              <span className="rounded-md border border-zinc-900 bg-zinc-900 px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-[#facc15]">
                {memberCode}
              </span>
              <span className="truncate">{displayName}</span>
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-7">
          {mustChangePassword ? (
            <div className="mb-5 rounded-xl border-2 border-zinc-900 bg-[#fef9c3] px-3.5 py-3 text-xs leading-relaxed font-medium text-zinc-900 shadow-[2px_2px_0px_#18181b]">
              Đây là lần đăng nhập đầu tiên (hoặc mật khẩu vừa được Lead cấp lại). Bạn cần tự đặt
              mật khẩu mới tối thiểu <strong>8 ký tự</strong> trước khi vào xem công việc của nhóm.
            </div>
          ) : null}

          <form action={formAction} className="space-y-4">
            {!mustChangePassword ? (
              <div>
                <label
                  htmlFor="cp-current"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-zinc-800"
                >
                  Mật khẩu hiện tại
                </label>
                <input
                  id="cp-current"
                  name="current_password"
                  type={showPasswords ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Nhập mật khẩu đang dùng"
                  className="w-full rounded-xl border-2 border-zinc-900 bg-[#fffdf7] px-3.5 py-3 text-base font-medium text-zinc-900 placeholder:text-zinc-400 focus:border-[#ff5722] focus:bg-white focus:shadow-[2px_2px_0px_#18181b] focus:outline-none"
                />
              </div>
            ) : null}

            <div>
              <label
                htmlFor="cp-new"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-zinc-800"
              >
                Mật khẩu mới (ít nhất 8 ký tự)
              </label>
              <input
                id="cp-new"
                name="new_password"
                type={showPasswords ? "text" : "password"}
                required
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                placeholder="Tối thiểu 8 ký tự, dễ nhớ với riêng bạn"
                className="w-full rounded-xl border-2 border-zinc-900 bg-[#fffdf7] px-3.5 py-3 text-base font-medium text-zinc-900 placeholder:text-zinc-400 focus:border-[#ff5722] focus:bg-white focus:shadow-[2px_2px_0px_#18181b] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cp-confirm"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-zinc-800"
              >
                Nhập lại mật khẩu mới
              </label>
              <input
                id="cp-confirm"
                name="confirm_password"
                type={showPasswords ? "text" : "password"}
                required
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                placeholder="Nhập lại giống dòng trên"
                className="w-full rounded-xl border-2 border-zinc-900 bg-[#fffdf7] px-3.5 py-3 text-base font-medium text-zinc-900 placeholder:text-zinc-400 focus:border-[#ff5722] focus:bg-white focus:shadow-[2px_2px_0px_#18181b] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowPasswords((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-700 hover:text-[#ff5722]"
            >
              {showPasswords ? (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{showPasswords ? "Ẩn mật khẩu" : "Hiện mật khẩu để kiểm tra"}</span>
            </button>

            {state && !state.ok ? (
              <div
                role="alert"
                className="rounded-xl border-2 border-rose-700 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-800"
              >
                {state.message}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isPending}
              className="indie-btn inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff5722] px-4 py-3 text-base font-extrabold text-white hover:bg-[#ea580c] disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>
                {isPending
                  ? "Đang lưu mật khẩu..."
                  : mustChangePassword
                    ? "Lưu mật khẩu & Vào Cổng nội bộ"
                    : "Xác nhận đổi mật khẩu"}
              </span>
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t-2 border-zinc-900/10 pt-4">
            {mustChangePassword ? (
              <span className="text-xs font-medium text-zinc-600">
                Không đúng tài khoản của bạn?
              </span>
            ) : (
              <Link
                href="/portal"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-zinc-800 hover:text-[#ff5722]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Quay lại Cổng nội bộ
              </Link>
            )}

            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-zinc-700 hover:text-rose-700"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Đăng xuất
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
