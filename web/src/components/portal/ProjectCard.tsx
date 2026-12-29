"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LinkFeedback } from "./NavFeedback";
import { Calendar, CheckSquare, Eye, MessageSquare, Pencil } from "lucide-react";
import { describeDeadline, formatDateTimeVN, PROJECT_STATUS_META } from "@/lib/portal/format";
import type { ProjectSummaryView } from "@/lib/portal/queries";

interface ProjectCardProps {
  project: ProjectSummaryView;
  canEdit: boolean;
  now: number;
}

const prefetched = new Set<string>();

export function ProjectCard({ project, canEdit, now }: ProjectCardProps) {
  const router = useRouter();
  const href = "/portal/projects/" + project.id;
  function warmProject() {
    if (prefetched.has(href)) return;
    prefetched.add(href);
    router.prefetch(href, { onInvalidate: () => prefetched.delete(href) });
  }
  const statusMeta = PROJECT_STATUS_META[project.status];
  const deadlineInfo = describeDeadline(project.deadline, project.status, now);
  const progressPct =
    project.taskTotal > 0 ? Math.round((project.taskDone / project.taskTotal) * 100) : 0;

  return (
    <Link
      href={href}
      prefetch={false}
      onMouseEnter={warmProject}
      onFocus={warmProject}
      className="rb-card group flex flex-col justify-between rounded-2xl border-2 border-zinc-900 bg-white p-5 shadow-[3px_3px_0px_#18181b] transition hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#18181b]"
    >
      <LinkFeedback />
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {project.team ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-900 bg-[#fffdf7] px-2.5 py-0.5 text-xs font-bold text-zinc-900">
                <span
                  className="h-2.5 w-2.5 rounded-full border border-zinc-900"
                  style={{ backgroundColor: project.team.badge_color }}
                />
                {project.team.name}
              </span>
            ) : null}
            <span
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-bold ${statusMeta.badgeClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
              {statusMeta.label}
            </span>
          </div>

          <span
            className={`rb-desktop inline-flex items-center gap-1 rounded-lg border border-zinc-900/75 px-2 py-0.5 text-[11px] font-bold ${
              canEdit ? "bg-emerald-100 text-zinc-900" : "bg-[#fffdf7] text-zinc-700"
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

        <h3 className="mt-3 font-display text-base font-extrabold leading-snug text-zinc-900 group-hover:text-[#ff5722]">
          {project.work_code ? (
            <span className="mr-2 inline-block rounded-md border border-zinc-900 bg-zinc-900 px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-[#facc15]">
              {project.work_code}
            </span>
          ) : null}
          {project.title}
        </h3>

        {project.summary ? (
          <p className="rb-desktop mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-600">
            {project.summary}
          </p>
        ) : null}
      </div>

      <div className="mt-4 space-y-3">
        {project.taskTotal > 0 ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-zinc-600">
              <span className="inline-flex items-center gap-1 font-semibold">
                <CheckSquare className="h-3.5 w-3.5 text-zinc-900" aria-hidden="true" />
                Tiến độ đầu việc
              </span>
              <span className="font-extrabold text-zinc-900">
                {project.taskDone}/{project.taskTotal} ({progressPct}%)
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full border border-zinc-900 bg-[#fffdf7]">
              <div
                className={`h-full rounded-full transition-all ${
                  progressPct === 100 ? "bg-emerald-500" : "bg-[#ff5722]"
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-semibold ${deadlineInfo.className}`}
          >
            <Calendar className="h-3 w-3" aria-hidden="true" />
            {project.deadline ? formatDateTimeVN(project.deadline) : deadlineInfo.label}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-zinc-600">
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            {project.commentCount} bình luận
          </span>
        </div>
      </div>
    </Link>
  );
}
