"use client";
import { useState, useEffect, useRef, createContext, useContext, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Trash2, X, Ellipsis, SlidersHorizontal } from "lucide-react";
import { removeItem, toggleTask, type ActionState } from "@/app/actions/portal";
import type { ProjectTaskRow } from "@/types/database";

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
  confirm?: string;
  done?: (result: ActionState) => void;
  compact?: boolean;
  reset?: boolean;
  danger?: boolean;
}) {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<ActionState>();
  const router = useRouter();
  const dismissOptions = useContext(CloseOptions);
  return (
    <form
      aria-busy={pending}
      className={compact ? "inline-block" : "rb-form"}
      onSubmit={async (e) => {
        e.preventDefault();
        if (pending || (confirm && !window.confirm(confirm))) return;
        const form = e.currentTarget;
        setPending(true);
        setResult(undefined);
        try {
          const r = await action(new FormData(form));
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
        disabled={pending}
        className={danger ? "rb-danger" : compact ? "rb-light" : "rb-primary"}
      >
        {pending ? "Đang lưu…" : submit}
      </button>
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

export function Remove({
  table,
  item,
  projectId,
  label,
}: {
  table: string;
  item: { id: string; updated_at: string };
  projectId: string;
  label: string;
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
      confirm={"Xóa " + label + "? Không thể hoàn tác."}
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
