import { useEffect, useRef, useState } from "react";
import { CheckCheck } from "lucide-react";
import { markActivityReadAction } from "@/app/actions/activity";
import { isActivityUnread } from "@/lib/portal/work";
import { PortalLink } from "../NavFeedback";
import { useUnreadActivity } from "../PortalShell";
import { formatDateTimeVN, PROJECT_STATUS_META } from "@/lib/portal/format";
import { type DashboardModel, type DashboardProps, projectPath } from "@/lib/portal/dashboard";
import { EmptyResults } from "./EmptyResults";

const operations: Record<string, string> = { INSERT: "Thêm", UPDATE: "Cập nhật", DELETE: "Xóa" };
const entities: Record<string, string> = {
  projects: "dự án",
  project_tasks: "công việc",
  project_docs: "tài liệu",
  project_comments: "bình luận",
};
type FeedProps = Pick<
  DashboardProps,
  "personalActivity" | "activity" | "activityReadAt" | "canTrackActivityRead"
> & { model: DashboardModel };
export function ActivityFeed({
  model,
  personalActivity,
  activity,
  activityReadAt,
  canTrackActivityRead,
}: FeedProps) {
  const { view, filter, team, code, byId, matching, urgent, me, route } = model;
  const { unreadCount, clearUnread } = useUnreadActivity();
  const [seenCutoff, setSeenCutoff] = useState<string | null>(activityReadAt);
  const [markingRead, setMarkingRead] = useState(false);
  const autoMarkedRef = useRef(false);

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
    if (filter === "all" || !canTrackActivityRead || unreadCount <= 0 || autoMarkedRef.current)
      return;
    autoMarkedRef.current = true;
    clearUnread();
    void markActivityReadAction().then((res) => {
      if (!res.ok) autoMarkedRef.current = false;
    });
  }, [filter, canTrackActivityRead, unreadCount, clearUnread]);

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
  const activitySource = filter === "all" ? activity : personalActivity;
  const events = activitySource.filter(
    (e) =>
      ((!team && !code) || (!!e.project_id && byId.has(e.project_id))) &&
      matching(e.project_title + " " + e.label),
  );
  const hasHighlightedUnread =
    filter !== "all" && events.some((e) => isActivityUnread(e.created_at, seenCutoff));
  const dueForMe = urgent.filter((t) => t.assignee_id === me);
  return (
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
      {!events.length && <EmptyResults />}
      {events.map((e) => {
        const line = operations[e.operation] + " " + entities[e.entity] + " · " + e.project_title;
        const isNew = filter !== "all" && isActivityUnread(e.created_at, seenCutoff);
        return (
          <div key={e.id} className={"rb-line" + (isNew ? " rb-activity-unread" : "")}>
            <div className="flex-1">
              <small className="flex flex-wrap items-center gap-2">
                <span>{e.actorName}</span>
                {isNew && (
                  <span className="rb-chip border-zinc-900 bg-[#facc15] text-zinc-900">Mới</span>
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
  );
}
