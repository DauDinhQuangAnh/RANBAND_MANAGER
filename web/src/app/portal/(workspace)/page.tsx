import Link from "next/link";
import { AlertTriangle, CalendarClock, FolderKanban } from "lucide-react";
import { canEditTeam, getPortalViewer } from "@/lib/portal/auth";
import { describeDeadline } from "@/lib/portal/format";
import {
  assemblePortalDashboardData,
  fetchPortalRawCollections,
} from "@/lib/portal/queries";
import { CreateProjectForm } from "@/components/portal/CreateProjectForm";
import { ProjectCard } from "@/components/portal/ProjectCard";

export const dynamic = "force-dynamic";

export default async function PortalDashboardPage() {
  const [viewer, raw] = await Promise.all([
    getPortalViewer(),
    fetchPortalRawCollections(),
  ]);
  const dashboard = assemblePortalDashboardData(viewer?.teams ?? [], raw);

  const editableTeams = dashboard.teams.filter((t) => canEditTeam(viewer, t.id));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Tổng quan Deadline & Project
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Tất cả 12 thành viên đều xem được tiến độ và góp ý; thành viên trong Ban phụ trách sẽ
            cập nhật trực tiếp deadline và tài liệu.
          </p>
        </div>

        <CreateProjectForm editableTeams={editableTeams} />
      </div>

      {/* Upcoming Deadlines Banner (<= 7 days or overdue) */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <CalendarClock className="h-4 w-4 text-amber-600" aria-hidden="true" />
            Deadline sắp tới (trong 7 ngày) & Quá hạn
          </h2>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
            {dashboard.upcomingProjects.length} project
          </span>
        </div>

        {dashboard.upcomingProjects.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            Hiện không có Project nào quá hạn hoặc sắp đến hạn trong 7 ngày tới. Quá gọn!
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {dashboard.upcomingProjects.map((project) => {
              const dl = describeDeadline(project.deadline, project.status);
              return (
                <li key={project.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    {dl.urgency === "overdue" ? (
                      <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                    ) : null}
                    <Link
                      href={`/portal/projects/${project.id}`}
                      className="truncate text-sm font-semibold text-slate-900 hover:text-blue-700"
                    >
                      {project.title}
                    </Link>
                    {project.team ? (
                      <span className="hidden rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 sm:inline-block">
                        {project.team.name}
                      </span>
                    ) : null}
                  </div>
                  <span className={`rounded-md border px-2 py-0.5 text-xs ${dl.className}`}>
                    {dl.label}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Filter Pills theo Ban */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white">
          Tất cả ({dashboard.projects.length})
        </span>
        {dashboard.teams.map((team) => (
          <Link
            key={team.id}
            href={`/portal/teams/${team.slug}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-400"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: team.badge_color }}
            />
            {team.name}
          </Link>
        ))}
      </div>

      {/* Grid Projects */}
      {dashboard.projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <FolderKanban className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
          <p className="mt-2 text-sm font-semibold text-slate-700">Chưa có Project nào</p>
          <p className="mt-1 text-xs text-slate-500">
            Nhấn &quot;Tạo Project mới&quot; hoặc chạy file <code className="rounded bg-slate-100 px-1">seed.sql</code> để khởi tạo dữ liệu mẫu.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {dashboard.projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              canEdit={canEditTeam(viewer, project.team_id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
