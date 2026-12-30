"use client";
import { useWorkflows } from "./PortalShell";
import { Plus } from "lucide-react";
import { saveProject } from "@/app/actions/projects";
import { PROJECT_STATUS_META, toDatetimeLocalInput } from "@/lib/portal/format";
import type { ProjectRow, TeamRow } from "@/types/database";
import { Form, Dialog } from "./Controls";

export function CreateProjectForm({
  editableTeams,
  defaultTeamId,
  project,
  code,
  openTasks = 0,
}: {
  editableTeams: TeamRow[];
  defaultTeamId?: string;
  project?: ProjectRow;
  code?: string;
  openTasks?: number;
}) {
  const workflows = useWorkflows();
  if (!editableTeams.length) return null;
  return (
    <Dialog
      primary={!project}
      label={
        project ? (
          "Sửa dự án"
        ) : (
          <>
            <Plus size={16} />
            Tạo dự án
          </>
        )
      }
      title={project ? "Chỉnh sửa dự án" : "Tạo dự án"}
    >
      {(close) => (
        <Form
          action={saveProject}
          done={close}
          submit={project ? "Lưu thay đổi" : "Tạo và mở dự án"}
        >
          {project ? (
            <>
              <input type="hidden" name="project_id" value={project.id} />
              <input type="hidden" name="team_id" value={project.team_id} />
              <input type="hidden" name="version" value={project.version} />
            </>
          ) : (
            <label>
              Ban phụ trách
              <select name="team_id" required defaultValue={defaultTeamId}>
                {editableTeams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            Tên dự án
            <input
              name="title"
              defaultValue={project?.title}
              required
              minLength={2}
              maxLength={160}
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              Trạng thái
              <select name="status" defaultValue={project?.status ?? "planned"}>
                {Object.entries(PROJECT_STATUS_META).map(([k, v]) => (
                  <option key={k} value={k} disabled={k === "done" && openTasks > 0}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Hạn dự án (giờ Việt Nam)
              <input
                type="datetime-local"
                name="deadline"
                defaultValue={toDatetimeLocalInput(project?.deadline ?? null)}
              />
            </label>
          </div>
          <details open={!!project || !!code} className="rb-project-details">
            <summary className="rb-link">{workflows ? "Mã đợt và mục tiêu" : "Mục tiêu"}</summary>
            <div className="grid gap-3 pt-2">
              {workflows && (
                <label>
                  Mã đợt chung giữa các Ban
                  <input
                    name="work_code"
                    placeholder="VD: LS-01"
                    defaultValue={project?.work_code ?? code ?? ""}
                    maxLength={32}
                  />
                </label>
              )}
              <label>
                Mục tiêu
                <textarea name="summary" rows={3} defaultValue={project?.summary} />
              </label>
            </div>
          </details>
          {!!openTasks && (
            <p className="text-xs text-amber-800">
              Cần xử lý {openTasks} việc trước khi đóng dự án.
            </p>
          )}
        </Form>
      )}
    </Dialog>
  );
}
