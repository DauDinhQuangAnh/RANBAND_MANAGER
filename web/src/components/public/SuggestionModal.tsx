"use client";

import { useActionState, useEffect, useRef } from "react";
import { MapPin, Music, Send, Sparkles, X } from "lucide-react";
import { submitSuggestionAction } from "@/app/actions/public";

interface SuggestionModalProps {
  open: boolean;
  defaultCategory: "review_place" | "song_request";
  onClose: () => void;
}

function isPointerOutsideDialog(e: React.PointerEvent<HTMLDialogElement>, dialog: HTMLDialogElement) {
  const rect = dialog.getBoundingClientRect();
  return (
    e.clientX < rect.left ||
    e.clientX > rect.right ||
    e.clientY < rect.top ||
    e.clientY > rect.bottom
  );
}

function SuggestionForm({
  defaultCategory,
  onClose,
}: {
  defaultCategory: "review_place" | "song_request";
  onClose: () => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(submitSuggestionAction, null);

  useEffect(() => {
    if (state?.ok) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4 p-5">
      <p className="text-sm text-zinc-700">
        Chỉ tụi mình quán ăn/cà phê chill ở <strong>Đồng Nai</strong> để đi trải nghiệm, hoặc yêu
        cầu bài hát cho số <strong>Live Session</strong> sắp tới nhé!
      </p>

      <fieldset className="space-y-2">
        <legend className="text-xs font-bold uppercase tracking-wider text-zinc-700">
          Bạn muốn gửi kèo gì?
        </legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border-2 border-zinc-900 bg-white px-3 py-2.5 text-sm font-semibold has-[:checked]:bg-orange-100">
            <input
              type="radio"
              name="category"
              value="review_place"
              defaultChecked={defaultCategory === "review_place"}
              className="accent-orange-600"
            />
            <MapPin className="h-4 w-4 text-orange-600" aria-hidden="true" />
            <span>Chỉ chỗ đi chơi Đồng Nai</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border-2 border-zinc-900 bg-white px-3 py-2.5 text-sm font-semibold has-[:checked]:bg-emerald-100">
            <input
              type="radio"
              name="category"
              value="song_request"
              defaultChecked={defaultCategory === "song_request"}
              className="accent-emerald-600"
            />
            <Music className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <span>Yêu cầu bài Live Session</span>
          </label>
        </div>
      </fieldset>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="sender_name" className="mb-1 block text-xs font-bold text-zinc-800">
            Tên / Biệt danh của bạn
          </label>
          <input
            id="sender_name"
            name="sender_name"
            type="text"
            maxLength={80}
            placeholder="VD: Minh (Biên Hòa)"
            className="w-full rounded-xl border-2 border-zinc-900 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
        <div>
          <label htmlFor="location_hint" className="mb-1 block text-xs font-bold text-zinc-800">
            Khu vực / Ghi chú thêm
          </label>
          <input
            id="location_hint"
            name="location_hint"
            type="text"
            maxLength={120}
            placeholder="VD: Biên Hòa, Long Khánh..."
            className="w-full rounded-xl border-2 border-zinc-900 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

      <div>
        <label htmlFor="suggestion_content" className="mb-1 block text-xs font-bold text-zinc-800">
          Nội dung kèo <span className="text-rose-600">*</span>
        </label>
        <textarea
          id="suggestion_content"
          name="content"
          required
          minLength={3}
          maxLength={600}
          rows={3}
          placeholder="Tên quán + món nên thử, hoặc tên bài hát bạn muốn Rắn Band cover mộc..."
          className="w-full rounded-xl border-2 border-zinc-900 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
      </div>

      {state ? (
        <div
          role="status"
          className={`rounded-xl border-2 border-zinc-900 px-3.5 py-2.5 text-sm font-medium ${
            state.ok ? "bg-emerald-100 text-emerald-950" : "bg-amber-100 text-amber-950"
          }`}
        >
          {state.message}
        </div>
      ) : null}

      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border-2 border-zinc-900 bg-white px-4 py-2 text-sm font-bold text-zinc-800 hover:bg-zinc-100"
        >
          Đóng
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="indie-btn inline-flex items-center gap-2 rounded-xl bg-[#ff5722] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>{isPending ? "Đang gửi..." : "Gửi cho Rắn Band"}</span>
        </button>
      </div>
    </form>
  );
}

export function SuggestionModal({
  open,
  defaultCategory,
  onClose,
}: SuggestionModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      onClose={onClose}
      onPointerDown={(e) => {
        if ("closedBy" in HTMLDialogElement.prototype) return;
        const dialog = dialogRef.current;
        pressedOutsideRef.current = Boolean(dialog && isPointerOutsideDialog(e, dialog));
      }}
      onPointerUp={(e) => {
        if ("closedBy" in HTMLDialogElement.prototype) return;
        const dialog = dialogRef.current;
        if (pressedOutsideRef.current && dialog && isPointerOutsideDialog(e, dialog)) {
          onClose();
        }
        pressedOutsideRef.current = false;
      }}
      aria-labelledby="suggestion-modal-title"
      className="indie-dialog m-auto max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-2xl overflow-y-auto rounded-2xl border-2 border-zinc-900 bg-[#fffdf7] p-0 text-zinc-900 shadow-[6px_6px_0px_#18181b] sm:w-[calc(100%-3rem)]"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b-2 border-zinc-900 bg-[#facc15] px-4 py-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
          <h2 id="suggestion-modal-title" className="font-display text-lg font-extrabold">
            Gửi kèo cho Rắn Band
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng hộp thoại"
          className="flex size-11 shrink-0 items-center justify-center rounded-lg border-2 border-zinc-900 bg-white text-zinc-900 hover:bg-zinc-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {open ? <SuggestionForm key={defaultCategory} defaultCategory={defaultCategory} onClose={onClose} /> : null}
    </dialog>
  );
}
