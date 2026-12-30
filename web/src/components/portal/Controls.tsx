"use client";
import { useState, useEffect, useRef, createContext, useContext, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Trash2, X, Ellipsis, SlidersHorizontal } from "lucide-react";
import { removeItem } from "@/app/actions/projects";
import { toggleTask } from "@/app/actions/tasks";
import { type ActionState } from "@/app/actions/shared";
import type { ProjectTaskRow } from "@/types/database";
import { useConfirmation, type Confirmation } from "./Confirmation";

const CloseOptions = createContext<(() => void) | null>(null);
export function Form({
  action,
  children,
  submit,
  confirm,
  done,
  compact = false,
  reset = false,
  danger = false,
}: {
  action: (data: FormData) => Promise<ActionState>;
  children: ReactNode;
  submit: ReactNode;
  confirm?: Confirmation;
  done?: (result: ActionState) => void;
  compact?: boolean;
  reset?: boolean;
  danger?: boolean;
}) {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<ActionState>();
  const router = useRouter();
  const dismissOptions = useContext(CloseOptions);
  const { ask, prompt } = useConfirmation();
  return (
    <form
      aria-busy={pending}
      className={compact ? "inline-block" : "rb-form"}
      onSubmit={async (e) => {
        e.preventDefault();
        if (pending) return;
        const form = e.currentTarget;
        const data = new FormData(form);
        if (confirm && !(await ask(confirm))) return;
        setPending(true);
        setResult(undefined);
        try {
          const r = await action(data);
          setResult(r);
          if (r.ok) {
            if (reset) form.reset();
            done?.(r);
            dismissOptions?.();
            if (r.path) router.push(r.path);
          }
        } catch {
          setResult({
            ok: false,
            message: "Không xác nhận được thay đổi. Tải lại để kiểm tra trước khi thử lại.",
          });
        } finally {
          setPending(false);
        }
      }}
    >
      <fieldset disabled={pending} className={compact ? "contents" : "grid min-w-0 gap-3"}>
        {children}
      </fieldset>
      <button
        type="submit"
        aria-haspopup={confirm ? "dialog" : undefined}
        disabled={pending}
        className={danger ? "rb-danger" : compact ? "rb-light" : "rb-primary"}
      >
        {pending ? "Đang lưu…" : submit}
      </button>
      {prompt}
      {result && (!result.ok || !compact) && (
        <p
          role={result.ok ? "status" : "alert"}
          className={result.ok ? "mt-1 text-xs text-emerald-700" : "mt-1 text-xs text-red-700"}
        >
          {result.message}
        </p>
      )}
    </form>
  );
}

export function Dialog({
  label,
  title,
  children,
  primary = false,
  highlight = false,
}: {
  label: ReactNode;
  title: string;
  children: (close: () => void) => ReactNode;
  primary?: boolean;
  highlight?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={primary ? "rb-primary" : "rb-light"}
        aria-haspopup="dialog"
        aria-current={highlight ? "page" : undefined}
        onClick={() => {
          setOpen(true);
          ref.current?.showModal();
        }}
      >
        {label}
      </button>
      <dialog
        ref={ref}
        className="rb-dialog"
        aria-label={title}
        onClick={(e) => {
          if (e.target === e.currentTarget && !e.currentTarget.querySelector("form.rb-form")) {
            const box = e.currentTarget.getBoundingClientRect();
            if (
              e.clientY < box.top ||
              e.clientY > box.bottom ||
              e.clientX < box.left ||
              e.clientX > box.right
            )
              e.currentTarget.close();
          }
        }}
        onClose={() => setOpen(false)}
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="font-bold text-lg">{title}</h2>
          <button
            type="button"
            className="rb-light"
            aria-label="Đóng"
            onClick={() => ref.current?.close()}
          >
            <X size={16} />
          </button>
        </div>
        {open && children(() => ref.current?.close())}
      </dialog>
    </>
  );
}

const removal = {
  projects: {
    action: "Xóa dự án",
    message: "Toàn bộ công việc, tài liệu và thảo luận trong dự án sẽ bị xóa. Không thể hoàn tác.",
  },
  project_docs: {
    action: "Xóa tài liệu",
    message: "Tài liệu và tất cả phiên bản trước sẽ bị xóa. Không thể hoàn tác.",
  },
  project_comments: {
    action: "Xóa bình luận",
    message: "Bình luận này sẽ bị xóa khỏi cuộc thảo luận. Không thể hoàn tác.",
  },
};

export function Remove({
  table,
  item,
  projectId,
}: {
  table: keyof typeof removal;
  item: { id: string; updated_at: string; title?: string };
  projectId: string;
}) {
  return (
    <Form
      compact
      danger
      action={removeItem}
      submit={
        <>
          <Trash2 size={13} /> Xóa
        </>
      }
      confirm={{ kind: "delete", subject: item.title, ...removal[table] }}
    >
      <input type="hidden" name="id" value={item.id} />
      <input type="hidden" name="project_id" value={projectId} />
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="stamp" value={item.updated_at} />
    </Form>
  );
}
type ToggleTask = Pick<ProjectTaskRow, "id" | "project_id" | "is_done" | "title" | "updated_at">;
type Undo = { task: ToggleTask; stamp: string };
const ShowUndo = createContext<(value: Undo) => void>(() => {});
export function TaskFeedback({ children }: { children: ReactNode }) {
  const [undo, setUndo] = useState<Undo>();
  useEffect(() => {
    if (!undo) return;
    const timer = setTimeout(() => setUndo(undefined), 8000);
    return () => clearTimeout(timer);
  }, [undo]);
  return (
    <ShowUndo.Provider value={setUndo}>
      {children}
      {undo && (
        <div className="rb-undo" key={undo.task.id + undo.stamp}>
          <span role="status" className="line-clamp-2">
            {undo.task.is_done ? "Đã mở lại" : "Đã xong"} · {undo.task.title}
          </span>
          <Form compact action={toggleTask} submit="Hoàn tác" done={() => setUndo(undefined)}>
            <input type="hidden" name="project_id" value={undo.task.project_id} />
            <input type="hidden" name="task_id" value={undo.task.id} />
            <input type="hidden" name="stamp" value={undo.stamp} />
            <input type="hidden" name="next_done" value={String(undo.task.is_done)} />
          </Form>
        </div>
      )}
    </ShowUndo.Provider>
  );
}
export function TaskToggle({ task }: { task: ToggleTask }) {
  const show = useContext(ShowUndo);
  return (
    <Form
      compact
      action={toggleTask}
      done={(r) => {
        if (r.stamp) show({ task, stamp: r.stamp });
      }}
      submit={task.is_done ? "Mở lại" : "✓ Xong"}
    >
      <input type="hidden" name="project_id" value={task.project_id} />
      <input type="hidden" name="task_id" value={task.id} />
      <input type="hidden" name="stamp" value={task.updated_at} />
      <input type="hidden" name="next_done" value={String(!task.is_done)} />
    </Form>
  );
}

export function MoreActions({ children, title }: { children: ReactNode; title: string }) {
  return (
    <div className="rb-more">
      <div className="rb-actions rb-desktop">{children}</div>
      <div className="rb-mobile">
        <Dialog
          title={title}
          label={
            <>
              <Ellipsis size={20} />
              <span className="sr-only">Tùy chọn {title}</span>
            </>
          }
        >
          {(close) => (
            <CloseOptions.Provider value={close}>
              <div className="rb-options">{children}</div>
            </CloseOptions.Provider>
          )}
        </Dialog>
      </div>
    </div>
  );
}
export function Filters({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <div className="rb-filter-area">
      <div className="rb-desktop">{children}</div>
      <div className="rb-mobile">
        <Dialog
          title="Tìm và lọc"
          label={
            <>
              <SlidersHorizontal size={18} />
              {active ? "Đang lọc" : "Lọc"}
            </>
          }
          highlight={active}
        >
          {(close) => (
            <div
              onClick={(e) => {
                if ((e.target as Element).closest("a")) close();
              }}
            >
              {children}
            </div>
          )}
        </Dialog>
      </div>
    </div>
  );
}
