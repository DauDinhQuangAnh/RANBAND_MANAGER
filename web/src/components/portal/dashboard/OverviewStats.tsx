import { PortalLink } from "../NavFeedback";
import { type DashboardModel } from "@/lib/portal/dashboard";

export function OverviewStats({
  model,
  deadlineCount,
}: {
  model: DashboardModel;
  deadlineCount: number;
}) {
  const { mine, late, unassigned, projects, route, urgent, filter, taskMatches } = model;
  return (
    <>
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
      <div className="rb-mobile rb-switch" aria-label="Lọc nhanh">
        {(
          [
            ["", "Ưu tiên", urgent.filter(taskMatches).length + deadlineCount],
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
    </>
  );
}
