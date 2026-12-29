import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { canEditTeam, getPortalViewer } from "@/lib/portal/auth";
import { assemblePortalDashboardData, fetchPortalRawCollections } from "@/lib/portal/queries";
import { partitionProjectsByStatus } from "@/lib/portal/work";
import { CreateProjectForm } from "@/components/portal/CreateProjectForm";
import { ProjectCard } from "@/components/portal/ProjectCard";

export const dynamic = "force-dynamic";

export default async function TeamProjectsPage({ params }: { params: Promise<{ slug: string }> }) {
  const [{ slug }, viewer] = await Promise.all([params, getPortalViewer()]);
  if (!viewer) return null;
  const raw = await fetchPortalRawCollections();
  const now = Date.now();
  const dashboard = assemblePortalDashboardData(viewer.teams, raw, slug, now);

  if (!dashboard.activeTeam) {
    notFound();
  }

  const team = dashboard.activeTeam;
  const canEdit = canEditTeam(viewer, team.id);
  const { active: activeProjects, done: doneProjects } = partitionProjectsByStatus(
    dashboard.projects,
  );

  return (
    <div className="space-y-6">
      <Link href="/portal" className="rb-link inline-flex items-center gap-1.5">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Tổng quan</span>
      </Link>

      <div className="rb-panel rb-row">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <span
              className="h-4 w-4 rounded-full border-2 border-zinc-900"
              style={{ backgroundColor: team.badge_color }}
            />
            <h1 className="font-display text-2xl font-extrabold text-zinc-900">{team.name}</h1>
          </div>
          <details>
            <summary className="rb-link cursor-pointer flex items-center">
              Xem thành viên và giới thiệu
            </summary>
            <div className="rb-actions mt-2">
              {raw.memberships
                .filter((m) => m.team_id === team.id)
                .map((m) => {
                  const person = raw.people.find((u) => u.id === m.user_id);
                  return person?.is_active ? (
                    <span
                      key={person.id}
                      className="rb-chip border-zinc-900/75 bg-[#fffdf7] text-zinc-900"
                    >
                      {person.member_code ? `${person.member_code} · ` : ""}
                      {person.display_name}
                      {m.team_role === "head" ? " · Trưởng Ban" : ""}
                    </span>
                  ) : null;
                })}
            </div>
            {team.description ? (
              <p className="mt-2 max-w-2xl text-sm text-zinc-600">{team.description}</p>
            ) : null}
          </details>
          <div className="pt-1">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border border-zinc-900/80 px-2.5 py-1 text-xs font-bold ${
                canEdit ? "bg-emerald-100 text-zinc-900" : "bg-[#fffdf7] text-zinc-700"
              }`}
            >
              {canEdit ? "Có quyền chỉnh sửa" : "Xem và góp ý"}
            </span>
          </div>
        </div>

        {canEdit ? <CreateProjectForm editableTeams={[team]} defaultTeamId={team.id} /> : null}
      </div>

      {dashboard.projects.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-zinc-900/30 bg-white p-8 text-center text-sm font-medium text-zinc-600">
          {team.name} chưa có dự án nào.
        </div>
      ) : (
        <>
          {activeProjects.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-zinc-900/30 bg-white p-6 text-center text-sm font-medium text-zinc-600">
              {team.name} hiện không có dự án đang mở. Xem các dự án đã hoàn thành bên dưới.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {activeProjects.map((project) => (
                <ProjectCard key={project.id} project={project} canEdit={canEdit} now={now} />
              ))}
            </div>
          )}
          {doneProjects.length > 0 && (
            <details className="rb-archive-details">
              <summary className="cursor-pointer font-display text-sm font-extrabold text-zinc-800">
                Dự án đã hoàn thành ({doneProjects.length})
              </summary>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {doneProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} canEdit={canEdit} now={now} />
                ))}
              </div>
            </details>
          )}
        </>
      )}
    </div>
  );
}
