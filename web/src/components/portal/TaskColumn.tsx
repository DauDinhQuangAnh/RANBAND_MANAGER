import { useRef, useState } from "react";
import { Draggable, Droppable } from "@hello-pangea/dnd";
import { Plus } from "lucide-react";
import { TASK_STATUS_META } from "@/lib/portal/format";
import type { ProjectDetailView } from "@/lib/portal/queries";
import type { TaskStatus } from "@/types/database";
import { TaskCard } from "./TaskCard";
import { TaskQuickAdd } from "./TaskQuickAdd";

type Task = ProjectDetailView["tasks"][number];

export function TaskColumn({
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
