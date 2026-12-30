"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Trash2, X } from "lucide-react";
import { removeItem } from "@/app/actions/projects";
import { saveTask } from "@/app/actions/tasks";
import {
  formatDateTimeVN,
  TASK_KIND,
  TASK_STATUS_META,
  TASK_STATUS_ORDER,
  toDatetimeLocalInput,
} from "@/lib/portal/format";
import type { ProjectDetailView } from "@/lib/portal/queries";
import type { Person } from "@/lib/portal/work";
import type { TaskStatus } from "@/types/database";
import { useConfirmation } from "./Confirmation";

type Task = ProjectDetailView["tasks"][number];

function personLabel(person: Person) {
  return person.display_name + (person.member_code ? " · " + person.member_code : "");
}

export function TaskAssignee({ members, task }: { members: Person[]; task?: Task }) {
  return (
    <label>
      Người phụ trách
      <select name="assignee_id" defaultValue={task?.invalid ? "" : (task?.assignee_id ?? "")}>
        <option value="">Chưa giao</option>
        {members.map((person) => (
          <option key={person.id} value={person.id}>
            {personLabel(person)}
          </option>
        ))}
      </select>
      {task?.invalid && (
        <small>Người cũ không còn quyền cập nhật. Chọn người thay thế hoặc để trống.</small>
      )}
    </label>
  );
}

function TaskSummary({ task }: { task: Task }) {
  const status = TASK_STATUS_META[task.status];
  return (
    <div className="space-y-4">
      <div className="rb-actions">
        <span className={"rb-chip " + status.badgeClass}>{status.label}</span>
        <span>{TASK_KIND[task.kind]}</span>
      </div>
      <h3 className="text-lg font-bold">{task.title}</h3>
      <dl className="space-y-3">
        <div>
          <dt>Người phụ trách</dt>
          <dd>
            {task.assignee ? personLabel(task.assignee) : "Chưa giao"}
            {task.invalid && <strong className="text-orange-800"> · Cần giao lại</strong>}
          </dd>
        </div>
        <div>
          <dt>Hạn (giờ Việt Nam)</dt>
          <dd>{formatDateTimeVN(task.due_at) || "Chưa đặt hạn"}</dd>
        </div>
        <div>
          <dt>Mô tả chi tiết</dt>
          <dd className="whitespace-pre-wrap">{task.description || "Chưa có mô tả"}</dd>
        </div>
      </dl>
    </div>
  );
}

interface TaskDetailDialogProps {
  projectId: string;
  task?: Task;
  members: Person[];
  canEdit: boolean;
  onClose: () => void;
  onMove?: (status: TaskStatus) => void;
}

export function TaskDetailDialog({
  projectId,
  task,
  members,
  canEdit,
  onClose,
  onMove,
}: TaskDetailDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { ask, prompt } = useConfirmation();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const [kind, setKind] = useState(task?.kind ?? "task");
  // Keep the revision the user opened, even if a refresh brings in newer data.
  const [stamp] = useState(task?.updated_at);
  const quickMove = task && !task.invalid && !dirty && onMove;

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    if (!task) element.querySelector<HTMLInputElement>('[name="title"]')?.focus();
    return () => element.close();
  }, [task?.id]);

  async function dismiss() {
    if (pending) return;
    if (
      dirty &&
      !(await ask({
        kind: "discard",
        action: "Bỏ thay đổi",
        message: "Nội dung bạn vừa chỉnh sửa sẽ mất nếu đóng thẻ mà chưa lưu.",
      }))
    )
      return;
    onClose();
  }

  async function submit(data: FormData, deleting = false) {
    if (pending) return;
    if (
      deleting &&
      !(await ask({
        kind: "delete",
        action: "Xóa thẻ",
        subject: task?.title,
        message: "Thẻ này sẽ bị xóa khỏi dự án. Không thể hoàn tác.",
      }))
    )
      return;
    setPending(true);
    setError("");
    try {
      if (deleting && task) {
        data.set("table", "project_tasks");
        data.set("id", task.id);
      }
      const result = await (deleting ? removeItem(data) : saveTask(data));
      if (result.ok) onClose();
      else setError(result.message);
    } catch {
      setError("Không xác nhận được thay đổi. Tải lại để kiểm tra trước khi thử lại.");
    } finally {
      setPending(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      className="rb-dialog rb-task-dialog"
      aria-label={task ? "Chi tiết thẻ" : "Thêm thẻ"}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
    >
      <div className="rb-row mb-4">
        <h2>{task ? "Chi tiết thẻ" : "Thêm thẻ"}</h2>
        <button
          type="button"
          className="rb-light"
          aria-label="Đóng"
          onClick={dismiss}
          disabled={pending}
        >
          <X size={17} />
        </button>
      </div>
      {!canEdit ? (
        task && <TaskSummary task={task} />
      ) : (
        <form
          className="rb-form"
          onChange={() => setDirty(true)}
          onSubmit={(event) => {
            event.preventDefault();
            void submit(new FormData(event.currentTarget));
          }}
        >
          <input type="hidden" name="project_id" value={projectId} />
          {task && (
            <>
              <input type="hidden" name="task_id" value={task.id} />
              <input type="hidden" name="stamp" value={stamp} />
            </>
          )}
          <fieldset className="grid min-w-0 gap-3" disabled={pending}>
            <label>
              Cột tiến độ
              <select
                name="status"
                defaultValue={task?.status ?? "todo"}
                onChange={(event) => {
                  // A quick move must never discard a draft or bypass reassignment.
                  if (quickMove) {
                    quickMove(event.currentTarget.value as TaskStatus);
                    onClose();
                  }
                }}
              >
                {TASK_STATUS_ORDER.map((status) => (
                  <option key={status} value={status}>
                    {TASK_STATUS_META[status].label}
                  </option>
                ))}
              </select>
              {quickMove && <small>Đổi cột sẽ chuyển thẻ ngay.</small>}
            </label>
            <label>
              Tiêu đề
              <input name="title" required maxLength={200} defaultValue={task?.title} />
            </label>
            <TaskAssignee members={members} task={task} />
            <div className="rb-task-schedule">
              <label>
                Loại việc
                <select
                  name="kind"
                  value={kind}
                  onChange={(event) => setKind(event.target.value as Task["kind"])}
                >
                  {Object.entries(TASK_KIND).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Hạn (giờ Việt Nam){kind !== "task" && " *"}
                <input
                  type="datetime-local"
                  name="due_at"
                  required={kind !== "task"}
                  defaultValue={toDatetimeLocalInput(task?.due_at ?? null)}
                />
              </label>
            </div>
            <label>
              Mô tả chi tiết
              <textarea
                name="description"
                rows={4}
                maxLength={2000}
                defaultValue={task?.description}
              />
            </label>
          </fieldset>
          <div className="rb-task-footer">
            {error && (
              <p role="alert" className="text-sm text-rose-800">
                {error}
              </p>
            )}
            <div className="rb-row">
              {task && (
                <button
                  type="button"
                  className="rb-danger"
                  aria-haspopup="dialog"
                  disabled={pending}
                  onClick={(event) => void submit(new FormData(event.currentTarget.form!), true)}
                >
                  <Trash2 size={15} /> Xóa thẻ
                </button>
              )}
              <button type="submit" className="rb-primary" disabled={pending}>
                {pending ? "Đang lưu…" : task ? "Lưu thẻ" : "Thêm thẻ"}
              </button>
            </div>
          </div>
        </form>
      )}
      {prompt}
    </dialog>
  );
}
