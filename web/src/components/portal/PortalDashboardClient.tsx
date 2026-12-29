"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CheckCheck } from "lucide-react";
import { markActivityReadAction } from "@/app/actions/portal";
import { pushDashboardView } from "@/lib/portal/navigation";
import {
  filterCalendarTasks,
  isActivityUnread,
  partitionProjectsByStatus,
  sortCalendarItems,
  type ProjectSummaryView,
} from "@/lib/portal/work";
import type { Activity, ProjectDocRow, ProjectTaskRow, TeamRow } from "@/types/database";
import { PortalLink } from "./NavFeedback";
import { useUnreadActivity, useWorkflows } from "./PortalShell";
import {
  describeDeadline,
  isWithinWeek,
  formatDateTimeVN,
  DOC_TYPE_LABEL,
  TASK_KIND,
  TASK_STATUS_META,
  PROJECT_STATUS_META,
} from "@/lib/portal/format";
import { CreateProjectForm } from "@/components/portal/CreateProjectForm";
import { ProjectCard } from "@/components/portal/ProjectCard";
import { TaskToggle, Filters } from "@/components/portal/Controls";

const sections: Record<string, string> = {
  mine: "Việc của tôi",
  projects: "Dự án",
  calendar: "Lịch hoạt động",
  docs: "Kho tài liệu",
  activity: "Thông báo",
  overview: "Tổng quan",
};
const operations: Record<string, string> = { INSERT: "Thêm", UPDATE: "Cập nhật", DELETE: "Xóa" };
const entities: Record<string, string> = {
  projects: "dự án",
  project_tasks: "công việc",
  project_docs: "tài liệu",
  project_comments: "bình luận",
};
const OVERVIEW_QUEUE_LIMIT = 15;
const CALENDAR_HISTORY_STEP = 25;

type DashboardTask = Pick<
  ProjectTaskRow,
  | "id"
  | "project_id"
  | "title"
  | "status"
  | "is_done"
  | "kind"
  | "due_at"
  | "assignee_id"
  | "updated_at"
> & { assignee?: string; needsAssignment: boolean };

type DashboardActivityItem = Omit<Activity, "actor_id" | "recipients"> & {
  forMe: boolean;
  actorName: string;
};

interface DashboardProps {
  now: number;
  me: string;
  teams: TeamRow[];
  editableTeamIds: string[];
  projects: ProjectSummaryView[];
  tasks: DashboardTask[];
  docs: Pick<ProjectDocRow, "id" | "project_id" | "title" | "doc_type" | "updated_at">[];
  personalActivity: DashboardActivityItem[];
  activity: DashboardActivityItem[];
  activityReadAt: string | null;
  canTrackActivityRead: boolean;
}

function updateField(key: string, value: string, replace = false) {
  const url = new URL(window.location.href);
  url.hash = "";
  if (value) url.searchParams.set(key, value);
  else url.searchParams.delete(key);
  pushDashboardView(url.href, replace);
}

function SearchInput({ query }: { query: string }) {
  const field = useRef<HTMLInputElement>(null);
  const typing = useRef(false);
  // Keep IME input and selection local while typing, and restore the visible
  // value after reset or Back/Forward without remounting the mobile dialog.
  useLayoutEffect(() => {
    if (field.current && field.current.value !== query) field.current.value = query;
  }, [query]);
  return (
    <input
      ref={field}
      id="rb-dashboard-search"
      type="search"
      aria-label="Tìm kiếm"
      name="q"
      defaultValue={query}
      placeholder="Tìm theo tên…"
      onChange={(event) => {
        updateField("q", event.currentTarget.value, typing.current);
        typing.current = true;
      }}
      onBlur={() => {
        typing.current = false;
      }}
    />
  );
}

export function PortalDashboardClient({
  now,
  me,
  teams,
  editableTeamIds,
  projects: allProjects,
  tasks: allTasks,
  docs,
  personalActivity,
  activity,
  activityReadAt,
  canTrackActivityRead,
}: DashboardProps) {
  const workflows = useWorkflows();
  const { unreadCount, clearUnread } = useUnreadActivity();
  const params = useSearchParams();
  const requested = params.get("view") ?? "";
  const view =
    Object.hasOwn(sections, requested) && (workflows || requested !== "activity")
      ? requested
      : "overview";
  const team = params.get("team") ?? "";
  const code = workflows ? (params.get("code") ?? "") : "";
  const query = params.get("q") ?? "";
  const q = query.trim().toLowerCase();
  const filter = !workflows && view === "calendar" ? "" : (params.get("filter") ?? "");
  const calendarDone = view === "calendar" && params.get("history") === "1";

  const [expandedQueueKey, setExpandedQueueKey] = useState("");
  const [historyLimit, setHistoryLimit] = useState(CALENDAR_HISTORY_STEP);
  const [seenCutoff, setSeenCutoff] = useState<string | null>(activityReadAt);
  const [markingRead, setMarkingRead] = useState(false);
  const autoMarkedRef = useRef(false);

  // Reset auto-mark latch when leaving the activity view so future visits pick up new items.
  useEffect(() => {
    if (view !== "activity") {
      autoMarkedRef.current = false;
    }
  }, [view]);

  // Sync cutoff if a newer server snapshot arrives (for example after explicit refresh),
  // without wiping the in-session highlight right after auto-mark.
  useEffect(() => {
    if (!autoMarkedRef.current) {
      setSeenCutoff(activityReadAt);
    }
  }, [activityReadAt]);

  // Automatically clear the unread badge once the member opens their personal feed,
  // while keeping seenCutoff frozen for this visit so new rows remain visibly highlighted.
  useEffect(() => {
    if (
      view !== "activity" ||
      filter === "all" ||
      !canTrackActivityRead ||
      unreadCount <= 0 ||
      autoMarkedRef.current
    )
      return;
    autoMarkedRef.current = true;
    clearUnread();
    void markActivityReadAction().then((res) => {
      if (!res.ok) autoMarkedRef.current = false;
    });
  }, [view, filter, canTrackActivityRead, unreadCount, clearUnread]);

  async function handleManualMarkRead() {
    if (markingRead || !canTrackActivityRead) return;
    setMarkingRead(true);
    try {
      const res = await markActivityReadAction();
      if (res.ok) {
        clearUnread();
        setSeenCutoff(res.readAt ?? new Date().toISOString());
      }
    } finally {
      setMarkingRead(false);
    }
  }

  const projects = allProjects.filter(
    (p) => (!team || p.team?.slug === team) && (!code || p.work_code === code),
  );
  const byId = new Map(projects.map((p) => [p.id, p]));
  const codes = [...new Set(allProjects.flatMap((p) => (p.work_code ? [p.work_code] : [])))].sort();
  const tasks = allTasks.filter((t) => byId.has(t.project_id));
  const open = tasks.filter((t) => !t.is_done);
  const urgent = open.filter((t) => isWithinWeek(t.due_at, now));
  const unassigned = open.filter((t) => t.needsAssignment);
  const late = open.filter((t) => !!t.due_at && Date.parse(t.due_at) < now);
  const mine = open.filter((t) => t.assignee_id === me);
  const editable = teams.filter((t) => editableTeamIds.includes(t.id));
  const matching = (s: string) => s.toLowerCase().includes(q);
  const projectPath = (id: string) => "/portal/projects/" + id;
  const route = (v: string, f = "", extra?: Record<string, string>) => {
    const url = new URLSearchParams({ view: v });
    if (q) url.set("q", query);
    if (team) url.set("team", team);
    if (code) url.set("code", code);
    if (f) url.set("filter", f);
    if (extra) {
      for (const [k, val] of Object.entries(extra)) {
        if (val) url.set(k, val);
      }
    }
    return "/portal?" + url;
  };
  const overview = view === "overview";
  function taskMatches(t: (typeof tasks)[number]) {
    const p = byId.get(t.project_id)!;
    return matching([t.title, t.assignee, p.title, p.work_code, TASK_KIND[t.kind]].join(" "));
  }
  const calendarUpcomingTasks = filterCalendarTasks(tasks, { showDone: false, kindFilter: filter }).filter(
    taskMatches,
  );
  const calendarDoneTasks = filterCalendarTasks(tasks, { showDone: true, kindFilter: filter }).filter(
    taskMatches,
  );
  const scheduledActiveProjects = projects.filter(
    (p) => p.deadline && p.status !== "done" && matching(p.title),
  );
  const scheduledDoneProjects = projects.filter(
    (p) => p.deadline && p.status === "done" && matching(p.title),
  );
  const upcomingCalendarTotal =
    calendarUpcomingTasks.length + (!filter ? scheduledActiveProjects.length : 0);
  const doneCalendarTotal =
    calendarDoneTasks.length + (!filter ? scheduledDoneProjects.length : 0);

  const selected = overview
    ? filter === "unassigned"
      ? unassigned
      : filter === "late"
        ? late
        : urgent
    : view === "mine"
      ? tasks.filter((t) => t.assignee_id === me && (filter === "done" ? t.is_done : !t.is_done))
      : calendarDone
        ? calendarDoneTasks
        : calendarUpcomingTasks;
  const rows = view === "calendar" ? selected : selected.filter(taskMatches);
  const deadlines = projects.filter(
    (p) => p.status !== "done" && isWithinWeek(p.deadline, now) && matching(p.title),
  );
  const visibleDocs = docs
    .filter(
      (d) => byId.has(d.project_id) && matching(d.title + " " + byId.get(d.project_id)?.title),
    )
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  const activitySource = filter === "all" ? activity : personalActivity;
  const events = activitySource.filter(
    (e) =>
      ((!team && !code) || (!!e.project_id && byId.has(e.project_id))) &&
      matching(e.project_title + " " + e.label),
  );
  const hasHighlightedUnread =
    filter !== "all" && events.some((e) => isActivityUnread(e.created_at, seenCutoff));
  const shown = projects.filter(
    (p) =>
      (filter !== "active" || p.status !== "done") &&
      matching([p.title, p.summary, p.work_code, p.team?.name].join(" ")),
  );
  const { active: activeProjects, done: doneProjects } = partitionProjectsByStatus(shown);
  const empty = <p className="py-5 text-sm text-zinc-600">Không có mục phù hợp.</p>;
  const projectRows =
    view === "calendar" && !filter
      ? calendarDone
        ? scheduledDoneProjects
        : scheduledActiveProjects
      : overview && (!filter || filter === "active")
        ? deadlines
        : [];
  const dueForMe = urgent.filter((t) => t.assignee_id === me);
  const items = sortCalendarItems(
    [
      ...rows.map((t) => ({ date: t.due_at, task: t, project: byId.get(t.project_id)! })),
      ...projectRows.map((p) => ({ date: p.deadline, task: null, project: p })),
    ],
    calendarDone,
  );
  const queueKey = `${view}:${filter}:${team}:${code}:${q}`;
  const isQueueExpanded = expandedQueueKey === queueKey;
  const displayedItems = overview
    ? isQueueExpanded
      ? items
      : items.slice(0, OVERVIEW_QUEUE_LIMIT)
    : calendarDone
      ? items.slice(0, historyLimit)
      : items;
  const hiddenQueueCount = items.length - displayedItems.length;

  return (
    <div className={"space-y-6 rb-dashboard rb-view-" + view}>
      <header className="rb-heading">
        <div>
          <p className="rb-kicker">Rắn Band / Nội bộ</p>
          <h1>{sections[view]}</h1>
        </div>
        <div className={view === "projects" ? "" : "rb-desktop"}>
          <CreateProjectForm
            editableTeams={editable}
            defaultTeamId={editable.find((t) => t.slug === team)?.id}
            code={code}
          />
        </div>
      </header>
      <Filters key={view} active={!!(q || team || code || (view === "calendar" && filter))}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            event.currentTarget.closest("dialog")?.close();
          }}
          action="/portal"
          className="rb-filters"
        >
          <input type="hidden" name="view" value={view} />
          {calendarDone && <input type="hidden" name="history" value="1" />}
          <SearchInput query={query} />
          <select
            aria-label="Lọc theo Ban"
            name="team"
            value={team}
            onChange={(event) => updateField("team", event.currentTarget.value)}
          >
            <option value="">Tất cả Ban</option>
            {teams.map((t) => (
              <option key={t.id} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
          {workflows && (
            <select
              aria-label="Mã đợt"
              name="code"
              value={code}
              onChange={(event) => updateField("code", event.currentTarget.value)}
            >
              <option value="">Tất cả đợt</option>
              {codes.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          )}
          {workflows && view === "calendar" ? (
            <select
              aria-label="Loại lịch"
              name="filter"
              value={filter}
              onChange={(event) => updateField("filter", event.currentTarget.value)}
            >
              <option value="">Tất cả lịch</option>
              {Object.entries(TASK_KIND).map(([k, v]) => (
                <option value={k} key={k}>
                  {v}
                </option>
              ))}
            </select>
          ) : (
            <input type="hidden" name="filter" value={filter} />
          )}
          <button className="rb-primary">Lọc</button>
          <PortalLink className="rb-light" href={"/portal?view=" + view}>
            Đặt lại
          </PortalLink>
        </form>
      </Filters>
      {overview && (
        <div className="rb-stats rb-desktop">
          {(
            [
              ["Việc của tôi", mine.length, "mine", ""],
              ["Việc quá hạn", late.length, "overview", "late"],
              ["Cần phân công", unassigned.length, "overview", "unassigned"],
              [
                "Dự án đang mở",
                projects.filter((p) => p.status !== "done").length,
                "overview",
                "active",
              ],
            ] as const
          ).map(([label, n, v, f]) => (
            <PortalLink
              key={label}
              href={route(v, f) + (label === "Dự án đang mở" ? "#projects" : "")}
            >
              <span>{label}</span>
              <strong className={n && f === "late" ? "text-rose-600" : "text-zinc-900"}>{n}</strong>
            </PortalLink>
          ))}
        </div>
      )}
      {overview && (
        <div className="rb-mobile rb-switch" aria-label="Lọc nhanh">
          {(
            [
              ["", "Ưu tiên", urgent.filter(taskMatches).length + deadlines.length],
              ["late", "Quá hạn", late.filter(taskMatches).length],
              ["unassigned", "Chưa giao", unassigned.filter(taskMatches).length],
            ] as const
          ).map(([id, label, count]) => (
            <PortalLink
              key={id}
              href={route("overview", id)}
              aria-current={filter === id || (!id && filter === "active") ? "page" : undefined}
            >
              {label} <span>{count}</span>
            </PortalLink>
          ))}
        </div>
      )}
      {view === "mine" && (
        <div className="flex gap-2 rb-switch">
          <PortalLink href={route(view)} className={filter !== "done" ? "rb-primary" : "rb-light"}>
            Chưa xong
          </PortalLink>
          <PortalLink
            href={route(view, "done")}
            className={filter === "done" ? "rb-primary" : "rb-light"}
          >
            Đã xong
          </PortalLink>
        </div>
      )}
      {view === "calendar" && (
        <div className="flex gap-2 rb-switch" aria-label="Trạng thái lịch">
          <PortalLink
            href={route("calendar", filter)}
            aria-current={!calendarDone ? "page" : undefined}
            className={!calendarDone ? "rb-primary" : "rb-light"}
          >
            Sắp tới &amp; Quá hạn ({upcomingCalendarTotal})
          </PortalLink>
          <PortalLink
            href={route("calendar", filter, { history: "1" })}
            aria-current={calendarDone ? "page" : undefined}
            className={calendarDone ? "rb-primary" : "rb-light"}
          >
            Đã hoàn thành ({doneCalendarTotal})
          </PortalLink>
        </div>
      )}
      {(overview || view === "mine" || view === "calendar") && (
        <section className="rb-panel rb-queue">
          <div className="rb-row">
            <h2>
              {overview
                ? filter === "late"
                  ? "Việc quá hạn"
                  : filter === "unassigned"
                    ? "Việc cần phân công"
                    : "Quá hạn và 7 ngày tới"
                : view === "mine"
                  ? "Việc được giao"
                  : calendarDone
                    ? "Lịch đã hoàn thành (mới nhất trước)"
                    : "Lịch sắp tới & quá hạn"}{" "}
              · {items.length}
            </h2>
            {overview && (
              <PortalLink className="rb-link" href={filter ? route(view) : route("calendar")}>
                {filter ? "Xem tất cả hạn" : "Mở lịch →"}
              </PortalLink>
            )}
          </div>
          {!items.length && (
            <p className="rb-empty">
              {q || team || code || filter
                ? "Không có mục phù hợp."
                : overview
                  ? "Không có hạn trễ hoặc sắp tới trong 7 ngày."
                  : view === "mine"
                    ? "Bạn chưa có việc cần làm."
                    : calendarDone
                      ? "Chưa có lịch nào đã hoàn thành."
                      : "Không có lịch hoạt động sắp tới."}
            </p>
          )}
          {displayedItems.map(({ date, task: t, project: p }) => {
            const d = describeDeadline(
              date,
              t ? (t.is_done ? "done" : "in_progress") : p.status,
              now,
            );
            return (
              <div className="rb-line rb-work-row" key={t?.id ?? p.id}>
                <div className="min-w-0 flex-1 rb-work-name">
                  <small className="rb-desktop">
                    {t ? TASK_KIND[t.kind] : "Hạn dự án"} · {p.team?.name}
                    {t ? " / " + p.title : ""}
                  </small>
                  <PortalLink
                    className="block font-semibold hover:underline"
                    href={projectPath(p.id) + (t ? "#task-" + t.id : "")}
                  >
                    {t?.title ?? p.title}
                  </PortalLink>
                  <small className="rb-mobile">
                    {t
                      ? view === "mine"
                        ? p.title
                        : (t.assignee ?? "Chưa giao") +
                          (t.assignee && t.needsAssignment && !t.is_done ? " · Cần giao lại" : "") +
                          " · " +
                          (p.work_code || p.team?.name || p.title)
                      : "Hạn dự án · " + p.team?.name}
                  </small>
                  {t && (
                    <small
                      className={
                        "rb-desktop " + (t.needsAssignment && !t.is_done ? "!text-amber-800" : "")
                      }
                    >
                      {t.assignee ?? "Chưa giao"}
                      {t.needsAssignment && t.assignee && !t.is_done ? " · Cần giao lại" : ""}
                    </small>
                  )}
                </div>
                <div className="flex flex-col items-start gap-1 sm:items-end rb-when">
                  {t && t.status !== "done" && (
                    <span
                      className={
                        "inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 text-[11px] font-bold " +
                        TASK_STATUS_META[t.status].badgeClass
                      }
                    >
                      <span
                        className={"size-1.5 rounded-full " + TASK_STATUS_META[t.status].dotClass}
                      />
                      {TASK_STATUS_META[t.status].label}
                    </span>
                  )}
                  <span className={"rb-chip " + d.className}>{d.label}</span>
                  {date && <small>{formatDateTimeVN(date)}</small>}
                </div>
                {t &&
                  (!t.is_done || p.status !== "done") &&
                  (!t.assignee_id || !t.needsAssignment) &&
                  editableTeamIds.includes(p.team_id) && <TaskToggle task={t} />}
              </div>
            );
          })}
          {hiddenQueueCount > 0 && (
            <div className="pt-4">
              {overview ? (
                <button
                  type="button"
                  className="rb-light w-full sm:w-auto"
                  onClick={() => setExpandedQueueKey(queueKey)}
                >
                  Xem thêm {hiddenQueueCount} mục nữa (tất cả {items.length})
                </button>
              ) : (
                <button
                  type="button"
                  className="rb-light w-full sm:w-auto"
                  onClick={() => setHistoryLimit((n) => n + CALENDAR_HISTORY_STEP)}
                >
                  Xem thêm {Math.min(CALENDAR_HISTORY_STEP, hiddenQueueCount)} mục cũ hơn (còn{" "}
                  {hiddenQueueCount})
                </button>
              )}
            </div>
          )}
        </section>
      )}
      {(overview || view === "projects") && (
        <section id="projects" className={overview ? "rb-desktop" : ""}>
          <div className={"rb-row mb-3 " + (code ? "" : "rb-desktop")}>
            <h2>Dự án đang hoạt động · {activeProjects.length}</h2>
            {code && (
              <small>
                Đợt {code} · {tasks.length - open.length}/{tasks.length} việc hoàn tất
              </small>
            )}
          </div>
          {!activeProjects.length && !doneProjects.length && empty}
          {!activeProjects.length && doneProjects.length > 0 && (
            <p className="py-4 text-sm text-zinc-600">
              Không có dự án đang mở phù hợp. Xem các dự án đã hoàn thành bên dưới.
            </p>
          )}
          {activeProjects.length > 0 && (
            <div className="grid gap-4 xl:grid-cols-2">
              {activeProjects.map((p) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  now={now}
                  canEdit={editableTeamIds.includes(p.team_id)}
                />
              ))}
            </div>
          )}
          {doneProjects.length > 0 && (
            <details className="rb-archive-details mt-5">
              <summary className="cursor-pointer font-display text-sm font-extrabold text-zinc-800">
                Dự án đã hoàn thành ({doneProjects.length})
              </summary>
              <div className="mt-4 grid gap-4 xl:grid-cols-2">
                {doneProjects.map((p) => (
                  <ProjectCard
                    key={p.id}
                    project={p}
                    now={now}
                    canEdit={editableTeamIds.includes(p.team_id)}
                  />
                ))}
              </div>
            </details>
          )}
        </section>
      )}
      {overview && (
        <PortalLink className="rb-mobile rb-all-projects" href={route("projects")}>
          {activeProjects.length > 0
            ? `Xem ${activeProjects.length} dự án đang mở →`
            : `Xem ${shown.length} dự án →`}
        </PortalLink>
      )}
      {view === "docs" && (
        <section className="rb-panel">
          <h2>Tài liệu các dự án · {visibleDocs.length}</h2>
          {!visibleDocs.length && empty}
          {visibleDocs.map((d) => (
            <PortalLink
              key={d.id}
              className="rb-line hover:text-[#ff5722]"
              href={projectPath(d.project_id) + "?tab=docs#doc-" + d.id}
            >
              <div className="flex-1">
                <small>
                  {DOC_TYPE_LABEL[d.doc_type]} · {byId.get(d.project_id)?.title}
                </small>
                <p className="font-semibold">{d.title}</p>
              </div>
              <small>{formatDateTimeVN(d.updated_at)}</small>
            </PortalLink>
          ))}
        </section>
      )}
      {view === "activity" && (
        <section className="rb-panel">
          <div className="rb-row">
            <h2>{filter === "all" ? "Nhật ký chung" : "Liên quan đến tôi"}</h2>
            <div className="rb-actions">
              {canTrackActivityRead && (unreadCount > 0 || hasHighlightedUnread) && (
                <button
                  type="button"
                  className="rb-light"
                  disabled={markingRead}
                  onClick={() => void handleManualMarkRead()}
                >
                  <CheckCheck size={15} aria-hidden="true" />
                  {markingRead ? "Đang lưu…" : "Đánh dấu đã đọc"}
                </button>
              )}
              <PortalLink className="rb-link" href={route(view, filter === "all" ? "" : "all")}>
                {filter === "all" ? "Thông báo của tôi" : "Nhật ký chung"}
              </PortalLink>
            </div>
          </div>
          <small>
            {filter === "all"
              ? "100 thay đổi gần nhất trên toàn bộ nhóm. Tải lại để nhận cập nhật."
              : "100 thông báo mới nhất dành riêng cho bạn (giao việc, nhắc tên, dự án và tài liệu của Ban)."}
          </small>
          {filter !== "all" && dueForMe.length > 0 && (
            <p className="my-3">
              <PortalLink className="rb-link" href={route("mine")}>
                Có {dueForMe.length} việc của bạn quá hạn hoặc đến hạn trong 7 ngày tới →
              </PortalLink>
            </p>
          )}
          {!events.length && empty}
          {events.map((e) => {
            const line =
              operations[e.operation] + " " + entities[e.entity] + " · " + e.project_title;
            const isNew = filter !== "all" && isActivityUnread(e.created_at, seenCutoff);
            return (
              <div
                key={e.id}
                className={"rb-line" + (isNew ? " rb-activity-unread" : "")}
              >
                <div className="flex-1">
                  <small className="flex flex-wrap items-center gap-2">
                    <span>{e.actorName}</span>
                    {isNew && (
                      <span className="rb-chip border-zinc-900 bg-[#facc15] text-zinc-900">
                        Mới
                      </span>
                    )}
                  </small>
                  <p className="font-semibold">
                    {e.project_id ? (
                      <PortalLink
                        href={
                          projectPath(e.project_id) +
                          (e.entity === "project_docs"
                            ? "?tab=docs"
                            : e.entity === "project_comments"
                              ? "?tab=discussion"
                              : "")
                        }
                      >
                        {line}
                      </PortalLink>
                    ) : (
                      line
                    )}
                  </p>
                  <p>
                    {e.entity === "projects"
                      ? PROJECT_STATUS_META[e.label as keyof typeof PROJECT_STATUS_META]?.label
                      : e.label}
                  </p>
                </div>
                <small>{formatDateTimeVN(e.created_at)}</small>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
