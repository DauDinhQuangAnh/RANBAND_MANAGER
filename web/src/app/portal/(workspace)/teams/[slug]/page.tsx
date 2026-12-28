import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { canEditTeam, getPortalViewer } from "@/lib/portal/auth";
import { assemblePortalDashboardData, fetchPortalRawCollections } from "@/lib/portal/queries";
import { CreateProjectForm } from "@/components/portal/CreateProjectForm";
import { ProjectCard } from "@/components/portal/ProjectCard";

export const dynamic = "force-dynamic";

export default async function TeamProjectsPage({ params }: { params: Promise<{ slug: string }> }) {
  const [{ slug }, viewer] = await Promise.all([params, getPortalViewer()]);
  if (!viewer) return null;
  const raw = await fetchPortalRawCollections();
  const dashboard = assemblePortalDashboardData(viewer.teams, raw, slug);

  if (!dashboard.activeTeam) {
    notFound();
  }

  const team = dashboard.activeTeam;
  const canEdit = canEditTeam(viewer, team.id);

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
              className="h-3.5 w-3.5 rounded-full"
              style={{ backgroundColor: team.badge_color }}
            />
            <h1 className="font-display text-2xl font-bold text-slate-900">{team.name}</h1>
          </div>
          <details>
            <summary className="rb-link cursor-pointer flex items-center">
              Xem thành viên và giới thiệu
            </summary>
            <div className="rb-actions">
              {raw.memberships
                .filter((m) => m.team_id === team.id)
                .map((m) => {
                  const person = raw.people.find((u) => u.id === m.user_id);
                  return person?.is_active ? (
                    <span
                      key={person.id}
                      className="rb-chip border-teal-100 bg-teal-50 text-teal-900"
                    >
                      {person.display_name}
                      {m.team_role === "head" ? " · Trưởng Ban" : ""}
                    </span>
                  ) : null;
                })}
            </div>
            {team.description ? (
              <p className="max-w-2xl text-sm text-slate-600">{team.description}</p>
            ) : null}
          </details>
          <div className="pt-1">
            <span
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
                canEdit ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
              }`}
            >
              {canEdit ? "Có quyền chỉnh sửa" : "Xem và góp ý"}
            </span>
          </div>
        </div>

        {canEdit ? <CreateProjectForm editableTeams={[team]} defaultTeamId={team.id} /> : null}
      </div>

      {dashboard.projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          {team.name} chưa có dự án nào.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {dashboard.projects.map((project) => (
            <ProjectCard key={project.id} project={project} canEdit={canEdit} />
          ))}
        </div>
      )}
    </div>
  );
}
