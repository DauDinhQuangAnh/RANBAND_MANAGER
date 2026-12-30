"use client";
import { useLayoutEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { DragDropContext, type DropResult } from "@hello-pangea/dnd";
import { Plus, X } from "lucide-react";
import { moveTask } from "@/app/actions/tasks";
import { TASK_STATUS_ORDER } from "@/lib/portal/format";
import { applyOptimisticTaskMove, groupTasksByStatus, resolveDropIndex } from "@/lib/portal/kanban";
import type { ProjectDetailView } from "@/lib/portal/queries";
import type { TaskStatus } from "@/types/database";
import { TaskDetailDialog } from "./TaskDetailDialog";
import { TaskList } from "./TaskList";
import { TaskColumn } from "./TaskColumn";
import { BoardToolbar, type BoardFilterState } from "./BoardToolbar";

interface BoardProps {
  detail: ProjectDetailView;
  now: number;
  canEdit: boolean;
  currentUserId: string;
  filters: BoardFilterState;
  onFiltersChange: (next: BoardFilterState) => void;
}

export function TaskKanbanBoard({
  detail,
  now,
  canEdit,
  currentUserId,
  filters,
  onFiltersChange,
}: BoardProps) {
  const { project, members } = detail;
  const editable = canEdit && project.status !== "done";
  const list = useSearchParams().get("layout") === "list";
  const { query, person, kind } = filters;
  const [dialog, setDialog] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const keyboardDrop = useRef<string | null>(null);
  const [tasks, preview] = useOptimistic(detail.tasks);
  // Saving temporarily disables the handles. Let keyboard users keep moving
  // the same card after either a successful save or a rollback.
  useLayoutEffect(() => {
    if (pending || !keyboardDrop.current) return;
    const card = document.getElementById("task-" + keyboardDrop.current);
    keyboardDrop.current = null;
    if (document.activeElement === document.body) {
      card?.querySelector<HTMLElement>(".rb-task-grip")?.focus();
    }
  }, [pending]);
  const selected = tasks.find((t) => t.id === dialog);
  const search = query.trim().toLocaleLowerCase("vi");
  const filtering = !!(search || person || kind);
  const columns = groupTasksByStatus(tasks);
  const visible = !filtering
    ? columns
    : groupTasksByStatus(
        tasks.filter(
          (t) =>
            (!search || t.title.toLocaleLowerCase("vi").includes(search)) &&
            (!person || (person === "none" ? !t.assignee_id : person === t.assignee_id)) &&
            (!kind || kind === t.kind),
        ),
      );
  function move(taskId: string, targetStatus: TaskStatus, targetIndex: number) {
    if (!editable || pending) return;
    setError("");
    // React drops the preview when the action finishes. On success the
    // revalidated project includes every new rank/stamp, even after a rebalance.
    startTransition(async () => {
      preview(applyOptimisticTaskMove(tasks, taskId, targetStatus, targetIndex));
      try {
        const result = await moveTask({ projectId: project.id, taskId, targetStatus, targetIndex });
        if (!result.ok) setError(result.message);
      } catch {
        setError("Không xác nhận được vị trí mới. Hãy tải lại bảng để kiểm tra.");
      }
    });
  }

  function onDragEnd({ source, destination, draggableId, mode }: DropResult) {
    setDragging(false);
    if (!destination) return;
    const status = destination.droppableId as TaskStatus;
    const sameColumn = source.droppableId === status;
    if (sameColumn && source.index === destination.index) return;
    if (mode === "SNAP") keyboardDrop.current = draggableId;
    move(
      draggableId,
      status,
      resolveDropIndex(columns[status], visible[status], destination.index, sameColumn, filtering),
    );
  }

  return (
    <section aria-label="Công việc dự án" className="rb-kanban">
      <BoardToolbar
        filters={filters}
        onFiltersChange={onFiltersChange}
        currentUserId={currentUserId}
        members={members}
        tasks={tasks}
        list={list}
        dragging={dragging}
        editable={editable}
        filtering={filtering}
      />
      {!canEdit && <p className="rb-board-notice">Bạn đang ở chế độ xem và góp ý</p>}
      {project.status === "done" && (
        <p className="rb-board-notice">
          Dự án đã đóng. Mở lại dự án trước khi chỉnh sửa công việc.
        </p>
      )}
      {error && (
        <div className="rb-undo">
          <span role="alert">{error}</span>
          <button
            type="button"
            className="rb-light"
            aria-label="Đóng thông báo"
            onClick={() => setError("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
      <span className="sr-only" role="status">
        {pending ? "Đang lưu vị trí thẻ…" : ""}
      </span>
      {list ? (
        <section className="rb-panel" inert={pending} aria-busy={pending}>
          <div className="rb-row">
            <h2>Danh sách công việc</h2>
            {editable && (
              <button type="button" className="rb-primary" onClick={() => setDialog("new")}>
                <Plus size={16} /> Thêm việc
              </button>
            )}
          </div>
          <TaskList
            tasks={TASK_STATUS_ORDER.flatMap((status) => visible[status])}
            now={now}
            canEdit={editable}
            onOpen={setDialog}
          />
        </section>
      ) : (
        <DragDropContext
          dragHandleUsageInstructions="Nhấn phím cách để nhấc thẻ, dùng phím mũi tên để di chuyển, phím cách để thả hoặc Escape để hủy."
          onDragStart={() => setDragging(true)}
          onDragEnd={onDragEnd}
        >
          <div
            className="rb-kanban-scroll"
            data-dragging={dragging}
            aria-busy={pending}
            inert={pending}
          >
            {TASK_STATUS_ORDER.map((status) => (
              <TaskColumn
                key={status}
                status={status}
                tasks={visible[status]}
                projectId={project.id}
                members={members}
                now={now}
                editable={editable}
                pending={pending}
                onOpen={setDialog}
              />
            ))}
          </div>
        </DragDropContext>
      )}
      {(selected || (dialog === "new" && editable)) && (
        <TaskDetailDialog
          projectId={project.id}
          task={selected}
          members={members}
          canEdit={editable}
          onClose={() => setDialog(null)}
          onMove={
            selected ? (status) => move(selected.id, status, columns[status].length) : undefined
          }
        />
      )}
    </section>
  );
}
