"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  FolderKanban,
  LogOut,
  Shield,
  Users,
} from "lucide-react";
import { signOutAction } from "@/app/actions/portal";
import type { ProfileRow, TeamRow } from "@/types/database";

interface PortalShellProps {
  profile: ProfileRow;
  userTeamIds: string[];
  teams: TeamRow[];
  children: React.ReactNode;
}

export function PortalShell({
  profile,
  userTeamIds,
  teams,
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const teamIdSet = new Set(userTeamIds);
  const isLead = profile.system_role === "lead";

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col lg:flex-row">
        {/* Sidebar (Desktop) + Top Compact Header (Mobile) */}
        <aside className="border-b border-slate-200 bg-white lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
          <div className="flex h-full flex-col justify-between p-4">
            <div className="space-y-6">
              {/* Brand */}
              <div className="flex items-center justify-between gap-2">
                <Link href="/portal" className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-xs font-extrabold text-white">
                    RB
                  </div>
                  <div className="leading-tight">
                    <p className="font-display text-sm font-bold text-slate-900">
                      Rắn Band Portal
                    </p>
                    <p className="text-[11px] text-slate-500">Nội bộ ver4 • 12 thành viên</p>
                  </div>
                </Link>
                <Link
                  href="/"
                  title="Xem Trang Công khai"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                >
                  <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                  <span>Web</span>
                </Link>
              </div>

              {/* Navigation */}
              <nav aria-label="Điều hướng Cổng nội bộ" className="space-y-5">
                <div className="space-y-1">
                  <Link
                    href="/portal"
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                      pathname === "/portal"
                        ? "bg-slate-900 text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <CalendarClock className="h-4 w-4" aria-hidden="true" />
                    <span>Tổng quan & Deadline</span>
                  </Link>

                  {isLead ? (
                    <Link
                      href="/portal/admin"
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                        pathname.startsWith("/portal/admin")
                          ? "bg-slate-900 text-white"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <Shield className="h-4 w-4" aria-hidden="true" />
                      <span>Quản trị Lead</span>
                    </Link>
                  ) : null}
                </div>

                <div>
                  <p className="mb-1.5 flex items-center gap-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    Các Ban ({teams.length})
                  </p>
                  <div className="space-y-1">
                    {teams.length === 0 ? (
                      <p className="px-3 text-xs text-slate-400">Chưa có Ban nào</p>
                    ) : (
                      teams.map((team) => {
                        const active = pathname === `/portal/teams/${team.slug}`;
                        const isMine = teamIdSet.has(team.id);
                        return (
                          <Link
                            key={team.id}
                            href={`/portal/teams/${team.slug}`}
                            className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                              active
                                ? "bg-slate-100 text-slate-900 ring-1 ring-slate-300"
                                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                style={{ backgroundColor: team.badge_color }}
                              />
                              <span className="truncate">{team.name}</span>
                            </span>
                            {isMine ? (
                              <span className="shrink-0 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                                Ban bạn
                              </span>
                            ) : null}
                          </Link>
                        );
                      })
                    )}
                  </div>
                </div>
              </nav>
            </div>

            {/* Current User Card */}
            <div className="mt-6 border-t border-slate-200 pt-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {profile.display_name}
                    </p>
                    {isLead ? (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                        Lead
                      </span>
                    ) : null}
                  </div>
                  <p className="truncate text-xs text-slate-500">@{profile.username}</p>
                </div>

                <form action={signOutAction}>
                  <button
                    type="submit"
                    title="Đăng xuất"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="lg:hidden">Thoát</span>
                  </button>
                </form>
              </div>
              <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-400">
                <FolderKanban className="h-3 w-3" aria-hidden="true" />
                <span>Xem & comment mọi Ban • Sửa trong Ban mình</span>
              </p>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
