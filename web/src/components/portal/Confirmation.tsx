"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { LockKeyhole, Trash2, Undo2 } from "lucide-react";

export type Confirmation = {
  kind: "delete" | "lock" | "discard";
  action: string;
  subject?: string;
  message: string;
};

const icons = { delete: Trash2, lock: LockKeyhole, discard: Undo2 };

// Keep the prompt with its owner so closing the editor also removes its prompt.
export function useConfirmation() {
  const [request, setRequest] = useState<{
    options: Confirmation;
    resolve: (accepted: boolean) => void;
  }>();

  function ask(options: Confirmation) {
    return new Promise<boolean>((resolve) => setRequest({ options, resolve }));
  }

  const prompt = request && (
    <ConfirmationDialog
      {...request.options}
      finish={(accepted) => {
        setRequest(undefined);
        request.resolve(accepted);
      }}
    />
  );
  return { ask, prompt };
}

function ConfirmationDialog({
  kind,
  action,
  subject,
  message,
  finish,
}: Confirmation & { finish: (accepted: boolean) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const Icon = icons[kind];
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby={id}
      aria-describedby={id + "-message"}
      className="rb-dialog rb-confirm"
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        finish(false);
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        const { clientX: x, clientY: y } = event;
        if (x < box.left || x > box.right || y < box.top || y > box.bottom) finish(false);
      }}
    >
      <header className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 -rotate-6 place-items-center rounded-xl border-2 border-zinc-900 bg-[#facc15] shadow-[2px_2px_0_#18181b]">
          <Icon size={22} aria-hidden />
        </span>
        <h2 id={id}>{action}?</h2>
      </header>
      <div id={id + "-message"} className="my-5 space-y-2">
        {subject && <strong className="block break-words">{subject}</strong>}
        <p className="text-sm leading-relaxed text-zinc-700">{message}</p>
      </div>
      <footer className="flex flex-wrap justify-end gap-3">
        <button type="button" className="rb-light" onClick={() => finish(false)}>
          {kind === "discard" ? "Sửa tiếp" : "Hủy"}
        </button>
        <button type="button" className="rb-danger" onClick={() => finish(true)}>
          {action}
        </button>
      </footer>
    </dialog>
  );
}
