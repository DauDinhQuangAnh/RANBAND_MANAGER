"use client";
import { createContext, useContext } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  ListChecks,
  BookOpen,
  Bell,
  Settings2,
  LogOut,
  ArrowUpRight,
  Ellipsis,
  FolderKanban,
  ChevronRight,
  KeyRound,
} from "lucide-react";
import { signOutAction } from "@/app/actions/portal";
import type { ProfileRow, TeamRow } from "@/types/database";
import { Dialog, TaskFeedback } from "./Controls";

const mobileTabs = [
  ["", "Tổng quan", LayoutDashboard],
  ["mine", "Của tôi", ListChecks],
  ["projects", "Dự án", FolderKanban],
  ["calendar", "Lịch", CalendarDays],
] as const;
const extra = [
  ["docs", "Tài liệu", BookOpen],
  ["activity", "Thông báo", Bell],
] as const;
const WorkflowContext = createContext(false);
export const useWorkflows = () => useContext(WorkflowContext);
const href = (id: string) => (id ? "/portal?view=" + id : "/portal");

export function PortalShell({
  workflows,
  profile,
  userTeamIds,
  teams,
  children,
}: {
  workflows: boolean;
  profile: ProfileRow;
  userTeamIds: string[];
  teams: TeamRow[];
  children: React.ReactNode;
}) {
  const utilities = extra.filter(([id]) => workflows || id !== "activity");
  const tabs = [...mobileTabs, ...utilities];
  const pathname = usePathname();
  const selected = useSearchParams().get("view");
  const view = pathname.startsWith("/portal/projects/")
    ? "projects"
    : pathname !== "/portal"
      ? "extra"
      : selected === "overview"
        ? ""
        : selected || "";
  const current = (id: string) => (id === view ? "page" : undefined);
  const account = (
    <div className="rb-account">
      <div className="min-w-0">
        <p className="font-semibold">{profile.display_name}</p>
        <small>
          <span className="font-mono font-bold text-teal-800">{profile.member_code}</span> ·{" "}
          {profile.system_role === "lead" ? "Lead" : "Thành viên"}
        </small>
      </div>
      <div className="flex items-center gap-1.5">
        <Link
          href="/portal/change-password"
          className="rb-light"
          aria-label="Đổi mật khẩu"
          title="Đổi mật khẩu"
        >
          <KeyRound size={16} />
        </Link>
        <form action={signOutAction}>
          <button className="rb-light" aria-label="Đăng xuất" title="Đăng xuất">
            <LogOut size={17} />
          </button>
        </form>
      </div>
    </div>
  );
  const teamLinks = teams.map((t) => (
    <Link
      key={t.id}
      aria-current={pathname === "/portal/teams/" + t.slug ? "page" : undefined}
      href={"/portal/teams/" + t.slug}
    >
      <i className="size-2 shrink-0 rounded-full" style={{ backgroundColor: t.badge_color }} />
      {t.name}
      {userTeamIds.includes(t.id) && <span className="ml-auto text-xs text-teal-700">Ban tôi</span>}
    </Link>
  ));
  const admin = profile.system_role === "lead" && (
    <Link href="/portal/admin" aria-current={pathname === "/portal/admin" ? "page" : undefined}>
      <Settings2 size={18} />
      Quản trị
    </Link>
  );
  return (
    <div className="rb-shell">
      <aside>
        <div className="flex items-center justify-between gap-2">
          <Link href="/portal" className="flex items-center gap-2.5 font-bold tracking-tight">
            <span className="rounded-xl bg-teal-800 p-2 text-sm text-white">RB</span> Rắn Band
          </Link>
          <Link className="rb-light" href="/">
            Web <ArrowUpRight size={14} />
          </Link>
        </div>
        <nav aria-label="Không gian làm việc">
          {tabs.map(([id, label, Icon]) => (
            <Link key={id} aria-current={current(id)} href={href(id)}>
              <Icon size={17} />
              {id === "mine" ? "Việc của tôi" : id === "calendar" ? "Lịch hoạt động" : label}
            </Link>
          ))}
          {admin}
        </nav>
        <nav aria-label="Các Ban">
          <p className="rb-kicker">Các Ban</p>
          {teamLinks}
        </nav>
        {account}
      </aside>
      <main>
        <WorkflowContext.Provider value={workflows}>
          <TaskFeedback>{children}</TaskFeedback>
        </WorkflowContext.Provider>
      </main>
      <div className="rb-mobile-bar" role="navigation" aria-label="Điều hướng nhanh">
        {mobileTabs.map(([id, label, Icon]) => (
          <Link key={id} href={href(id)} aria-current={current(id)}>
            <Icon size={21} strokeWidth={1.9} />
            {label}
          </Link>
        ))}
        <Dialog
          title="Rắn Band"
          label={
            <>
              <Ellipsis size={21} />
              Thêm
            </>
          }
          highlight={!mobileTabs.some(([id]) => id === view)}
        >
          {(close) => (
            <div
              className="rb-more-menu"
              onClick={(e) => {
                if ((e.target as Element).closest("a")) close();
              }}
            >
              {account}
              <nav aria-label="Tiện ích">
                {utilities.map(([id, label, Icon]) => (
                  <Link key={id} aria-current={current(id)} href={href(id)}>
                    <Icon size={18} />
                    {label}
                    <ChevronRight size={16} className="ml-auto" />
                  </Link>
                ))}
                {admin}
              </nav>
              <nav aria-label="Các Ban">{teamLinks}</nav>
              <Link href="/" className="rb-link inline-flex items-center gap-2">
                Trang công khai <ArrowUpRight size={16} />
              </Link>
            </div>
          )}
        </Dialog>
      </div>
    </div>
  );
}
