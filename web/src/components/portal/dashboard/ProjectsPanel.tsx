import { partitionProjectsByStatus } from "@/lib/portal/work";
import { PortalLink } from "../NavFeedback";
import { ProjectCard } from "@/components/portal/ProjectCard";
import { type DashboardModel } from "@/lib/portal/dashboard";
import { EmptyResults } from "./EmptyResults";

export function ProjectsPanel({ model }: { model: DashboardModel }) {
  const { projects, filter, matching, code, now, tasks, open, overview, editableTeamIds, route } =
    model;
  const shown = projects.filter(
    (p) =>
      (filter !== "active" || p.status !== "done") &&
      matching([p.title, p.summary, p.work_code, p.team?.name].join(" ")),
  );
  const { active: activeProjects, done: doneProjects } = partitionProjectsByStatus(shown);
  function grid(list: typeof shown) {
    return (
      <div className="grid gap-4 xl:grid-cols-2">
        {list.map((p) => (
          <ProjectCard
            key={p.id}
            project={p}
            now={now}
            canEdit={editableTeamIds.includes(p.team_id)}
          />
        ))}
      </div>
    );
  }
  return (
    <>
      <section id="projects" className={overview ? "rb-desktop" : ""}>
        <div className={"rb-row mb-3 " + (code ? "" : "rb-desktop")}>
          <h2>Dự án đang hoạt động · {activeProjects.length}</h2>
          {code && (
            <small>
              Đợt {code} · {tasks.length - open.length}/{tasks.length} việc hoàn tất
            </small>
          )}
        </div>
        {!activeProjects.length && !doneProjects.length && <EmptyResults />}
        {!activeProjects.length && doneProjects.length > 0 && (
          <p className="py-4 text-sm text-zinc-600">
            Không có dự án đang mở phù hợp. Xem các dự án đã hoàn thành bên dưới.
          </p>
        )}
        {activeProjects.length > 0 && grid(activeProjects)}
        {doneProjects.length > 0 && (
          <details className="rb-archive-details mt-5">
            <summary className="cursor-pointer font-display text-sm font-extrabold text-zinc-800">
              Dự án đã hoàn thành ({doneProjects.length})
            </summary>
            {grid(doneProjects)}
          </details>
        )}
      </section>
      {overview && (
        <PortalLink className="rb-mobile rb-all-projects" href={route("projects")}>
          {activeProjects.length > 0
            ? `Xem ${activeProjects.length} dự án đang mở →`
            : `Xem ${shown.length} dự án →`}
        </PortalLink>
      )}
    </>
  );
}
