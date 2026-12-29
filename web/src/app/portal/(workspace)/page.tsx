import Link from "next/link";
import { getPortalViewer, canEditTeam } from "@/lib/portal/auth";
import {
  assemblePortalDashboardData,
  fetchPortalRawCollections,
  listActivity,
  listResources,
} from "@/lib/portal/queries";
import {
  describeDeadline,
  formatDateTimeVN,
  DOC_TYPE_LABEL,
  TASK_KIND,
  TASK_STATUS_META,
  PROJECT_STATUS_META,
} from "@/lib/portal/format";
import { CreateProjectForm } from "@/components/portal/CreateProjectForm";
import { ProjectCard } from "@/components/portal/ProjectCard";
import { TaskToggle, Filters } from "@/components/portal/Controls";

export const dynamic = "force-dynamic";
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
export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const viewer = await getPortalViewer();
  if (!viewer) return null;
  const params = await searchParams;
  const param = (key: string) => (typeof params[key] === "string" ? params[key] : "");
  const view =
      Object.hasOwn(sections, param("view")) && (viewer.workflows || param("view") !== "activity")
        ? param("view")
        : "overview",
    team = param("team"),
    code = viewer.workflows ? param("code") : "",
    q = param("q").trim().toLowerCase(),
    filter = !viewer.workflows && view === "calendar" ? "" : param("filter");
  const [raw, docs, activity] = await Promise.all([
    fetchPortalRawCollections(),
    view === "docs" ? listResources() : [],
    view === "activity" ? listActivity() : [],
  ]);
  const now = Date.now(),
    me = viewer.profile.id;
  const data = assemblePortalDashboardData(viewer.teams, raw, team, now);
  const projects = data.projects.filter((p) => !code || p.work_code === code);
  const byId = new Map(projects.map((p) => [p.id, p]));
  const codes = [
    ...new Set(raw.projects.flatMap((p) => (p.work_code ? [p.work_code] : []))),
  ].sort();
  const tasks = data.tasks.filter((t) => byId.has(t.project_id));
  const open = tasks.filter((t) => !t.is_done);
  const urgent = data.upcomingTasks.filter((t) => byId.has(t.project_id));
  const unassigned = open.filter((t) => t.needsAssignment);
  const late = open.filter((t) => !!t.due_at && Date.parse(t.due_at) < now);
  const mine = open.filter((t) => t.assignee_id === me);
  const editable = viewer.teams.filter((t) => canEditTeam(viewer, t.id));
  const matching = (s: string) => s.toLowerCase().includes(q);
  const projectPath = (id: string) => "/portal/projects/" + id;
  const route = (v: string, f = "") => {
    const url = new URLSearchParams({ view: v });
    if (q) url.set("q", q);
    if (team) url.set("team", team);
    if (code) url.set("code", code);
    if (f) url.set("filter", f);
    return "/portal?" + url;
  };
  const overview = view === "overview";
  function taskMatches(t: (typeof tasks)[number]) {
    const p = byId.get(t.project_id)!;
    return matching([t.title, t.assignee, p.title, p.work_code, TASK_KIND[t.kind]].join(" "));
  }
  const selected = overview
    ? filter === "unassigned"
      ? unassigned
      : filter === "late"
        ? late
        : urgent
    : view === "mine"
      ? tasks.filter((t) => t.assignee_id === me && (filter === "done" ? t.is_done : !t.is_done))
      : tasks.filter((t) => t.due_at && (!filter || filter === t.kind));
  const rows = selected.filter(taskMatches);
  const deadlines = data.upcomingProjects.filter((p) => byId.has(p.id) && matching(p.title));
  const scheduled = projects.filter((p) => p.deadline && p.status !== "done" && matching(p.title));
  const visibleDocs = docs
    .filter(
      (d) => byId.has(d.project_id) && matching(d.title + " " + byId.get(d.project_id)?.title),
    )
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  const events = activity.filter(
    (e) =>
      ((!team && !code) || (!!e.project_id && byId.has(e.project_id))) &&
      matching(e.project_title + " " + e.label) &&
      (filter === "all" || (e.recipients.includes(me) && e.actor_id !== me)),
  );
  const shown = projects.filter(
    (p) =>
      (filter !== "active" || p.status !== "done") &&
      matching([p.title, p.summary, p.work_code, p.team?.name].join(" ")),
  );
  const empty = <p className="py-5 text-sm text-zinc-600">Không có mục phù hợp.</p>;
  const projectRows =
    view === "calendar" && !filter
      ? scheduled
      : overview && (!filter || filter === "active")
        ? deadlines
        : [];
  const dueForMe = urgent.filter((t) => t.assignee_id === me);
  const items = [
    ...rows.map((t) => ({ date: t.due_at, task: t, project: byId.get(t.project_id)! })),
    ...projectRows.map((p) => ({ date: p.deadline, task: null, project: p })),
  ].sort(
    (a, b) => (a.date ? Date.parse(a.date) : Infinity) - (b.date ? Date.parse(b.date) : Infinity),
  );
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
      <Filters
        key={JSON.stringify([view, q, team, code, filter])}
        active={!!(q || team || code || (view === "calendar" && filter))}
      >
        <form
          key={JSON.stringify([view, q, team, code, filter])}
          action="/portal"
          className="rb-filters"
        >
          <input type="hidden" name="view" value={view} />
          <input
            type="search"
            aria-label="Tìm kiếm"
            name="q"
            defaultValue={q}
            placeholder="Tìm theo tên…"
          />
          <select aria-label="Lọc theo Ban" name="team" defaultValue={team}>
            <option value="">Tất cả Ban</option>
            {viewer.teams.map((t) => (
              <option key={t.id} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
          {viewer.workflows && (
            <select aria-label="Mã đợt" name="code" defaultValue={code}>
              <option value="">Tất cả đợt</option>
              {codes.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          )}
          {viewer.workflows && view === "calendar" ? (
            <select aria-label="Loại lịch" name="filter" defaultValue={filter}>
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
          <Link className="rb-light" href={"/portal?view=" + view}>
            Đặt lại
          </Link>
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
            <Link key={label} href={route(v, f) + (label === "Dự án đang mở" ? "#projects" : "")}>
              <span>{label}</span>
              <strong className={n && f === "late" ? "text-rose-600" : "text-zinc-900"}>{n}</strong>
            </Link>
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
            <Link
              key={id}
              href={route("overview", id)}
              aria-current={filter === id || (!id && filter === "active") ? "page" : undefined}
            >
              {label} <span>{count}</span>
            </Link>
          ))}
        </div>
      )}
      {view === "mine" && (
        <div className="flex gap-2 rb-switch">
          <Link href={route(view)} className={filter !== "done" ? "rb-primary" : "rb-light"}>
            Chưa xong
          </Link>
          <Link
            href={route(view, "done")}
            className={filter === "done" ? "rb-primary" : "rb-light"}
          >
            Đã xong
          </Link>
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
                  : "Lịch theo ngày"}{" "}
              · {items.length}
            </h2>
            {overview && (
              <Link className="rb-link" href={filter ? route(view) : route("calendar")}>
                {filter ? "Xem tất cả hạn" : "Mở lịch →"}
              </Link>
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
                    : "Chưa có lịch hoạt động."}
            </p>
          )}
          {items.map(({ date, task: t, project: p }) => {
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
                  <Link
                    className="block font-semibold hover:underline"
                    href={projectPath(p.id) + (t ? "#task-" + t.id : "")}
                  >
                    {t?.title ?? p.title}
                  </Link>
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
                  canEditTeam(viewer, p.team_id) && <TaskToggle task={t} />}
              </div>
            );
          })}
        </section>
      )}
      {(overview || view === "projects") && (
        <section id="projects" className={overview ? "rb-desktop" : ""}>
          <div className={"rb-row mb-3 " + (code ? "" : "rb-desktop")}>
            <h2>Dự án · {shown.length}</h2>
            {code && (
              <small>
                Đợt {code} · {tasks.length - open.length}/{tasks.length} việc hoàn tất
              </small>
            )}
          </div>
          {!shown.length && empty}
          <div className="grid gap-4 xl:grid-cols-2">
            {shown.map((p) => (
              <ProjectCard key={p.id} project={p} canEdit={canEditTeam(viewer, p.team_id)} />
            ))}
          </div>
        </section>
      )}
      {overview && (
        <Link className="rb-mobile rb-all-projects" href={route("projects")}>
          Xem {shown.length} dự án →
        </Link>
      )}
      {view === "docs" && (
        <section className="rb-panel">
          <h2>Tài liệu các dự án · {visibleDocs.length}</h2>
          {!visibleDocs.length && empty}
          {visibleDocs.map((d) => (
            <Link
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
            </Link>
          ))}
        </section>
      )}
      {view === "activity" && (
        <section className="rb-panel">
          <div className="rb-row">
            <h2>{filter === "all" ? "Nhật ký chung" : "Liên quan đến tôi"}</h2>
            <Link className="rb-link" href={route(view, filter === "all" ? "" : "all")}>
              {filter === "all" ? "Thông báo của tôi" : "Nhật ký chung"}
            </Link>
          </div>
          <small>Trong 100 thay đổi gần nhất của nhóm. Tải lại để nhận cập nhật.</small>
          {filter !== "all" && dueForMe.length > 0 && (
            <p className="my-3">
              <Link className="rb-link" href={route("mine")}>
                Có {dueForMe.length} việc của bạn quá hạn hoặc đến hạn trong 7 ngày tới →
              </Link>
            </p>
          )}
          {!events.length && empty}
          {events.map((e) => {
            const line =
              operations[e.operation] + " " + entities[e.entity] + " · " + e.project_title;
            return (
              <div key={e.id} className="rb-line">
                <div className="flex-1">
                  <small>
                    {raw.people.find((p) => p.id === e.actor_id)?.display_name ?? "Hệ thống"}
                  </small>
                  <p className="font-semibold">
                    {e.project_id ? (
                      <Link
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
                      </Link>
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
