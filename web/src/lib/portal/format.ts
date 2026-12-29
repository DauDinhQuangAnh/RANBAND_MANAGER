import type { DocType, ProjectStatus, TaskStatus } from "@/types/database";

type StatusMeta = { label: string; badgeClass: string; dotClass: string };

export const PROJECT_STATUS_META: Record<ProjectStatus, StatusMeta> = {
  planned: {
    label: "Dự kiến",
    badgeClass: "bg-[#fffdf7] text-zinc-800 border-zinc-900/75",
    dotClass: "bg-zinc-500",
  },
  in_progress: {
    label: "Đang làm",
    badgeClass: "bg-sky-100 text-zinc-900 border-zinc-900/80",
    dotClass: "bg-sky-500",
  },
  review: {
    label: "Chờ duyệt",
    badgeClass: "bg-[#fef08a] text-zinc-900 border-zinc-900/80",
    dotClass: "bg-[#ff5722]",
  },
  done: {
    label: "Hoàn thành",
    badgeClass: "bg-emerald-100 text-zinc-900 border-zinc-900/80",
    dotClass: "bg-emerald-600",
  },
};

export const TASK_STATUS_ORDER: readonly TaskStatus[] = ["todo", "in_progress", "review", "done"];

export const TASK_STATUS_META: Record<TaskStatus, StatusMeta> = {
  todo: { ...PROJECT_STATUS_META.planned, label: "Cần làm" },
  in_progress: PROJECT_STATUS_META.in_progress,
  review: PROJECT_STATUS_META.review,
  done: PROJECT_STATUS_META.done,
};

export const DOC_TYPE_LABEL: Record<DocType, string> = {
  note: "Ghi chú",
  link: "Liên kết",
  script: "Kịch bản",
};

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDateVN(iso: string | null): string {
  if (!iso) return "Chưa đặt hạn";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Ngày không hợp lệ";
  return dateFormatter.format(d);
}

export function formatDateTimeVN(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return dateTimeFormatter.format(d);
}

export function toDatetimeLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  // Chuyển sang giờ Việt Nam (UTC+7) để điền vào input datetime-local
  const vnDate = new Date(d.getTime() + 7 * 60 * 60 * 1000);
  return vnDate.toISOString().slice(0, 16);
}

export function parseVietnamDatetimeInput(raw: string | null): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(trimmed)) return null;
  const parsed = new Date(trimmed + ":00+07:00");
  if (!Number.isFinite(parsed.getTime()) || toDatetimeLocalInput(parsed.toISOString()) !== trimmed)
    return null;
  return parsed.toISOString();
}

export const TASK_KIND = {
  task: "Công việc",
  meeting: "Họp",
  rehearsal: "Tập nhạc",
  shoot: "Quay",
  publish: "Đăng bài",
} as const;
export function isWithinWeek(iso: string | null, now: number) {
  return !!iso && Date.parse(iso) <= now + 7 * 86400000;
}

export type DeadlineUrgency = "done" | "none" | "overdue" | "urgent" | "soon" | "normal";

export function describeDeadline(
  iso: string | null,
  status: ProjectStatus,
  now = Date.now(),
): { urgency: DeadlineUrgency; label: string; className: string } {
  if (status === "done") {
    return {
      urgency: "done",
      label: "Đã hoàn thành",
      className: "text-emerald-900 bg-emerald-100 border-zinc-900/75",
    };
  }
  if (!iso) {
    return {
      urgency: "none",
      label: "Chưa đặt deadline",
      className: "text-zinc-700 bg-[#fffdf7] border-zinc-900/45",
    };
  }

  const diffMs = new Date(iso).getTime() - now;
  const hours = Math.abs(diffMs) / 3600000;
  const minutes = Math.max(1, Math.ceil(Math.abs(diffMs) / 60000));
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffMs < 0) {
    const late =
      hours < 1
        ? minutes + " phút"
        : hours < 24
          ? Math.floor(hours) + " giờ"
          : Math.floor(hours / 24) + " ngày";
    return {
      urgency: "overdue",
      label: `Quá hạn ${late}`,
      className: "text-rose-900 bg-rose-100 border-rose-700 font-bold",
    };
  }

  if (hours <= 48) {
    return {
      urgency: "urgent",
      label:
        diffMs === 0
          ? "Đến hạn"
          : hours < 2
            ? "Còn " + minutes + " phút"
            : "Còn " + Math.floor(hours) + " giờ",
      className: "text-zinc-900 bg-[#fef08a] border-zinc-900 font-bold",
    };
  }

  if (diffDays <= 7) {
    return {
      urgency: "soon",
      label: `Còn ${diffDays} ngày`,
      className: "text-zinc-900 bg-sky-100 border-zinc-900/75",
    };
  }

  return {
    urgency: "normal",
    label: `Hạn ${formatDateVN(iso)}`,
    className: "text-zinc-800 bg-[#fffdf7] border-zinc-900/60",
  };
}

export function sanitizeHttpUrl(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol === "http:" || url.protocol === "https:") {
      return url.toString();
    }
    return null;
  } catch {
    return null;
  }
}
