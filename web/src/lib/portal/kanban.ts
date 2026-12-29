import type { ProjectTaskRow, TaskStatus } from "@/types/database";
import { TASK_STATUS_ORDER } from "./format";

export function taskStatus(t: Pick<ProjectTaskRow, "status" | "is_done">): TaskStatus {
  return t.status ?? (t.is_done ? "done" : "todo");
}

export function groupTasksByStatus<T extends ProjectTaskRow>(tasks: readonly T[]) {
  const columns: Record<TaskStatus, T[]> = { todo: [], in_progress: [], review: [], done: [] };
  for (const task of tasks) columns[taskStatus(task)].push(task);
  // The RPC uses this same tie-breaker to resolve a drop index.
  for (const column of TASK_STATUS_ORDER) {
    columns[column].sort((a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id));
  }
  return columns;
}

// Use sparse positions for the preview. The refreshed project supplies canonical
// positions and timestamps after a concurrent edit or a column rebalance.
export function applyOptimisticTaskMove<T extends ProjectTaskRow>(
  tasks: readonly T[],
  taskId: string,
  targetStatus: TaskStatus,
  targetIndex: number,
): T[] {
  const task = tasks.find((t) => t.id === taskId);
  if (!task) return [...tasks];
  const columns = groupTasksByStatus(tasks.filter((t) => t.id !== taskId));
  const target = columns[targetStatus];
  const index = Math.max(0, Math.min(targetIndex, target.length));
  const prev = target[index - 1]?.sort_order;
  const next = target[index]?.sort_order;
  const step = 1024;
  let order: number | undefined;
  if (prev === undefined) order = next === undefined ? step : next - step;
  else if (next === undefined) order = prev + step;
  else if (next - prev >= 2) order = Math.trunc((prev + next) / 2);
  if (order === undefined || order < -2147483648 || order > 2147483647 - step) {
    target.forEach((item, i) => {
      target[i] = { ...item, sort_order: (i + 1) * step };
    });
    if (index === 0) order = 0;
    else if (index === target.length) order = (index + 1) * step;
    else order = index * step + step / 2;
  }
  target.splice(index, 0, {
    ...task,
    status: targetStatus,
    is_done: targetStatus === "done",
    sort_order: order,
  });
  return TASK_STATUS_ORDER.flatMap((status) => columns[status]);
}

// DnD indexes refer to visible cards. Within a column, replace the visible
// neighbor's slot. Cross-column filtered drops always follow all hidden cards.
export function resolveDropIndex(
  column: readonly { id: string }[],
  visible: readonly { id: string }[],
  index: number,
  sameColumn: boolean,
  filtering: boolean,
) {
  if (!filtering) return index;
  if (!sameColumn) return column.length;
  const slot = column.findIndex((task) => task.id === visible[index]?.id);
  return slot < 0 ? column.length : slot;
}
