"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileText,
  Lock,
  MessageSquare,
  Pencil,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import {
  createCommentAction,
  createDocAction,
  createTaskAction,
  deleteCommentAction,
  deleteDocAction,
  deleteProjectAction,
  deleteTaskAction,
  toggleTaskAction,
  updateProjectAction,
} from "@/app/actions/portal";
import {
  describeDeadline,
  DOC_TYPE_LABEL,
  formatDateTimeVN,
  formatDateVN,
  PROJECT_STATUS_META,
  toDatetimeLocalInput,
} from "@/lib/portal/format";
import type { ProjectDetailView } from "@/lib/portal/queries";

interface ProjectWorkspaceClientProps {
  detail: ProjectDetailView;
  canEdit: boolean;
  currentUserId: string;
  isLead: boolean;
}

export function ProjectWorkspaceClient({
  detail,
  canEdit,
  currentUserId,
  isLead,
}: ProjectWorkspaceClientProps) {
  const { project, team, tasks, docs, comments, members } = detail;

  const [activeTab, setActiveTab] = useState<"tasks" | "docs">("tasks");
  const [editingMeta, setEditingMeta] = useState(false);

  const [updateState, updateFormAction, isUpdating] = useActionState(updateProjectAction, null);
  const [taskState, taskFormAction, isAddingTask] = useActionState(createTaskAction, null);
  const [docState, docFormAction, isAddingDoc] = useActionState(createDocAction, null);
  const [commentState, commentFormAction, isPostingComment] = useActionState(
    createCommentAction,
    null
  );

  const taskFormRef = useRef<HTMLFormElement>(null);
  const docFormRef = useRef<HTMLFormElement>(null);
  const commentFormRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (taskState?.ok) taskFormRef.current?.reset();
  }, [taskState]);

  useEffect(() => {
    if (docState?.ok) docFormRef.current?.reset();
  }, [docState]);

  useEffect(() => {
    if (commentState?.ok) commentFormRef.current?.reset();
  }, [commentState]);

  const statusMeta = PROJECT_STATUS_META[project.status];
  const deadlineInfo = describeDeadline(project.deadline, project.status);
  const completedCount = tasks.filter((t) => t.is_done).length;

  return (
    <div className="space-y-6">
      {/* Breadcrumb + Permission Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Link href="/portal" className="inline-flex items-center gap-1 hover:text-slate-900">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Tổng quan</span>
          </Link>
          <span>/</span>
          {team ? (
            <Link
              href={`/portal/teams/${team.slug}`}
              className="font-medium text-slate-700 hover:text-slate-900"
            >
              {team.name}
            </Link>
          ) : null}
        </div>

        <div
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
            canEdit
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-slate-200 bg-slate-100 text-slate-700"
          }`}
        >
          {canEdit ? (
            <>
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bạn có quyền chỉnh sửa Project này ({team?.name ?? "Lead"})</span>
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Chế độ Xem & Góp ý — Chỉ <strong>{team?.name ?? "Ban phụ trách"}</strong> được sửa
              </span>
            </>
          )}
        </div>
      </div>

      {/* Project Header Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {team ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: team.badge_color }}
                  />
                  {team.name}
                </span>
              ) : null}
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusMeta.badgeClass}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                {statusMeta.label}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs ${deadlineInfo.className}`}
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {deadlineInfo.label}
                {project.deadline ? ` (${formatDateVN(project.deadline)})` : ""}
              </span>
            </div>

            <h1 className="font-display text-2xl font-bold text-slate-900">{project.title}</h1>
            {project.summary ? (
              <p className="max-w-3xl text-sm leading-relaxed text-slate-600">{project.summary}</p>
            ) : null}
          </div>

          {canEdit ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingMeta((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{editingMeta ? "Đóng chỉnh sửa" : "Sửa thông tin"}</span>
              </button>
            </div>
          ) : null}
        </div>

        {/* Inline Edit Project Panel (chỉ hiển thị cho đúng Ban hoặc Lead) */}
        {canEdit && editingMeta ? (
          <div className="mt-5 border-t border-slate-200 pt-5">
            <form action={updateFormAction} className="space-y-3.5">
              <input type="hidden" name="project_id" value={project.id} />
              <input type="hidden" name="team_id" value={project.team_id} />
              <input type="hidden" name="version" value={project.version} />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="edit-title" className="mb-1 block text-xs font-semibold text-slate-700">
                    Tên Project
                  </label>
                  <input
                    id="edit-title"
                    name="title"
                    type="text"
                    required
                    defaultValue={project.title}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="edit-status" className="mb-1 block text-xs font-semibold text-slate-700">
                    Trạng thái
                  </label>
                  <select
                    id="edit-status"
                    name="status"
                    defaultValue={project.status}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                  >
                    <option value="planned">Dự kiến</option>
                    <option value="in_progress">Đang làm</option>
                    <option value="review">Chờ duyệt</option>
                    <option value="done">Hoàn thành</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="edit-summary" className="mb-1 block text-xs font-semibold text-slate-700">
                    Mô tả ngắn
                  </label>
                  <textarea
                    id="edit-summary"
                    name="summary"
                    rows={2}
                    defaultValue={project.summary}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="edit-deadline" className="mb-1 block text-xs font-semibold text-slate-700">
                    Deadline (giờ VN)
                  </label>
                  <input
                    id="edit-deadline"
                    name="deadline"
                    type="datetime-local"
                    defaultValue={toDatetimeLocalInput(project.deadline)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              {updateState ? (
                <p
                  className={`rounded-lg px-3 py-2 text-xs font-medium ${
                    updateState.ok
                      ? "bg-emerald-50 text-emerald-800"
                      : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {updateState.message}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {isUpdating ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </div>
            </form>

            <form
              action={deleteProjectAction}
              onSubmit={(e) => {
                if (!window.confirm("Bạn chắc chắn muốn xóa toàn bộ Project này cùng các đầu việc và tài liệu?")) {
                  e.preventDefault();
                }
              }}
              className="mt-4 flex justify-end border-t border-slate-100 pt-3"
            >
              <input type="hidden" name="project_id" value={project.id} />
              <input type="hidden" name="team_id" value={project.team_id} />
              <button
                type="submit"
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-800"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Xóa Project này
              </button>
            </form>
          </div>
        ) : null}
      </section>

      {/* Main 2-column Workspace: Left (Tasks & Docs) + Right (Comments from ALL teams) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Column: Tasks + Docs */}
        <div className="space-y-4 xl:col-span-7">
          <div
            role="tablist"
            aria-label="Nội dung Project"
            className="inline-flex rounded-lg border border-slate-200 bg-white p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "tasks"}
              onClick={() => setActiveTab("tasks")}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                activeTab === "tasks"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Đầu việc & Deadline ({completedCount}/{tasks.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "docs"}
              onClick={() => setActiveTab("docs")}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                activeTab === "docs"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Tài liệu & Link ({docs.length})
            </button>
          </div>

          {activeTab === "tasks" ? (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              {tasks.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  Chưa có đầu việc chi tiết nào trong Project này.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {tasks.map((task) => (
                    <li key={task.id} className="flex items-start justify-between gap-3 py-3">
                      <div className="flex items-start gap-2.5">
                        {canEdit ? (
                          <form action={toggleTaskAction}>
                            <input type="hidden" name="task_id" value={task.id} />
                            <input type="hidden" name="project_id" value={project.id} />
                            <input type="hidden" name="team_id" value={project.team_id} />
                            <input type="hidden" name="next_done" value={String(!task.is_done)} />
                            <button
                              type="submit"
                              aria-label={task.is_done ? "Đánh dấu chưa xong" : "Đánh dấu hoàn thành"}
                              className="mt-0.5 text-slate-500 hover:text-emerald-600"
                            >
                              {task.is_done ? (
                                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                              ) : (
                                <Circle className="h-5 w-5" />
                              )}
                            </button>
                          </form>
                        ) : (
                          <span className="mt-0.5">
                            {task.is_done ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                            ) : (
                              <Circle className="h-5 w-5 text-slate-300" />
                            )}
                          </span>
                        )}

                        <div>
                          <p
                            className={`text-sm font-medium ${
                              task.is_done ? "text-slate-400 line-through" : "text-slate-900"
                            }`}
                          >
                            {task.title}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            {task.due_at ? (
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="h-3 w-3" aria-hidden="true" />
                                Hạn: {formatDateVN(task.due_at)}
                              </span>
                            ) : null}
                            {task.assignee ? (
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
                                {task.assignee.display_name}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      {canEdit ? (
                        <form action={deleteTaskAction}>
                          <input type="hidden" name="task_id" value={task.id} />
                          <input type="hidden" name="project_id" value={project.id} />
                          <input type="hidden" name="team_id" value={project.team_id} />
                          <button
                            type="submit"
                            aria-label="Xóa đầu việc"
                            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </form>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}

              {/* Form thêm Task — CHỈ hiển thị cho đúng Ban / Lead */}
              {canEdit ? (
                <form
                  ref={taskFormRef}
                  action={taskFormAction}
                  className="mt-4 space-y-2.5 border-t border-slate-200 pt-4"
                >
                  <p className="text-xs font-semibold text-slate-700">Thêm đầu việc mới</p>
                  <input type="hidden" name="project_id" value={project.id} />
                  <input type="hidden" name="team_id" value={project.team_id} />
                  <input
                    name="title"
                    type="text"
                    required
                    maxLength={200}
                    placeholder="VD: Quay clip TR-01 giới thiệu 12 thành viên bằng DJI Pocket 4"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                  />
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <select
                      name="assignee_id"
                      defaultValue=""
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 focus:border-slate-900 focus:outline-none"
                    >
                      <option value="">-- Giao cho thành viên (tùy chọn) --</option>
                      {members.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.display_name} (@{m.username})
                        </option>
                      ))}
                    </select>
                    <input
                      name="due_at"
                      type="datetime-local"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-700 focus:border-slate-900 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isAddingTask}
                      className="inline-flex items-center justify-center gap-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isAddingTask ? "Đang thêm..." : "Thêm việc"}</span>
                    </button>
                  </div>
                  {taskState && !taskState.ok ? (
                    <p className="text-xs text-rose-600">{taskState.message}</p>
                  ) : null}
                </form>
              ) : null}
            </div>
          ) : (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
              {docs.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  Chưa có tài liệu hay đường link nào được đính kèm.
                </p>
              ) : (
                <div className="space-y-3">
                  {docs.map((doc) => (
                    <article
                      key={doc.id}
                      className="rounded-lg border border-slate-200 bg-slate-50/70 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-slate-500" aria-hidden="true" />
                          <h3 className="text-sm font-bold text-slate-900">{doc.title}</h3>
                          <span className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200">
                            {DOC_TYPE_LABEL[doc.doc_type]}
                          </span>
                        </div>

                        {canEdit ? (
                          <form action={deleteDocAction}>
                            <input type="hidden" name="doc_id" value={doc.id} />
                            <input type="hidden" name="project_id" value={project.id} />
                            <input type="hidden" name="team_id" value={project.team_id} />
                            <button
                              type="submit"
                              aria-label="Xóa tài liệu"
                              className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </form>
                        ) : null}
                      </div>

                      {doc.content_md ? (
                        <div className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                          {doc.content_md}
                        </div>
                      ) : null}

                      {doc.external_url ? (
                        <a
                          href={doc.external_url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Mở liên kết tài liệu ngoài</span>
                        </a>
                      ) : null}

                      <p className="mt-2 text-[11px] text-slate-400">
                        Cập nhật lúc {formatDateTimeVN(doc.updated_at)}
                        {doc.updater ? ` bởi ${doc.updater.display_name}` : ""}
                      </p>
                    </article>
                  ))}
                </div>
              )}

              {/* Form thêm Tài liệu — CHỈ hiển thị cho đúng Ban / Lead */}
              {canEdit ? (
                <form
                  ref={docFormRef}
                  action={docFormAction}
                  className="space-y-3 border-t border-slate-200 pt-4"
                >
                  <p className="text-xs font-semibold text-slate-700">
                    Thêm tài liệu / Ghi chú / Link ngoài
                  </p>
                  <input type="hidden" name="project_id" value={project.id} />
                  <input type="hidden" name="team_id" value={project.team_id} />
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      name="title"
                      type="text"
                      required
                      minLength={2}
                      maxLength={160}
                      placeholder="Tiêu đề tài liệu / kịch bản"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2 focus:border-slate-900 focus:outline-none"
                    />
                    <select
                      name="doc_type"
                      defaultValue="note"
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                    >
                      <option value="note">Ghi chú</option>
                      <option value="script">Kịch bản</option>
                      <option value="link">Liên kết ngoài</option>
                    </select>
                  </div>

                  <input
                    name="external_url"
                    type="url"
                    placeholder="https://drive.google.com/... hoặc link Canva / GitHub (tùy chọn)"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                  />

                  <textarea
                    name="content_md"
                    rows={3}
                    placeholder="Nội dung ghi chú, checklist, shot list hoặc tóm tắt tài liệu..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                  />

                  {docState && !docState.ok ? (
                    <p className="text-xs text-rose-600">{docState.message}</p>
                  ) : null}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isAddingDoc}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isAddingDoc ? "Đang lưu..." : "Lưu tài liệu"}</span>
                    </button>
                  </div>
                </form>
              ) : null}
            </div>
          )}
        </div>

        {/* Right Column: Discussion Comments (MỞ CHO TOÀN BỘ 12 THÀNH VIÊN MỌI BAN) */}
        <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 xl:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <h2 className="text-sm font-bold text-slate-900">
                Thảo luận & Góp ý ({comments.length})
              </h2>
            </div>
            <span className="text-[11px] font-medium text-slate-500">
              Cả 12 thành viên đều comment được
            </span>
          </div>

          <div className="mt-4 flex-1 space-y-3">
            {comments.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                Chưa có bình luận nào. Hãy mở bát góp ý cho Project này nhé!
              </p>
            ) : (
              comments.map((c) => {
                const canDeleteComment = isLead || c.author_id === currentUserId;
                return (
                  <article
                    key={c.id}
                    className="rounded-lg border border-slate-100 bg-slate-50 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-900">
                          {c.author?.display_name ?? "Thành viên"}
                        </span>
                        {c.author?.system_role === "lead" ? (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            Lead
                          </span>
                        ) : null}
                        {c.authorTeams.map((at) => (
                          <span
                            key={at.id}
                            className="inline-flex items-center gap-1 rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-600 ring-1 ring-slate-200"
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: at.badge_color }}
                            />
                            {at.name}
                          </span>
                        ))}
                      </div>

                      {canDeleteComment ? (
                        <form action={deleteCommentAction}>
                          <input type="hidden" name="comment_id" value={c.id} />
                          <input type="hidden" name="project_id" value={project.id} />
                          <button
                            type="submit"
                            aria-label="Xóa bình luận"
                            className="text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      ) : null}
                    </div>

                    <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                      {c.body}
                    </p>
                    <p className="mt-1.5 text-[10px] text-slate-400">
                      {formatDateTimeVN(c.created_at)}
                    </p>
                  </article>
                );
              })
            )}
          </div>

          <form
            ref={commentFormRef}
            action={commentFormAction}
            className="mt-4 space-y-2 border-t border-slate-200 pt-4"
          >
            <input type="hidden" name="project_id" value={project.id} />
            <label htmlFor="comment-body" className="block text-xs font-semibold text-slate-700">
              Để lại góp ý của bạn
            </label>
            <textarea
              id="comment-body"
              name="body"
              required
              rows={3}
              maxLength={2000}
              placeholder="Góp ý kịch bản, đề xuất địa điểm hoặc nhắc deadline cho anh em..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
            {commentState && !commentState.ok ? (
              <p className="text-xs text-rose-600">{commentState.message}</p>
            ) : null}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isPostingComment}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isPostingComment ? "Đang gửi..." : "Gửi bình luận"}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
