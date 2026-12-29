"use client";

import type { DraggableProvidedDragHandleProps } from "@hello-pangea/dnd";
import {
  AlignLeft,
  Camera,
  CheckSquare,
  Clock3,
  GripVertical,
  Megaphone,
  Music2,
  Users,
} from "lucide-react";
import { describeDeadline, formatDateTimeVN, TASK_KIND } from "@/lib/portal/format";
import type { ProjectDetailView } from "@/lib/portal/queries";

const kindIcons = {
  task: CheckSquare,
  meeting: Users,
  rehearsal: Music2,
  shoot: Camera,
  publish: Megaphone,
};

interface TaskCardProps {
  task: ProjectDetailView["tasks"][number];
  now: number;
  canEdit: boolean;
  dragging: boolean;
  dragHandleProps: DraggableProvidedDragHandleProps | null;
  onOpen: () => void;
}

export function TaskCard({ task, now, canEdit, dragging, dragHandleProps, onOpen }: TaskCardProps) {
  const done = task.status === "done";
  const deadline = describeDeadline(task.due_at, done ? "done" : "in_progress", now);
  const Icon = kindIcons[task.kind];
  const name = task.assignee?.display_name;
  const shortName = name?.trim().split(/\s+/).at(-1);

  return (
    <div className="rb-task-card" data-dragging={dragging}>
      <button type="button" aria-haspopup="dialog" onClick={onOpen}>
        <span className="rb-task-kind">
          <Icon size={15} aria-hidden />
          {TASK_KIND[task.kind]}
          {task.description && (
            <span title="Có mô tả">
              <AlignLeft size={15} aria-hidden />
              <span className="sr-only">Có mô tả</span>
            </span>
          )}
        </span>
        <strong className={done ? "line-clamp-3 text-zinc-500 line-through" : "line-clamp-3"}>
          {task.title}
        </strong>
        <span className="rb-task-badges">
          {(done || task.due_at) && (
            <span className={"rb-chip " + deadline.className} title={formatDateTimeVN(task.due_at)}>
              <Clock3 size={13} aria-hidden />
              {deadline.label}
            </span>
          )}
          {task.invalid ? (
            <span className="rb-chip border-orange-600 bg-orange-100 text-orange-900">
              Cần giao lại
            </span>
          ) : task.assignee ? (
            <span className="rb-chip border-zinc-300 bg-zinc-50 text-zinc-800" title={name}>
              {shortName}
              {task.assignee.member_code && " · " + task.assignee.member_code}
            </span>
          ) : (
            <small>Chưa giao</small>
          )}
        </span>
      </button>
      {canEdit && dragHandleProps && (
        <span
          {...dragHandleProps}
          className="rb-task-grip"
          aria-label={"Kéo thẻ " + task.title}
          title="Kéo để di chuyển thẻ"
        >
          <GripVertical size={19} aria-hidden />
        </span>
      )}
    </div>
  );
}
