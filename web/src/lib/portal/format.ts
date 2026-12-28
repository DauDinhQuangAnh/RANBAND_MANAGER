import type { DocType, ProjectStatus } from "@/types/database";

export const PROJECT_STATUS_META: Record<
  ProjectStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  planned: {
    label: "Dự kiến",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    dotClass: "bg-slate-400",
  },
  in_progress: {
    label: "Đang làm",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    dotClass: "bg-blue-500",
  },
  review: {
    label: "Chờ duyệt",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    dotClass: "bg-amber-500",
  },
  done: {
    label: "Hoàn thành",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-500",
  },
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
  // Giá trị từ <input type="datetime-local"> có dạng YYYY-MM-DDTHH:mm (hiểu theo UTC+7)
  const isoWithTz = trimmed.length === 16 ? `${trimmed}:00+07:00` : trimmed;
  const parsed = new Date(isoWithTz);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

export type DeadlineUrgency = "done" | "none" | "overdue" | "urgent" | "soon" | "normal";

export function describeDeadline(
  iso: string | null,
  status: ProjectStatus
): { urgency: DeadlineUrgency; label: string; className: string } {
  if (status === "done") {
    return {
      urgency: "done",
      label: "Đã hoàn thành",
      className: "text-emerald-700 bg-emerald-50 border-emerald-200",
    };
  }
  if (!iso) {
    return {
      urgency: "none",
      label: "Chưa đặt deadline",
      className: "text-slate-600 bg-slate-100 border-slate-200",
    };
  }

  const diffMs = new Date(iso).getTime() - Date.now();
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffMs < 0) {
    const overdueDays = Math.max(1, Math.floor(Math.abs(diffMs) / (1000 * 60 * 60 * 24)));
    return {
      urgency: "overdue",
      label: `Quá hạn ${overdueDays} ngày`,
      className: "text-rose-700 bg-rose-50 border-rose-200 font-semibold",
    };
  }

  if (diffHours <= 48) {
    return {
      urgency: "urgent",
      label: diffHours <= 1 ? "Còn dưới 1 giờ" : `Còn ${diffHours} giờ`,
      className: "text-amber-800 bg-amber-50 border-amber-300 font-semibold",
    };
  }

  if (diffDays <= 7) {
    return {
      urgency: "soon",
      label: `Còn ${diffDays} ngày`,
      className: "text-blue-700 bg-blue-50 border-blue-200",
    };
  }

  return {
    urgency: "normal",
    label: `Hạn ${formatDateVN(iso)}`,
    className: "text-slate-700 bg-slate-100 border-slate-200",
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
