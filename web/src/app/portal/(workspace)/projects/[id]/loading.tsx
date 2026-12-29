import "@/styles/kanban.css";
import { PortalSkeleton, CardFrame } from "@/components/portal/PortalSkeleton";
import { TASK_STATUS_META, TASK_STATUS_ORDER } from "@/lib/portal/format";

export default function ProjectLoading() {
  return (
    <PortalSkeleton label="Đang tải bảng công việc">
      <CardFrame />
      <div aria-hidden className="flex max-w-lg gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-11 flex-1 rounded-xl bg-zinc-900/10 first:bg-yellow-200" />
        ))}
      </div>
      <div aria-hidden className="rb-kanban-scope rb-kanban-scroll">
        {TASK_STATUS_ORDER.map((status, i) => (
          <div className="rb-kanban-column space-y-3" key={status}>
            <header className={TASK_STATUS_META[status].badgeClass}>
              <h2>{TASK_STATUS_META[status].label}</h2>
            </header>
            <CardFrame />
            <CardFrame />
            {i < 2 && <CardFrame />}
          </div>
        ))}
      </div>
    </PortalSkeleton>
  );
}
