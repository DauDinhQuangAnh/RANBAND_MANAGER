"use client";

import { useEffect, useLayoutEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { DragDropContext, Draggable, Droppable, type DropResult } from "@hello-pangea/dnd";
import { Columns3, List, Plus, Search, SlidersHorizontal, UserRound, X } from "lucide-react";
import { moveTask } from "@/app/actions/portal";
import { TASK_KIND, TASK_STATUS_META, TASK_STATUS_ORDER } from "@/lib/portal/format";
import { applyOptimisticTaskMove, groupTasksByStatus, resolveDropIndex } from "@/lib/portal/kanban";
import type { ProjectDetailView } from "@/lib/portal/queries";
import type { TaskStatus } from "@/types/database";
import { Dialog } from "./Controls";
import { TaskCard } from "./TaskCard";
import { TaskDetailDialog } from "./TaskDetailDialog";
import { TaskQuickAdd } from "./TaskQuickAdd";
import { TaskList } from "./TaskList";

type Task = ProjectDetailView["tasks"][number];

export interface BoardFilterState {
  query: string;
  person: string;
  kind: string;
}

interface BoardProps {
  detail: ProjectDetailView;
  now: number;
  canEdit: boolean;
  currentUserId: string;
  filters?: BoardFilterState;
  onFiltersChange?: (next: BoardFilterState) => void;
}

function TaskColumn({
  status,
  tasks,
  projectId,
  members,
  now,
  editable,
  pending,
  onOpen,
}: {
  status: TaskStatus;
  tasks: Task[];
  projectId: string;
  members: ProjectDetailView["members"];
  now: number;
  editable: boolean;
  pending: boolean;
  onOpen: (id: string) => void;
}) {
  const meta = TASK_STATUS_META[status];
  const [adding, setAdding] = useState(false);
  const addButton = useRef<HTMLButtonElement>(null);

  return (
    <section className="rb-kanban-column" aria-labelledby={"column-" + status}>
      <header className={meta.badgeClass}>
        <span className={"rb-column-dot " + meta.dotClass} />
        <h2 id={"column-" + status}>{meta.label}</h2>
        <span className="rb-column-count">{tasks.length}</span>
        {editable && (
          <button
            ref={addButton}
            type="button"
            className="rb-column-add"
            disabled={pending}
            aria-expanded={adding}
            aria-label={"Thêm thẻ vào " + meta.label}
            title={"Thêm thẻ vào " + meta.label}
            onClick={() => setAdding((v) => !v)}
          >
            <Plus size={15} aria-hidden />
          </button>
        )}
      </header>
      {editable && adding && (
        <TaskQuickAdd
          projectId={projectId}
          status={status}
          members={members}
          disabled={pending}
          inlineOpen
          onClose={() => {
            setAdding(false);
            requestAnimationFrame(() => addButton.current?.focus());
          }}
        />
      )}
      <Droppable droppableId={status} isDropDisabled={!editable || pending}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="rb-dropzone"
            data-over={snapshot.isDraggingOver}
          >
            {!tasks.length && !snapshot.isDraggingOver && (
              <span className="rb-drop-hint">{editable ? "Kéo thẻ vào đây" : "Chưa có việc"}</span>
            )}
            {tasks.map((task, index) => (
              <Draggable
                key={task.id}
                draggableId={task.id}
                index={index}
                isDragDisabled={!editable || pending}
              >
                {(drag, state) => (
                  <div
                    id={"task-" + task.id}
                    ref={drag.innerRef}
                    {...drag.draggableProps}
                    className="rb-draggable"
                  >
                    <TaskCard
                      task={task}
                      now={now}
                      canEdit={editable}
                      dragging={state.isDragging}
                      dragHandleProps={drag.dragHandleProps}
                      onOpen={() => onOpen(task.id)}
                    />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
      {editable && !adding && tasks.length === 0 && (
        <button
          type="button"
          className="rb-task-add"
          disabled={pending}
          onClick={() => setAdding(true)}
          aria-label={"Thêm thẻ vào " + meta.label}
        >
          <Plus size={17} aria-hidden /> Thêm thẻ
        </button>
      )}
    </section>
  );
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
  const [localFilters, setLocalFilters] = useState<BoardFilterState>({
    query: "",
    person: "",
    kind: "",
  });
  const activeFilters = filters ?? localFilters;
  const { query, person, kind } = activeFilters;
  const setFilters = (patch: Partial<BoardFilterState>) => {
    const next = { ...activeFilters, ...patch };
    if (onFiltersChange) onFiltersChange(next);
    else setLocalFilters(next);
  };
  const [dialog, setDialog] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const keyboardDrop = useRef<string | null>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function searchShortcut(event: KeyboardEvent) {
      if (
        event.key !== "/" ||
        event.isComposing ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        dragging ||
        document.querySelector("dialog[open]") ||
        !searchInput.current?.getClientRects().length ||
        (event.target instanceof HTMLElement &&
          (event.target.isContentEditable || event.target.closest("input,textarea,select")))
      )
        return;
      event.preventDefault();
      searchInput.current.focus();
    }
    window.addEventListener("keydown", searchShortcut);
    return () => window.removeEventListener("keydown", searchShortcut);
  }, [dragging]);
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
  const secondaryFilterCount = (person ? 1 : 0) + (kind ? 1 : 0);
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
  const mine = person === currentUserId;
  const people = new Map(members.map((m) => [m.id, m]));
  for (const t of tasks) if (t.assignee) people.set(t.assignee.id, t.assignee);

  function changeLayout(layout: "board" | "list") {
    if ((layout === "list") === list) return;
    const url = new URL(window.location.href);
    url.searchParams.set("layout", layout);
    window.history.pushState(null, "", url);
  }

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
      <div className="rb-board-tools">
        <label className="rb-board-search" htmlFor="rb-board-search">
          <Search size={17} aria-hidden />
          <input
            id="rb-board-search"
            name="board_q"
            type="search"
            aria-label="Tìm theo tiêu đề thẻ"
            ref={searchInput}
            aria-keyshortcuts="/"
            placeholder="Tìm thẻ… (/)"
            value={query}
            onChange={(e) => setFilters({ query: e.target.value })}
          />
        </label>
        <div className="rb-board-inline-filters">
          <button
            type="button"
            className="rb-mine"
            aria-pressed={mine}
            onClick={() => setFilters({ person: mine ? "" : currentUserId })}
          >
            <UserRound size={16} aria-hidden /> Việc của tôi
          </button>
          <select
            name="board_person"
            aria-label="Lọc người phụ trách"
            value={person}
            onChange={(e) => setFilters({ person: e.target.value })}
          >
            <option value="">Người phụ trách</option>
            <option value="none">Chưa giao</option>
            {!people.has(currentUserId) && <option value={currentUserId}>Việc của tôi</option>}
            {Array.from(people.values(), (m) => (
              <option key={m.id} value={m.id}>
                {m.display_name} · {m.member_code}
              </option>
            ))}
          </select>
          <select
            name="board_kind"
            aria-label="Lọc loại việc"
            value={kind}
            onChange={(e) => setFilters({ kind: e.target.value })}
          >
            <option value="">Loại việc</option>
            {Object.entries(TASK_KIND).map(([id, label]) => (
              <option value={id} key={id}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="rb-board-mobile-filter">
          <Dialog
            title="Lọc bảng công việc"
            highlight={secondaryFilterCount > 0}
            label={
              <>
                <SlidersHorizontal size={16} aria-hidden />
                {secondaryFilterCount > 0 ? `Lọc (${secondaryFilterCount})` : "Lọc"}
              </>
            }
          >
            {(close) => (
              <div className="rb-form grid gap-3">
                <button
                  type="button"
                  className={mine ? "rb-primary w-full" : "rb-light w-full"}
                  aria-pressed={mine}
                  onClick={() => setFilters({ person: mine ? "" : currentUserId })}
                >
                  <UserRound size={16} aria-hidden /> Việc của tôi
                </button>
                <label>
                  Người phụ trách
                  <select
                    name="board_person_mobile"
                    value={person}
                    onChange={(e) => setFilters({ person: e.target.value })}
                  >
                    <option value="">Tất cả thành viên</option>
                    <option value="none">Chưa giao</option>
                    {!people.has(currentUserId) && (
                      <option value={currentUserId}>Việc của tôi</option>
                    )}
                    {Array.from(people.values(), (m) => (
                      <option key={m.id} value={m.id}>
                        {m.display_name} · {m.member_code}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Loại việc
                  <select
                    name="board_kind_mobile"
                    value={kind}
                    onChange={(e) => setFilters({ kind: e.target.value })}
                  >
                    <option value="">Tất cả loại việc</option>
                    {Object.entries(TASK_KIND).map(([id, label]) => (
                      <option value={id} key={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="rb-actions pt-1">
                  <button type="button" className="rb-primary flex-1" onClick={close}>
                    Áp dụng
                  </button>
                  {filtering && (
                    <button
                      type="button"
                      className="rb-light"
                      onClick={() => {
                        setFilters({ query: "", person: "", kind: "" });
                        close();
                      }}
                    >
                      Xóa lọc
                    </button>
                  )}
                </div>
              </div>
            )}
          </Dialog>
        </div>
        <div className="rb-layout-choice" role="group" aria-label="Chế độ xem">
          <button type="button" aria-pressed={!list} onClick={() => changeLayout("board")}>
            <Columns3 size={16} aria-hidden /> Bảng Kanban
          </button>
          <button type="button" aria-pressed={list} onClick={() => changeLayout("list")}>
            <List size={16} aria-hidden /> Danh sách
          </button>
        </div>
      </div>
      {filtering && (
        <div className="rb-row">
          <small>
            {!list && editable
              ? "Đang bật bộ lọc — kéo thẻ sang cột khác sẽ xếp vào cuối cột"
              : "Đang bật bộ lọc"}
          </small>
          <button
            type="button"
            className="rb-link"
            onClick={() => setFilters({ query: "", person: "", kind: "" })}
          >
            Xóa bộ lọc
          </button>
        </div>
      )}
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
