import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye, Pencil } from "lucide-react";
import { canEditTeam, getPortalViewer } from "@/lib/portal/auth";
import {
  assemblePortalDashboardData,
  fetchPortalRawCollections,
} from "@/lib/portal/queries";
import { CreateProjectForm } from "@/components/portal/CreateProjectForm";
import { ProjectCard } from "@/components/portal/ProjectCard";

export const dynamic = "force-dynamic";

export default async function TeamProjectsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, viewer, raw] = await Promise.all([
    params,
    getPortalViewer(),
    fetchPortalRawCollections(),
  ]);
  const dashboard = assemblePortalDashboardData(viewer?.teams ?? [], raw, slug);

  if (!dashboard.activeTeam) {
    notFound();
  }

  const team = dashboard.activeTeam;
  const canEdit = canEditTeam(viewer, team.id);

  return (
    <div className="space-y-6">
      <Link
        href="/portal"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Tất cả các Ban</span>
      </Link>

      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <span
              className="h-3.5 w-3.5 rounded-full"
              style={{ backgroundColor: team.badge_color }}
            />
            <h1 className="font-display text-2xl font-bold text-slate-900">{team.name}</h1>
          </div>
          {team.description ? (
            <p className="max-w-2xl text-sm text-slate-600">{team.description}</p>
          ) : null}

          <div className="pt-1">
            <span
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
                canEdit ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
              }`}
            >
              {canEdit ? (
                <>
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Bạn có quyền tạo & chỉnh sửa Project trong Ban này</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Bạn đang xem chéo — Có thể đọc tài liệu và để lại Comment góp ý</span>
                </>
              )}
            </span>
          </div>
        </div>

        {canEdit ? (
          <CreateProjectForm editableTeams={[team]} defaultTeamId={team.id} />
        ) : null}
      </div>

      {dashboard.projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          {team.name} hiện chưa có Project nào.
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
