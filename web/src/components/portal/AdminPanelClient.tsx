"use client";
import { MoreActions } from "./Controls";
import { useState } from "react";
import { Plus } from "lucide-react";
import {
  saveMember,
  saveTeam,
  toggleActive,
  changePassword,
  markReviewed,
} from "@/app/actions/portal";
import { formatDateTimeVN } from "@/lib/portal/format";
import type { ProfileRow, TeamMemberRow, TeamRow, PublicSuggestionRow } from "@/types/database";
import { Dialog, Form } from "./Controls";

interface Props {
  teams: TeamRow[];
  profiles: ProfileRow[];
  memberships: TeamMemberRow[];
  suggestions: PublicSuggestionRow[];
  workflows: boolean;
  canProvision: boolean;
  currentLeadId: string;
}
function TeamEditor({ team }: { team?: TeamRow }) {
  return (
    <Dialog
      label={team ? "Sửa Ban" : "Thêm Ban"}
      primary={!team}
      title={team ? "Chỉnh sửa Ban" : "Tạo Ban"}
    >
      {(close) => (
        <Form action={saveTeam} done={close} submit="Lưu Ban">
          {team ? (
            <input type="hidden" name="id" value={team.id} />
          ) : (
            <label>
              Đường dẫn Ban
              <input
                name="slug"
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                placeholder="truyen-thong"
                required
              />
            </label>
          )}
          <label>
            Tên Ban
            <input name="name" defaultValue={team?.name} required minLength={2} maxLength={80} />
          </label>
          <label>
            Mô tả
            <textarea name="description" defaultValue={team?.description} />
          </label>
          <label>
            Màu đại diện
            <input name="badge_color" type="color" defaultValue={team?.badge_color ?? "#11695e"} />
          </label>
        </Form>
      )}
    </Dialog>
  );
}

function MemberEditor({ data, p }: { data: Props; p?: ProfileRow }) {
  if (!data.workflows || (!p && !data.canProvision)) return null;
  return (
    <Dialog
      label={
        p ? (
          "Sửa & phân Ban"
        ) : (
          <>
            <Plus size={15} />
            Cấp tài khoản
          </>
        )
      }
      title={p ? "Hồ sơ và phân Ban" : "Cấp tài khoản"}
      primary={!p}
    >
      {(close) => (
        <Form action={saveMember} done={close} submit={p ? "Lưu hồ sơ" : "Tạo tài khoản"}>
          {p ? (
            <input type="hidden" name="user_id" value={p.id} />
          ) : (
            <>
              <label>
                Tên đăng nhập
                <input
                  name="username"
                  autoComplete="off"
                  required
                  pattern="[a-z0-9_]{3,32}"
                  placeholder="3–32 chữ thường không dấu, số, dấu gạch dưới"
                />
              </label>
              <label>
                Mật khẩu riêng (ít nhất 12 ký tự)
                <input
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  required
                />
              </label>
            </>
          )}
          <label>
            Họ tên
            <input
              name="display_name"
              defaultValue={p?.display_name}
              required
              minLength={2}
              maxLength={80}
            />
          </label>
          <label>
            Biệt danh
            <input name="nickname" defaultValue={p?.nickname} />
          </label>
          <label>
            Vai trò hoặc nhạc cụ
            <input name="instrument_role" defaultValue={p?.instrument_role} />
          </label>
          <small>
            Chọn cả hai ô khi bổ nhiệm Trưởng Ban. Người cũ trở thành thành viên của Ban đó.
          </small>
          {data.teams.map((t) => {
            const list = data.memberships.filter((m) => m.team_id === t.id);
            const role = list.find((m) => m.user_id === p?.id);
            const head = data.profiles.find(
              (u) => u.id === list.find((m) => m.team_role === "head")?.user_id,
            );
            return (
              <div className="rb-row" key={t.id}>
                <label>
                  <input name="team_ids" type="checkbox" value={t.id} defaultChecked={!!role} />{" "}
                  {t.name}
                </label>
                <label>
                  <input
                    name="head_ids"
                    type="checkbox"
                    value={t.id}
                    defaultChecked={role?.team_role === "head"}
                  />{" "}
                  Trưởng Ban {head && head.id !== p?.id ? "(thay " + head.display_name + ")" : ""}
                </label>
              </div>
            );
          })}
        </Form>
      )}
    </Dialog>
  );
}
export function AdminPanelClient(data: Props) {
  const { teams, profiles, memberships, suggestions, currentLeadId } = data;
  const [tab, setTab] = useState("people");
  const [page, setPage] = useState(0);
  const labels = {
    people: "Thành viên · " + profiles.length,
    teams: "Các Ban · " + teams.length,
    inbox: "Thư chưa duyệt · " + suggestions.filter((s) => !s.is_reviewed).length,
  };
  return (
    <div className="space-y-6">
      <header className="rb-heading">
        <div>
          <p className="rb-kicker">Quyền Lead</p>
          <h1>Quản trị nhóm</h1>
        </div>
        {tab === "people" ? <MemberEditor data={data} /> : tab === "teams" ? <TeamEditor /> : null}
      </header>
      <div className="rb-actions rb-switch">
        {Object.entries(labels).map(([k, label]) => (
          <button
            key={k}
            className={tab === k ? "rb-primary" : "rb-light"}
            onClick={() => setTab(k)}
          >
            <span className="rb-desktop">{label}</span>
            <span className="rb-mobile">
              {k === "people" ? "Thành viên" : k === "teams" ? "Các Ban" : "Hộp thư"}
            </span>
          </button>
        ))}
      </div>
      {tab === "people" && (!data.workflows || !data.canProvision) && (
        <small>
          {!data.workflows ? "Cần nâng cấp dữ liệu để sửa hồ sơ và phân Ban. " : ""}
          {!data.canProvision ? "Chưa cấu hình quyền cấp tài khoản và đổi mật khẩu." : ""}
        </small>
      )}
      <section className="rb-panel">
        {tab === "people" &&
          profiles.map((p) => (
            <article className="rb-line" key={p.id}>
              <div className="flex-1">
                <p className="font-bold">
                  {p.display_name} {p.system_role === "lead" && " · Lead"}{" "}
                  {!p.is_active && <span className="text-red-700"> · Đã khóa</span>}
                </p>
                <small>
                  @{p.username} · {p.instrument_role || "Chưa ghi vai trò"}
                </small>
                <div className="rb-actions mt-2">
                  {memberships
                    .filter((m) => m.user_id === p.id)
                    .map((m) => (
                      <span className="rb-chip bg-slate-50 border-slate-200" key={m.team_id}>
                        {m.team_role === "head" ? "Trưởng " : ""}
                        {teams.find((t) => t.id === m.team_id)?.name}
                      </span>
                    ))}
                </div>
              </div>
              {(data.workflows || data.canProvision || p.id !== currentLeadId) && (
                <MoreActions title={p.display_name}>
                  <MemberEditor data={data} p={p} />
                  {data.canProvision && (
                    <Dialog label="Đổi mật khẩu" title={"Đổi mật khẩu · " + p.display_name}>
                      {(close) => (
                        <Form action={changePassword} done={close} submit="Xác nhận đổi mật khẩu">
                          <input type="hidden" name="user_id" value={p.id} />
                          <label>
                            Mật khẩu mới
                            <input
                              type="password"
                              name="password"
                              required
                              minLength={12}
                              autoComplete="new-password"
                            />
                          </label>
                        </Form>
                      )}
                    </Dialog>
                  )}
                  {p.id !== currentLeadId && (
                    <Form
                      action={toggleActive}
                      compact
                      danger={p.is_active}
                      confirm={
                        p.is_active
                          ? "Khóa tài khoản " +
                            p.display_name +
                            "? Các việc đang mở cần được phân công lại."
                          : undefined
                      }
                      submit={p.is_active ? "Tạm khóa" : "Mở khóa"}
                    >
                      <input type="hidden" name="user_id" value={p.id} />
                      <input type="hidden" name="next" value={String(!p.is_active)} />
                    </Form>
                  )}
                </MoreActions>
              )}
            </article>
          ))}
        {tab === "teams" &&
          teams.map((t) => (
            <article key={t.id} className="rb-line">
              <div className="flex-1">
                <h2>{t.name}</h2>
                <small>{t.description}</small>
                <p className="mt-2">
                  {memberships
                    .filter((m) => m.team_id === t.id)
                    .map(
                      (m) =>
                        (profiles.find((u) => u.id === m.user_id)?.display_name ?? "") +
                        (m.team_role === "head" ? " (Trưởng Ban)" : ""),
                    )
                    .join(", ")}
                </p>
              </div>
              <TeamEditor team={t} />
            </article>
          ))}
        {tab === "inbox" && (
          <>
            {!suggestions.length && <p className="rb-empty">Chưa có thư.</p>}
            {suggestions.slice(page * 20, page * 20 + 20).map((s) => (
              <article className="rb-line" key={s.id}>
                <div className="min-w-0 flex-1">
                  <strong>{s.sender_name}</strong>
                  <p>
                    <small>
                      {s.category === "song_request"
                        ? "Bài hát"
                        : s.category === "review_place"
                          ? "Địa điểm"
                          : "Khác"}{" "}
                      · {s.location_hint} · {formatDateTimeVN(s.created_at)}
                    </small>
                  </p>
                  <p className="mt-2 whitespace-pre-wrap">{s.content}</p>
                </div>
                <Form
                  compact
                  action={markReviewed}
                  submit={s.is_reviewed ? "Đã xem · Hoàn tác" : "Đánh dấu đã xem"}
                >
                  <input type="hidden" name="id" value={s.id} />
                  <input type="hidden" name="next" value={String(!s.is_reviewed)} />
                </Form>
              </article>
            ))}
            <div className="rb-row mt-4">
              <button className="rb-light" disabled={!page} onClick={() => setPage(page - 1)}>
                Trước
              </button>
              <span>Trang {page + 1}</span>
              <button
                className="rb-light"
                disabled={(page + 1) * 20 >= suggestions.length}
                onClick={() => setPage(page + 1)}
              >
                Tiếp
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
