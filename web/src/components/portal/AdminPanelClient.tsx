"use client";

import { useActionState, useEffect, useRef } from "react";
import { Check, Inbox, KeyRound, Plus, Shield, UserPlus, Users } from "lucide-react";
import {
  createMemberAccountAction,
  createTeamAction,
  markSuggestionReviewedAction,
  resetMemberPasswordAction,
  toggleMemberActiveAction,
  updateMemberTeamsAction,
} from "@/app/actions/portal";
import { formatDateTimeVN } from "@/lib/portal/format";
import type {
  ProfileRow,
  PublicSuggestionRow,
  TeamMemberRow,
  TeamRow,
} from "@/types/database";

interface AdminPanelClientProps {
  teams: TeamRow[];
  profiles: ProfileRow[];
  memberships: TeamMemberRow[];
  suggestions: PublicSuggestionRow[];
  currentLeadId: string;
}

export function AdminPanelClient({
  teams,
  profiles,
  memberships,
  suggestions,
  currentLeadId,
}: AdminPanelClientProps) {
  const [teamState, teamAction, isCreatingTeam] = useActionState(createTeamAction, null);
  const [memberState, memberAction, isCreatingMember] = useActionState(
    createMemberAccountAction,
    null
  );
  const [resetState, resetAction, isResetting] = useActionState(resetMemberPasswordAction, null);

  const teamFormRef = useRef<HTMLFormElement>(null);
  const memberFormRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (teamState?.ok) teamFormRef.current?.reset();
  }, [teamState]);

  useEffect(() => {
    if (memberState?.ok) memberFormRef.current?.reset();
  }, [memberState]);

  const userTeamMap = new Map<string, Set<string>>();
  for (const m of memberships) {
    const set = userTeamMap.get(m.user_id) ?? new Set<string>();
    set.add(m.team_id);
    userTeamMap.set(m.user_id, set);
  }

  return (
    <div className="space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
          <Shield className="h-3.5 w-3.5" aria-hidden="true" />
          Khu vực Quản trị Lead Quang Anh
        </div>
        <h1 className="mt-2 font-display text-2xl font-bold text-slate-900">
          Quản lý Ban, 12 Tài khoản & Hộp thư Khán giả
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Cấp tài khoản cố định cho 12 thành viên (không mở đăng ký công khai), phân quyền từng Ban
          và xem kèo khán giả gửi từ trang chủ.
        </p>
      </div>

      {/* Row 1: Tạo Ban mới + Cấp tài khoản mới */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Tạo Ban */}
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Users className="h-4 w-4 text-slate-500" aria-hidden="true" />
            Thêm Ban mới
          </h2>
          <form ref={teamFormRef} action={teamAction} className="mt-4 space-y-3">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label htmlFor="team-name" className="mb-1 block text-xs font-semibold text-slate-700">
                  Tên Ban *
                </label>
                <input
                  id="team-name"
                  name="name"
                  type="text"
                  required
                  placeholder="VD: Ban Truyền thông"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="team-slug" className="mb-1 block text-xs font-semibold text-slate-700">
                  Slug URL *
                </label>
                <input
                  id="team-slug"
                  name="slug"
                  type="text"
                  required
                  placeholder="VD: truyen-thong"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
              <div className="sm:col-span-3">
                <label htmlFor="team-desc" className="mb-1 block text-xs font-semibold text-slate-700">
                  Nhiệm vụ chính
                </label>
                <input
                  id="team-desc"
                  name="description"
                  type="text"
                  placeholder="Mô tả ngắn trách nhiệm của Ban..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="team-color" className="mb-1 block text-xs font-semibold text-slate-700">
                  Màu nhãn
                </label>
                <input
                  id="team-color"
                  name="badge_color"
                  type="color"
                  defaultValue="#2563EB"
                  className="h-9 w-full cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
                />
              </div>
            </div>

            {teamState ? (
              <p className={`text-xs font-medium ${teamState.ok ? "text-emerald-700" : "text-rose-600"}`}>
                {teamState.message}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isCreatingTeam}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isCreatingTeam ? "Đang tạo..." : "Tạo Ban"}</span>
            </button>
          </form>
        </section>

        {/* Cấp tài khoản thành viên */}
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <UserPlus className="h-4 w-4 text-slate-500" aria-hidden="true" />
            Cấp tài khoản mới ({profiles.length}/12 thành viên)
          </h2>
          <form ref={memberFormRef} action={memberAction} className="mt-4 space-y-3">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label htmlFor="m-username" className="mb-1 block text-xs font-semibold text-slate-700">
                  Username *
                </label>
                <input
                  id="m-username"
                  name="username"
                  type="text"
                  required
                  placeholder="VD: minh_guitar"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="m-password" className="mb-1 block text-xs font-semibold text-slate-700">
                  Mật khẩu cấp sẵn (tối thiểu 8 ký tự) *
                </label>
                <input
                  id="m-password"
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label htmlFor="m-name" className="mb-1 block text-xs font-semibold text-slate-700">
                  Tên hiển thị *
                </label>
                <input
                  id="m-name"
                  name="display_name"
                  type="text"
                  required
                  placeholder="VD: Minh Anh"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="m-role" className="mb-1 block text-xs font-semibold text-slate-700">
                  Nhạc cụ / Vai trò
                </label>
                <input
                  id="m-role"
                  name="instrument_role"
                  type="text"
                  placeholder="VD: Guitar / Vocal"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            {teams.length > 0 ? (
              <fieldset className="space-y-1.5">
                <legend className="text-xs font-semibold text-slate-700">Gán vào Ban (chọn 1 hoặc nhiều)</legend>
                <div className="flex flex-wrap gap-2">
                  {teams.map((t) => (
                    <label
                      key={t.id}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      <input type="checkbox" name="team_ids" value={t.id} className="accent-slate-900" />
                      <span>{t.name}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : null}

            {memberState ? (
              <p className={`text-xs font-medium ${memberState.ok ? "text-emerald-700" : "text-rose-600"}`}>
                {memberState.message}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isCreatingMember}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isCreatingMember ? "Đang cấp..." : "Cấp tài khoản"}</span>
            </button>
          </form>
        </section>
      </div>

      {/* Row 2: Danh sách Thành viên & Phân quyền Ban */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-bold text-slate-900">
          Danh sách Tài khoản & Phân quyền theo Ban ({profiles.length})
        </h2>
        {resetState ? (
          <p className={`mt-2 text-xs font-medium ${resetState.ok ? "text-emerald-700" : "text-rose-600"}`}>
            {resetState.message}
          </p>
        ) : null}

        <div className="mt-4 divide-y divide-slate-100">
          {profiles.map((p) => {
            const memberTeams = userTeamMap.get(p.id) ?? new Set<string>();
            const isSelf = p.id === currentLeadId;
            return (
              <div
                key={p.id}
                className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-900">{p.display_name}</p>
                    <span className="text-xs text-slate-500">@{p.username}</span>
                    {p.system_role === "lead" ? (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                        Lead
                      </span>
                    ) : null}
                    {!p.is_active ? (
                      <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                        Đang khóa
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-slate-500">
                    {p.instrument_role || "Chưa ghi nhạc cụ/vai trò"}
                  </p>
                </div>

                {/* Form phân Ban */}
                <form
                  action={updateMemberTeamsAction}
                  className="flex flex-wrap items-center gap-2"
                >
                  <input type="hidden" name="user_id" value={p.id} />
                  {teams.map((t) => (
                    <label
                      key={t.id}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700"
                    >
                      <input
                        type="checkbox"
                        name="team_ids"
                        value={t.id}
                        defaultChecked={memberTeams.has(t.id)}
                        className="accent-slate-900"
                      />
                      <span>{t.name}</span>
                    </label>
                  ))}
                  <button
                    type="submit"
                    className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    Lưu Ban
                  </button>
                </form>

                {/* Reset password + Khóa tài khoản */}
                <div className="flex flex-wrap items-center gap-2">
                  <form action={resetAction} className="flex items-center gap-1.5">
                    <input type="hidden" name="user_id" value={p.id} />
                    <input
                      name="new_password"
                      type="password"
                      minLength={8}
                      required
                      placeholder="Mật khẩu mới"
                      className="w-32 rounded-md border border-slate-300 px-2 py-1 text-xs focus:border-slate-900 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isResetting}
                      title="Đặt lại mật khẩu"
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <KeyRound className="h-3 w-3" aria-hidden="true" />
                      <span>Đổi MK</span>
                    </button>
                  </form>

                  {!isSelf ? (
                    <form action={toggleMemberActiveAction}>
                      <input type="hidden" name="user_id" value={p.id} />
                      <input type="hidden" name="next_active" value={String(!p.is_active)} />
                      <button
                        type="submit"
                        className="rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                      >
                        {p.is_active ? "Tạm khóa" : "Mở khóa"}
                      </button>
                    </form>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Row 3: Hộp thư đề xuất từ trang công khai (/) */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Inbox className="h-4 w-4 text-slate-500" aria-hidden="true" />
          Hộp thư Kèo từ Khán giả ({suggestions.length})
        </h2>
        {suggestions.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">
            Chưa có đề xuất nào từ trang chủ. Khi khán giả gửi quán Đồng Nai hay yêu cầu bài hát,
            nội dung sẽ hiện tại đây.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {suggestions.map((s) => (
              <li key={s.id} className="flex items-start justify-between gap-3 py-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-slate-900">{s.sender_name}</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
                      {s.category === "review_place"
                        ? "Review Đồng Nai"
                        : s.category === "song_request"
                        ? "Yêu cầu bài hát"
                        : "Khác"}
                    </span>
                    {s.location_hint ? (
                      <span className="text-slate-500">• {s.location_hint}</span>
                    ) : null}
                    <span className="text-slate-400">• {formatDateTimeVN(s.created_at)}</span>
                  </div>
                  <p className="text-sm text-slate-700">{s.content}</p>
                </div>

                <form action={markSuggestionReviewedAction}>
                  <input type="hidden" name="suggestion_id" value={s.id} />
                  <input type="hidden" name="next_reviewed" value={String(!s.is_reviewed)} />
                  <button
                    type="submit"
                    className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium ${
                      s.is_reviewed
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{s.is_reviewed ? "Đã xem" : "Đánh dấu đã xem"}</span>
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
