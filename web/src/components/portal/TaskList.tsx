import {
  describeDeadline,
  formatDateTimeVN,
  TASK_KIND,
  TASK_STATUS_META,
} from "@/lib/portal/format";
import type { ProjectDetailView } from "@/lib/portal/queries";
import { TaskToggle } from "./Controls";

export function TaskList({
  tasks,
  now,
  canEdit,
  onOpen,
}: {
  tasks: ProjectDetailView["tasks"];
  now: number;
  canEdit: boolean;
  onOpen: (id: string) => void;
}) {
  if (!tasks.length) return <p className="rb-empty">Không có thẻ nào để hiển thị.</p>;
  return tasks.map((task) => {
    const status = TASK_STATUS_META[task.status];
    const deadline = describeDeadline(task.due_at, task.is_done ? "done" : "in_progress", now);
    return (
      <article className="rb-line rb-project-task" id={"task-" + task.id} key={task.id}>
        <button
          type="button"
          className="min-w-0 flex-1 text-left"
          aria-haspopup="dialog"
          onClick={() => onOpen(task.id)}
        >
          <small>
            {TASK_KIND[task.kind]} · {task.assignee?.display_name ?? "Chưa giao"}
          </small>
          <strong
            className={
              "block hover:underline " + (task.is_done ? "line-through text-zinc-500" : "")
            }
          >
            {task.title}
          </strong>
          {task.invalid && (
            <span className="text-xs text-orange-800">Cần giao lại cho thành viên có quyền.</span>
          )}
          <span className="rb-actions mt-2">
            <span
              className={
                "inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-bold " +
                status.badgeClass
              }
            >
              {status.label}
            </span>
            <span className={"rb-chip " + deadline.className}>{deadline.label}</span>
            {task.due_at && <small>{formatDateTimeVN(task.due_at)}</small>}
          </span>
        </button>
        {canEdit && (
          <div className="rb-actions">
            {!task.invalid && <TaskToggle task={task} />}
            <button
              type="button"
              className="rb-link px-2"
              onClick={() => onOpen(task.id)}
              aria-label={"Sửa " + task.title}
            >
              Sửa
            </button>
          </div>
        )}
      </article>
    );
  });
}
