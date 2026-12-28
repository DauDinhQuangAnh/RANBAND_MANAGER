"use client";

import { useActionState, useState } from "react";
import { Plus, X } from "lucide-react";
import { createProjectAction } from "@/app/actions/portal";
import type { TeamRow } from "@/types/database";

interface CreateProjectFormProps {
  editableTeams: TeamRow[];
  defaultTeamId?: string;
}

export function CreateProjectForm({
  editableTeams,
  defaultTeamId,
}: CreateProjectFormProps) {
  const [open, setOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(createProjectAction, null);

  if (editableTeams.length === 0) {
    return null;
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span>Tạo Project mới</span>
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-slate-300 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">Tạo Project mới cho Ban</h3>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Đóng biểu mẫu"
          className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form action={formAction} className="space-y-3.5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="new-project-team" className="mb-1 block text-xs font-semibold text-slate-700">
              Ban phụ trách *
            </label>
            <select
              id="new-project-team"
              name="team_id"
              defaultValue={defaultTeamId ?? editableTeams[0]?.id}
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            >
              {editableTeams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="new-project-deadline" className="mb-1 block text-xs font-semibold text-slate-700">
              Deadline (giờ VN)
            </label>
            <input
              id="new-project-deadline"
              name="deadline"
              type="datetime-local"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="new-project-title" className="mb-1 block text-xs font-semibold text-slate-700">
            Tên Project *
          </label>
          <input
            id="new-project-title"
            name="title"
            type="text"
            required
            minLength={2}
            maxLength={160}
            placeholder="VD: Project Truyền thông Giới thiệu Band (ver4)"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="new-project-summary" className="mb-1 block text-xs font-semibold text-slate-700">
            Mô tả ngắn mục tiêu
          </label>
          <textarea
            id="new-project-summary"
            name="summary"
            rows={2}
            placeholder="Tóm tắt phạm vi, kết quả mong đợi để các Ban khác dễ theo dõi và góp ý..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
        </div>

        <input type="hidden" name="status" value="in_progress" />

        {state && !state.ok ? (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {state.message}
          </p>
        ) : null}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {isPending ? "Đang tạo..." : "Lưu & Mở Project"}
          </button>
        </div>
      </form>
    </div>
  );
}
