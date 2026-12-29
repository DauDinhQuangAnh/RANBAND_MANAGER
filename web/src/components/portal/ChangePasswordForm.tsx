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
    <div className="flex min-h-dvh items-center justify-center bg-[#f8fafc] px-4 py-12 text-slate-900">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-800 text-white">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-lg font-bold text-slate-900">
              {mustChangePassword ? "Đặt mật khẩu riêng của bạn" : "Đổi mật khẩu tài khoản"}
            </h1>
            <p className="truncate text-xs text-slate-600">
              <span className="font-mono font-bold text-teal-800">{memberCode}</span> · {displayName}
            </p>
          </div>
        </div>

        {mustChangePassword ? (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-900">
            Đây là lần đăng nhập đầu tiên (hoặc mật khẩu vừa được Lead cấp lại). Bạn cần tự đặt mật
            khẩu mới tối thiểu <strong>8 ký tự</strong> trước khi vào xem công việc của nhóm.
          </div>
        ) : null}

        <form action={formAction} className="space-y-4">
          {!mustChangePassword ? (
            <div>
              <label
                htmlFor="cp-current"
                className="mb-1 block text-xs font-semibold text-slate-700"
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
                className="w-full rounded-lg border border-slate-300 px-3 py-3 text-base focus:border-teal-700 focus:outline-none"
              />
            </div>
          ) : null}

          <div>
            <label htmlFor="cp-new" className="mb-1 block text-xs font-semibold text-slate-700">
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
              className="w-full rounded-lg border border-slate-300 px-3 py-3 text-base focus:border-teal-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="cp-confirm"
              className="mb-1 block text-xs font-semibold text-slate-700"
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
              className="w-full rounded-lg border border-slate-300 px-3 py-3 text-base focus:border-teal-700 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowPasswords((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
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
              className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
            >
              {state.message}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-800 px-4 py-3 text-base font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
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

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          {mustChangePassword ? (
            <span className="text-xs text-slate-500">Không đúng tài khoản của bạn?</span>
          ) : (
            <Link
              href="/portal"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Quay lại Cổng nội bộ
            </Link>
          )}

          <form action={signOutAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-rose-700"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Đăng xuất
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
