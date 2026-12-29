"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { saveTask } from "@/app/actions/portal";
import { TASK_STATUS_META } from "@/lib/portal/format";
import type { Person } from "@/lib/portal/work";
import type { TaskStatus } from "@/types/database";
import { TaskAssignee } from "./TaskDetailDialog";

interface TaskQuickAddProps {
  projectId: string;
  members: Person[];
  status: TaskStatus;
  disabled?: boolean;
  inlineOpen?: boolean;
  onClose?: () => void;
}

export function TaskQuickAdd({
  projectId,
  members,
  status,
  disabled,
  inlineOpen = false,
  onClose,
}: TaskQuickAddProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = inlineOpen || internalOpen;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLInputElement>(null);
  const resumeTyping = useRef(false);
  const label = TASK_STATUS_META[status].label;
  const busy = pending || disabled;

  // Wait until React has re-enabled the fieldset, even on a slow refresh.
  useLayoutEffect(() => {
    if (!busy && resumeTyping.current) {
      title.current?.focus();
      resumeTyping.current = false;
    }
  }, [busy]);

  function cancel() {
    if (busy) return;
    setError("");
    if (onClose) {
      onClose();
    } else {
      setInternalOpen(false);
      requestAnimationFrame(() => trigger.current?.focus());
    }
  }

  async function add(form: HTMLFormElement) {
    if (busy) return;
    const data = new FormData(form);
    setPending(true);
    setError("");
    try {
      const result = await saveTask(data);
      if (result.ok) {
        form.reset();
        resumeTyping.current = true;
      } else {
        setError(result.message);
      }
    } catch {
      setError("Không xác nhận được thẻ mới. Tải lại để kiểm tra trước khi thêm tiếp.");
    } finally {
      setPending(false);
    }
  }

  if (!open) {
    return (
      <button
        ref={trigger}
        type="button"
        className="rb-task-add"
        onClick={() => setInternalOpen(true)}
        disabled={disabled}
        aria-label={"Thêm thẻ vào " + label}
      >
        <Plus size={17} aria-hidden /> Thêm thẻ
      </button>
    );
  }

  return (
    <form
      className="rb-form rb-task-quick"
      aria-label={"Thêm thẻ vào " + label}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.nativeEvent.isComposing) cancel();
      }}
      onSubmit={(event) => {
        event.preventDefault();
        void add(event.currentTarget);
      }}
    >
      <input type="hidden" name="project_id" value={projectId} />
      <input type="hidden" name="status" value={status} />
      <input type="hidden" name="kind" value="task" />
      <fieldset disabled={busy} className="grid min-w-0 gap-2">
        <input
          ref={title}
          name="title"
          placeholder="Tiêu đề thẻ…"
          aria-label={"Tiêu đề thẻ mới ở " + label}
          required
          autoFocus
          autoComplete="off"
          maxLength={200}
        />
        <details>
          <summary>Giao việc và đặt hạn</summary>
          <TaskAssignee members={members} />
          <label>
            Hạn (giờ Việt Nam)
            <input type="datetime-local" name="due_at" />
          </label>
        </details>
        {error && (
          <p role="alert" className="text-sm text-rose-800">
            {error}
          </p>
        )}
        <div className="rb-actions">
          <button type="submit" className="rb-primary">
            {pending ? "Đang thêm…" : "Thêm"}
          </button>
          <button type="button" className="rb-light" onClick={cancel}>
            Hủy
          </button>
        </div>
      </fieldset>
    </form>
  );
}
