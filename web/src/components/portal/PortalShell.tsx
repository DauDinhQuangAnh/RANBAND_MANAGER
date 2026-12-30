"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  ListChecks,
  BookOpen,
  Bell,
  Settings2,
  UserRoundPen,
  LogOut,
  ArrowUpRight,
  Ellipsis,
  FolderKanban,
  ChevronRight,
  KeyRound,
  Search,
} from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { BAND_META } from "@/config/band-data";
import type { ProfileRow, TeamRow } from "@/types/database";
import { Dialog, TaskFeedback } from "./Controls";

import { CommandPalette, type CommandPaletteHandle } from "./CommandPalette";
import { PortalLink, NavFeedback, PortalPageTransition } from "./NavFeedback";
import { pushDashboardView } from "@/lib/portal/navigation";

const mobileTabs = [
  ["", "Tổng quan", LayoutDashboard],
  ["mine", "Của tôi", ListChecks],
  ["projects", "Dự án", FolderKanban],
  ["calendar", "Lịch", CalendarDays],
] as const;
const extra = [
  ["docs", "Tài liệu", BookOpen],
  ["activity", "Thông báo", Bell],
  ["profile", "Hồ sơ công khai", UserRoundPen],
] as const;
const WorkflowContext = createContext(false);
export const useWorkflows = () => useContext(WorkflowContext);

interface UnreadActivityState {
  unreadCount: number;
  clearUnread: () => void;
}
const UnreadActivityContext = createContext<UnreadActivityState>({
  unreadCount: 0,
  clearUnread: () => {},
});
export const useUnreadActivity = () => useContext(UnreadActivityContext);

const href = (id: string) =>
  id === "profile" ? "/portal/settings/profile" : id ? "/portal?view=" + id : "/portal";

export function PortalShell({
  workflows,
  profile,
  userTeamIds,
  teams,
  unreadActivityCount = 0,
  children,
}: {
  workflows: boolean;
  profile: ProfileRow;
  userTeamIds: string[];
  teams: TeamRow[];
  unreadActivityCount?: number;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const palette = useRef<CommandPaletteHandle>(null);
  const [unreadCount, setUnreadCount] = useState(unreadActivityCount);
  useEffect(() => {
    setUnreadCount(unreadActivityCount);
  }, [unreadActivityCount]);
  const clearUnread = useCallback(() => setUnreadCount(0), []);
  const unreadLabel = unreadCount > 99 ? "99+" : String(unreadCount);

  const mobileSearchButton = (close: () => void) => (
    <button
      type="button"
      className="rb-light rb-open-search"
      aria-haspopup="dialog"
      aria-keyshortcuts="Control+k Meta+k"
      onClick={() => {
        close();
        palette.current?.open();
      }}
    >
      <Search size={17} /> Tìm nhanh
    </button>
  );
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
  const current = (id: string) =>
    id === (pathname === "/portal/settings/profile" ? "profile" : view) ? "page" : undefined;
  const account = (
    <div className="rb-account">
      <div className="min-w-0">
        <p className="truncate font-display text-sm font-extrabold text-zinc-900">
          {profile.display_name}
        </p>
        <small className="mt-0.5 flex items-center gap-1.5">
          <span className="rounded-md border border-zinc-900 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-[#facc15]">
            {profile.member_code}
          </span>
          <span className="font-semibold text-zinc-700">
            {profile.system_role === "lead" ? "Lead" : "Thành viên"}
          </span>
        </small>
      </div>
      <div className="flex items-center gap-1.5">
        <PortalLink
          href="/portal/change-password"
          className="rb-light !p-2"
          aria-label="Đổi mật khẩu"
          title="Đổi mật khẩu"
        >
          <KeyRound size={15} />
        </PortalLink>
        <form action={signOutAction}>
          <button className="rb-light !p-2" aria-label="Đăng xuất" title="Đăng xuất">
            <LogOut size={15} />
          </button>
        </form>
      </div>
    </div>
  );
  const teamLinks = teams.map((t) => (
    <PortalLink
      key={t.id}
      aria-current={pathname === "/portal/teams/" + t.slug ? "page" : undefined}
      href={"/portal/teams/" + t.slug}
    >
      <i
        className="size-2.5 shrink-0 rounded-full border border-zinc-900"
        style={{ backgroundColor: t.badge_color }}
      />
      <span className="truncate">{t.name}</span>
      {userTeamIds.includes(t.id) && (
        <span className="ml-auto shrink-0 rounded-md border border-zinc-900 bg-[#facc15] px-1.5 py-0.5 text-[10px] font-extrabold text-zinc-900">
          Ban tôi
        </span>
      )}
    </PortalLink>
  ));
  const admin = profile.system_role === "lead" && (
    <PortalLink
      href="/portal/admin"
      aria-current={pathname === "/portal/admin" ? "page" : undefined}
    >
      <Settings2 size={18} />
      Quản trị
    </PortalLink>
  );
  return (
    <NavFeedback>
      <div className="rb-shell">
        <aside>
          <div className="flex items-center justify-between gap-2">
            <PortalLink href="/portal" className="flex items-center gap-2.5 leading-tight">
              <span className="flex h-9 w-9 shrink-0 overflow-hidden rounded-xl border-2 border-zinc-900 bg-[#fbebca] shadow-[2px_2px_0px_#18181b]">
                <img
                  src={BAND_META.logoPath}
                  alt=""
                  width={36}
                  height={36}
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </span>
              <span>
                <strong className="block font-display text-base font-extrabold tracking-tight text-zinc-900">
                  Rắn Band
                </strong>
                <span className="block text-[10.5px] font-semibold text-zinc-500">Cổng nội bộ</span>
              </span>
            </PortalLink>
          </div>
          <nav aria-label="Không gian làm việc">
            {tabs.map(([id, label, Icon]) => (
              <PortalLink key={id} aria-current={current(id)} href={href(id)}>
                <Icon size={17} />
                {id === "mine" ? "Việc của tôi" : id === "calendar" ? "Lịch hoạt động" : label}
                {id === "activity" && unreadCount > 0 && (
                  <span
                    className="rb-unread-badge"
                    aria-label={`${unreadCount} thông báo chưa đọc`}
                  >
                    {unreadLabel}
                  </span>
                )}
              </PortalLink>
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
            <UnreadActivityContext.Provider value={{ unreadCount, clearUnread }}>
              <TaskFeedback>
                <PortalPageTransition>{children}</PortalPageTransition>
              </TaskFeedback>
            </UnreadActivityContext.Provider>
          </WorkflowContext.Provider>
        </main>
        <div className="rb-mobile-bar" role="navigation" aria-label="Điều hướng nhanh">
          {mobileTabs.map(([id, label, Icon]) => (
            <PortalLink key={id} href={href(id)} aria-current={current(id)}>
              <Icon size={21} strokeWidth={1.9} />
              {label}
            </PortalLink>
          ))}
          <Dialog
            title="Rắn Band"
            label={
              <>
                <span className="rb-more-icon-wrap">
                  <Ellipsis size={21} />
                  {unreadCount > 0 && (
                    <span
                      className="rb-unread-dot"
                      aria-label={`${unreadCount} thông báo chưa đọc`}
                    >
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </span>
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
                  {mobileSearchButton(close)}
                  {utilities.map(([id, label, Icon]) => (
                    <PortalLink key={id} aria-current={current(id)} href={href(id)}>
                      <Icon size={18} />
                      {label}
                      {id === "activity" && unreadCount > 0 ? (
                        <>
                          <span className="rb-unread-badge">{unreadLabel}</span>
                          <ChevronRight size={16} className="shrink-0" />
                        </>
                      ) : (
                        <ChevronRight size={16} className="ml-auto shrink-0" />
                      )}
                    </PortalLink>
                  ))}
                  {admin}
                </nav>
                <nav aria-label="Các Ban">{teamLinks}</nav>
                <PortalLink href="/" className="rb-link inline-flex items-center gap-2">
                  Trang công khai <ArrowUpRight size={16} />
                </PortalLink>
              </div>
            )}
          </Dialog>
        </div>
        <CommandPalette
          key={profile.id}
          ref={palette}
          isLead={profile.system_role === "lead"}
          workflows={workflows}
          onNavigate={(href) => {
            if (!pushDashboardView(href)) router.push(href);
          }}
        />
      </div>
    </NavFeedback>
  );
}
