import { useState } from "react";
import { PortalLink } from "../NavFeedback";
import {
  describeDeadline,
  formatDateTimeVN,
  TASK_KIND,
  TASK_STATUS_META,
} from "@/lib/portal/format";
import { TaskToggle } from "@/components/portal/Controls";
import { type DashboardModel, projectPath, getQueueItems } from "@/lib/portal/dashboard";
import { OverviewStats } from "./OverviewStats";

const OVERVIEW_QUEUE_LIMIT = 15;
const CALENDAR_HISTORY_STEP = 25;
function MineSwitch({ model }: { model: DashboardModel }) {
  const { filter, view, route } = model;
  return (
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
  );
}
function CalendarSwitch({
  model,
  upcomingCalendarTotal,
  doneCalendarTotal,
}: {
  model: DashboardModel;
  upcomingCalendarTotal: number;
  doneCalendarTotal: number;
}) {
  const { filter, calendarDone, route } = model;
  return (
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
  );
}
export function WorkQueue({ model }: { model: DashboardModel }) {
  const { overview, view, filter, calendarDone, now, team, code, q, route, editableTeamIds } =
    model;
  const [expandedQueueKey, setExpandedQueueKey] = useState("");
  const [historyLimit, setHistoryLimit] = useState(CALENDAR_HISTORY_STEP);
  if (!overview && view !== "mine" && view !== "calendar") return null;
  const { items, deadlineCount, upcomingCalendarTotal, doneCalendarTotal } = getQueueItems(model);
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
    <>
      {overview && <OverviewStats model={model} deadlineCount={deadlineCount} />}
      {view === "mine" && <MineSwitch model={model} />}
      {view === "calendar" && (
        <CalendarSwitch
          model={model}
          upcomingCalendarTotal={upcomingCalendarTotal}
          doneCalendarTotal={doneCalendarTotal}
        />
      )}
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
    </>
  );
}
