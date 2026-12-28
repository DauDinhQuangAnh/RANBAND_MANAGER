import Link from "next/link";
import { Calendar, CheckSquare, Eye, MessageSquare, Pencil } from "lucide-react";
import { describeDeadline, formatDateTimeVN, PROJECT_STATUS_META } from "@/lib/portal/format";
import type { ProjectSummaryView } from "@/lib/portal/queries";

interface ProjectCardProps {
  project: ProjectSummaryView;
  canEdit: boolean;
}

export function ProjectCard({ project, canEdit }: ProjectCardProps) {
  const statusMeta = PROJECT_STATUS_META[project.status];
  const deadlineInfo = describeDeadline(project.deadline, project.status);
  const progressPct =
    project.taskTotal > 0 ? Math.round((project.taskDone / project.taskTotal) * 100) : 0;

  return (
    <Link
      href={`/portal/projects/${project.id}`}
      className="rb-card group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition hover:border-slate-400 hover:shadow-sm"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {project.team ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: project.team.badge_color }}
                />
                {project.team.name}
              </span>
            ) : null}
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusMeta.badgeClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
              {statusMeta.label}
            </span>
          </div>

          <span
            className={`rb-desktop inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
              canEdit ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
            }`}
          >
            {canEdit ? (
              <>
                <Pencil className="h-3 w-3" aria-hidden="true" />
                <span>Được sửa</span>
              </>
            ) : (
              <>
                <Eye className="h-3 w-3" aria-hidden="true" />
                <span>Xem & góp ý</span>
              </>
            )}
          </span>
        </div>

        <h3 className="mt-3 text-base font-bold text-slate-900 group-hover:text-blue-700">
          {project.work_code && <span className="mr-2 text-teal-700">{project.work_code}</span>}
          {project.title}
        </h3>

        {project.summary ? (
          <p className="rb-desktop mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
            {project.summary}
          </p>
        ) : null}
      </div>

      <div className="mt-3 space-y-3">
        {project.taskTotal > 0 ? (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                Tiến độ đầu việc
              </span>
              <span className="font-semibold text-slate-700">
                {project.taskDone}/{project.taskTotal} ({progressPct}%)
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-teal-700 transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 ${deadlineInfo.className}`}
          >
            <Calendar className="h-3 w-3" aria-hidden="true" />
            {project.deadline ? formatDateTimeVN(project.deadline) : deadlineInfo.label}
          </span>
          <span className="inline-flex items-center gap-1 text-slate-500">
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            {project.commentCount} bình luận
          </span>
        </div>
      </div>
    </Link>
  );
}
