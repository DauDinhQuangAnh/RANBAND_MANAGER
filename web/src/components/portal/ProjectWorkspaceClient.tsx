"use client";
import { useState } from "react";
import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft, Plus } from "lucide-react";
import { saveTask, saveDoc, addComment } from "@/app/actions/portal";
import {
  describeDeadline,
  DOC_TYPE_LABEL,
  formatDateTimeVN,
  PROJECT_STATUS_META,
  TASK_KIND,
  toDatetimeLocalInput,
} from "@/lib/portal/format";
import type { ProjectDetailView } from "@/lib/portal/queries";
import type { ProjectDocRow, ProjectTaskRow, Revision } from "@/types/database";
import { MoreActions, Dialog, Form, Remove, TaskToggle } from "./Controls";
import { useWorkflows } from "./PortalShell";
import { CreateProjectForm } from "./CreateProjectForm";

export function TaskEditor({ detail, task }: { detail: ProjectDetailView; task?: ProjectTaskRow }) {
  const workflows = useWorkflows();
  const invalid = task?.assignee_id && !detail.members.some((m) => m.id === task.assignee_id);
  return (
    <Dialog
      title={task ? "Sửa công việc" : "Thêm công việc hoặc lịch"}
      primary={!task}
      label={
        task ? (
          "Sửa"
        ) : (
          <>
            <Plus size={15} />
            Thêm việc
          </>
        )
      }
    >
      {(close) => (
        <Form action={saveTask} done={close} submit="Lưu công việc">
          <input type="hidden" name="project_id" value={detail.project.id} />
          {task && (
            <>
              <input type="hidden" name="task_id" value={task.id} />
              <input type="hidden" name="stamp" value={task.updated_at} />
            </>
          )}
          <label>
            Công việc
            <input name="title" required maxLength={200} defaultValue={task?.title} />
          </label>
          <label>
            Người phụ trách
            <select name="assignee_id" defaultValue={invalid ? "" : (task?.assignee_id ?? "")}>
              <option value="">Chưa giao</option>
              {detail.members.map((m) => (
                <option value={m.id} key={m.id}>
                  {m.member_code ? `${m.member_code} · ` : ""}
                  {m.display_name}
                </option>
              ))}
            </select>
          </label>
          {invalid && (
            <small>Người cũ không còn quyền cập nhật. Chọn người thay thế hoặc để trống.</small>
          )}
          {workflows ? (
            <label>
              Loại việc
              <select name="kind" defaultValue={task?.kind ?? "task"}>
                {Object.entries(TASK_KIND).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <input type="hidden" name="kind" value="task" />
          )}
          <label>
            Thời hạn hoặc lịch hẹn (giờ Việt Nam)
            <input
              name="due_at"
              type="datetime-local"
              defaultValue={toDatetimeLocalInput(task?.due_at ?? null)}
            />
          </label>
          <small>
            Lịch họp, tập, quay và đăng bài cần có ngày giờ để hiện trong Lịch hoạt động.
          </small>
        </Form>
      )}
    </Dialog>
  );
}

function DocEditor({ projectId, doc }: { projectId: string; doc?: ProjectDocRow }) {
  return (
    <Dialog
      label={
        doc ? (
          "Sửa"
        ) : (
          <>
            <Plus size={15} />
            Thêm tài liệu
          </>
        )
      }
      primary={!doc}
      title={doc ? "Sửa tài liệu" : "Thêm tài liệu"}
    >
      {(close) => (
        <Form action={saveDoc} done={close} submit="Lưu tài liệu">
          <input type="hidden" name="project_id" value={projectId} />
          {doc && (
            <>
              <input type="hidden" name="doc_id" value={doc.id} />
              <input type="hidden" name="stamp" value={doc.updated_at} />
            </>
          )}
          <label>
            Tiêu đề
            <input name="title" required minLength={2} maxLength={160} defaultValue={doc?.title} />
          </label>
          <label>
            Loại tài liệu
            <select name="doc_type" defaultValue={doc?.doc_type ?? "note"}>
              {Object.entries(DOC_TYPE_LABEL).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            Liên kết ngoài
            <input
              type="url"
              name="external_url"
              placeholder="https://"
              defaultValue={doc?.external_url ?? ""}
            />
          </label>
          <label>
            Nội dung Markdown
            <textarea rows={9} name="content_md" defaultValue={doc?.content_md} />
          </label>
        </Form>
      )}
    </Dialog>
  );
}

function DocumentContent({ doc }: { doc: ProjectDocRow | Revision }) {
  return (
    <div className="rb-markdown">
      <Markdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          img: ({ alt }) => <span>{alt}</span>,
          a: ({ href, children }) =>
            href && /^https?:\/\//i.test(href) ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ) : (
              <span>{children}</span>
            ),
        }}
      >
        {doc.content_md}
      </Markdown>
      {doc.external_url && /^https?:\/\//i.test(doc.external_url) && (
        <a href={doc.external_url} target="_blank" rel="noopener noreferrer">
          Mở liên kết ngoài ↗
        </a>
      )}
    </div>
  );
}

interface Props {
  now: number;
  detail: ProjectDetailView;
  canEdit: boolean;
  currentUserId: string;
  isLead: boolean;
  showDocs: boolean;
  historyId: string;
  page: number;
  revisions: Revision[];
}
export function ProjectWorkspaceClient({
  now,
  detail,
  canEdit,
  currentUserId,
  isLead,
  showDocs,
  historyId,
  page,
  revisions,
}: Props) {
  const { project: p, team, tasks, docs, comments, participants } = detail;
  const workflows = useWorkflows();
  const [discussion, setDiscussion] = useState(false);
  const [reply, setReply] = useState<string>();
  const replying = comments.find((c) => c.id === reply);
  const base = "/portal/projects/" + p.id;
  const open = tasks.filter((t) => !t.is_done).length;
  const meta = PROJECT_STATUS_META[p.status];
  const revisionLink = (id: string, n: number) =>
    base + "?tab=docs&history=" + id + "&page=" + n + "#doc-" + id;
  return (
    <div className="space-y-5 rb-detail">
      <div className="rb-row">
        <Link
          href={team ? "/portal/teams/" + team.slug : "/portal"}
          className="rb-link inline-flex gap-2 items-center"
        >
          <ArrowLeft size={15} />
          {team?.name ?? "Tổng quan"}
        </Link>
        <small>{canEdit ? "Có quyền chỉnh sửa" : "Xem và góp ý"}</small>
      </div>
      <section className="rb-panel space-y-3 rb-summary">
        <div className="rb-row">
          <div className="rb-actions">
            <span className={"rb-chip " + meta.badgeClass}>{meta.label}</span>
            {p.work_code && (
              <Link className="rb-link" href={"/portal?code=" + p.work_code}>
                Đợt {p.work_code} ↗
              </Link>
            )}
          </div>
          {canEdit && team && (
            <MoreActions title={p.title}>
              <CreateProjectForm project={p} openTasks={open} editableTeams={[team]} />
              <Remove
                item={p}
                projectId={p.id}
                table="projects"
                label="dự án cùng toàn bộ việc, tài liệu và thảo luận"
              />
            </MoreActions>
          )}
        </div>
        <h1>{p.title}</h1>
        {p.summary && (
          <>
            <p className="rb-desktop whitespace-pre-wrap text-zinc-600">{p.summary}</p>
            <details className="rb-mobile">
              <summary className="rb-link">Mục tiêu dự án</summary>
              <p className="whitespace-pre-wrap">{p.summary}</p>
            </details>
          </>
        )}
        <div className="rb-row">
          <span>{p.deadline ? "Hạn dự án · " + formatDateTimeVN(p.deadline) : "Chưa đặt hạn"}</span>
          <strong className="font-display font-extrabold text-[#ff5722]">
            {tasks.length - open}/{tasks.length} việc hoàn tất
          </strong>
        </div>
        {p.status === "done" && open > 0 && (
          <p className="text-amber-800">
            Dự án đã đóng nhưng còn việc cũ chưa xong. Mở lại dự án để điều chỉnh.
          </p>
        )}
      </section>
      <div className="rb-mobile rb-switch">
        <Link
          href={base}
          scroll={false}
          aria-current={!discussion && !showDocs ? "page" : undefined}
          onClick={() => setDiscussion(false)}
        >
          Công việc
        </Link>
        <Link
          href={base + "?tab=docs"}
          scroll={false}
          aria-current={!discussion && showDocs ? "page" : undefined}
          onClick={() => setDiscussion(false)}
        >
          Tài liệu
        </Link>
        <button type="button" aria-pressed={discussion} onClick={() => setDiscussion(true)}>
          Góp ý ({comments.length})
        </button>
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] items-start">
        <section className={"rb-panel rb-task-panel " + (discussion ? "rb-desktop" : "")}>
          <div className="rb-row mb-4">
            <h2 className="rb-mobile">
              {showDocs ? docs.length + " tài liệu" : open + " việc còn lại"}
            </h2>
            <div className="rb-actions rb-desktop">
              <Link scroll={false} className={showDocs ? "rb-light" : "rb-primary"} href={base}>
                Công việc ({tasks.length})
              </Link>
              <Link
                scroll={false}
                className={showDocs ? "rb-primary" : "rb-light"}
                href={base + "?tab=docs"}
              >
                Tài liệu ({docs.length})
              </Link>
            </div>
            {canEdit &&
              (showDocs ? (
                <DocEditor projectId={p.id} />
              ) : p.status !== "done" ? (
                <TaskEditor detail={detail} />
              ) : null)}
          </div>
          {!showDocs ? (
            <>
              {!tasks.length && <p className="rb-empty">Chưa có công việc.</p>}
              {tasks.map((t) => {
                const d = describeDeadline(t.due_at, t.is_done ? "done" : "in_progress", now);
                return (
                  <article className="rb-line rb-project-task" id={"task-" + t.id} key={t.id}>
                    <div className="min-w-0 flex-1">
                      <small>
                        {TASK_KIND[t.kind]} · {t.assignee?.display_name ?? "Chưa giao"}
                      </small>
                      <p className={t.is_done ? "line-through text-zinc-500" : "font-bold text-zinc-900"}>
                        {t.title}
                      </p>
                      {t.invalid && (
                        <p className="text-xs text-orange-800">
                          Cần giao lại cho thành viên có quyền.
                        </p>
                      )}
                      <div className="rb-actions mt-2">
                        <span className={"rb-chip " + d.className}>{d.label}</span>
                        {t.due_at && <small>{formatDateTimeVN(t.due_at)}</small>}
                      </div>
                    </div>
                    {canEdit && (
                      <div className="rb-actions">
                        {!t.invalid && (p.status !== "done" || !t.is_done) && (
                          <TaskToggle task={t} />
                        )}
                        <MoreActions title={t.title}>
                          <TaskEditor detail={detail} task={t} />
                          <Remove
                            item={t}
                            table="project_tasks"
                            projectId={p.id}
                            label={"việc “" + t.title + "”"}
                          />
                        </MoreActions>
                      </div>
                    )}
                  </article>
                );
              })}
            </>
          ) : (
            <>
              {!docs.length && <p className="rb-empty">Chưa có tài liệu.</p>}
              {docs.map((doc) => (
                <article
                  key={doc.id}
                  className="space-y-3 border-t border-zinc-900/15 py-5"
                  id={"doc-" + doc.id}
                >
                  <div className="rb-row">
                    <small>
                      {DOC_TYPE_LABEL[doc.doc_type]} · {formatDateTimeVN(doc.updated_at)} ·{" "}
                      {doc.updater?.display_name}
                    </small>
                    {canEdit && (
                      <MoreActions title={doc.title}>
                        <DocEditor projectId={p.id} doc={doc} />
                        <Remove
                          item={doc}
                          table="project_docs"
                          projectId={p.id}
                          label="tài liệu và lịch sử các phiên bản"
                        />
                      </MoreActions>
                    )}
                  </div>
                  <h2>{doc.title}</h2>
                  <DocumentContent doc={doc} />
                  {workflows && (
                    <Link
                      className="rb-link"
                      href={
                        historyId === doc.id
                          ? base + "?tab=docs#doc-" + doc.id
                          : revisionLink(doc.id, 0)
                      }
                    >
                      {historyId === doc.id ? "Ẩn lịch sử" : "Phiên bản trước"}
                    </Link>
                  )}
                  {historyId === doc.id && (
                    <div className="space-y-3 rounded-xl border-2 border-zinc-900/20 bg-[#fffdf7] p-3">
                      {!revisions.length && <small>Chưa có phiên bản cũ.</small>}
                      {revisions.slice(0, 10).map((r) => (
                        <details key={r.id}>
                          <summary className="cursor-pointer">
                            {formatDateTimeVN(r.updated_at)} · {r.title}
                          </summary>
                          <DocumentContent doc={r} />
                        </details>
                      ))}
                      <div className="rb-actions">
                        {page > 0 && (
                          <Link className="rb-link" href={revisionLink(doc.id, page - 1)}>
                            Mới hơn
                          </Link>
                        )}
                        {revisions.length > 10 && (
                          <Link className="rb-link" href={revisionLink(doc.id, page + 1)}>
                            Cũ hơn
                          </Link>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </>
          )}
        </section>
        <section className={"rb-panel space-y-4 rb-discussion " + (discussion ? "" : "rb-desktop")}>
          <div className="rb-row">
            <h2>Thảo luận · {comments.length}</h2>
            {comments.length > 2 && (
              <button
                type="button"
                className="rb-link"
                onClick={() => document.getElementById("reply-body")?.focus()}
              >
                Viết góp ý
              </button>
            )}
          </div>
          {!comments.length && <p className="rb-empty">Các Ban có thể góp ý tại đây.</p>}
          {comments.map((c) => {
            const parent = comments.find((o) => o.id === c.reply_to);
            return (
              <article
                className="border-t border-zinc-900/15 pt-3 space-y-2"
                key={c.id}
                id={"comment-" + c.id}
              >
                <strong>{c.author?.display_name ?? "Thành viên"}</strong>
                <small className="block">
                  {c.author?.system_role === "lead"
                    ? "Lead"
                    : c.authorTeams.map((t) => t.name).join(", ")}{" "}
                  · {formatDateTimeVN(c.created_at)}
                </small>
                {parent && (
                  <a
                    className="block border-l-[3px] border-[#ff5722] pl-2.5 text-xs text-zinc-600"
                    href={"#comment-" + parent.id}
                  >
                    {parent.author?.display_name} · {parent.body.slice(0, 100)}
                  </a>
                )}
                <p className="whitespace-pre-wrap">{c.body}</p>
                <div className="rb-actions">
                  {workflows && (
                    <button
                      className="rb-link"
                      onClick={() => {
                        setReply(c.id);
                        document.getElementById("reply-body")?.focus();
                      }}
                    >
                      Trả lời
                    </button>
                  )}
                  {(isLead || c.author_id === currentUserId) && (
                    <Remove table="project_comments" item={c} projectId={p.id} label="bình luận" />
                  )}
                </div>
              </article>
            );
          })}
          <Form action={addComment} reset submit="Gửi góp ý" done={() => setReply(undefined)}>
            <input type="hidden" name="project_id" value={p.id} />
            {replying && (
              <>
                <input type="hidden" name="reply_to" value={replying.id} />
                <button type="button" className="rb-link" onClick={() => setReply(undefined)}>
                  Trả lời {replying.author?.display_name} · Hủy
                </button>
              </>
            )}
            <label>
              Góp ý cho dự án
              <textarea
                id="reply-body"
                name="body"
                rows={3}
                required
                maxLength={2000}
                placeholder={workflows ? "Dùng @RB0001 để nhắc thành viên" : "Nhập góp ý"}
              />
            </label>
            {workflows && (
              <details>
                <summary className="text-xs font-semibold text-zinc-600 cursor-pointer">
                  Mã số thành viên của nhóm
                </summary>
                {participants.map((m) => (
                  <small className="block" key={m.id}>
                    {m.display_name} · @{m.member_code ?? m.username}
                  </small>
                ))}
              </details>
            )}
          </Form>
        </section>
      </div>
    </div>
  );
}
