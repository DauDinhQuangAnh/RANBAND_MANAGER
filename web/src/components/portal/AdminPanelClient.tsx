"use client";
import { MoreActions } from "./Controls";
import { useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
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

function computeNextMemberCode(profiles: ProfileRow[]): string {
  let maxSeq = 0;
  for (const p of profiles) {
    const m = /^RB(\d{4})$/.exec(p.member_code ?? "");
    if (m) {
      const n = Number(m[1]);
      if (n > maxSeq) maxSeq = n;
    }
  }
  return `RB${String(maxSeq + 1).padStart(4, "0")}`;
}

function generateTempPassword(length = 10): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = "Rb";
  for (let i = 0; i < length - 2; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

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
            <input name="badge_color" type="color" defaultValue={team?.badge_color ?? "#ff5722"} />
          </label>
        </Form>
      )}
    </Dialog>
  );
}

function MemberEditor({ data, p }: { data: Props; p?: ProfileRow }) {
  const [tempPassword, setTempPassword] = useState("");
  if (!data.workflows || (!p && !data.canProvision)) return null;
  const suggestedCode = p?.member_code ?? computeNextMemberCode(data.profiles);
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
      title={p ? `Hồ sơ & phân Ban · ${p.member_code}` : "Cấp tài khoản mới"}
      primary={!p}
    >
      {(close) => (
        <Form action={saveMember} done={close} submit={p ? "Lưu hồ sơ" : "Tạo tài khoản"}>
          {p ? (
            <input type="hidden" name="user_id" value={p.id} />
          ) : (
            <>
              <label>
                Mã số thành viên (MSTV)
                <input
                  name="member_code"
                  autoComplete="off"
                  required
                  defaultValue={suggestedCode}
                  pattern="RB[0-9]{4}"
                  placeholder="VD: RB0014"
                />
              </label>
              <label>
                Mật khẩu tạm ban đầu (ít nhất 8 ký tự)
                <div className="flex gap-2">
                  <input
                    name="password"
                    type="text"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    value={tempPassword}
                    onChange={(e) => setTempPassword(e.target.value)}
                    placeholder="Bấm Tạo ngẫu nhiên hoặc tự nhập"
                    required
                  />
                  <button
                    type="button"
                    className="rb-light shrink-0"
                    onClick={() => setTempPassword(generateTempPassword(10))}
                  >
                    <RefreshCw size={14} />
                    Tạo
                  </button>
                </div>
              </label>
              <small>
                Thành viên sẽ dùng MSTV + mật khẩu tạm để đăng nhập lần đầu và tự đổi mật khẩu riêng
                ngay lập tức.
              </small>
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
function ResetPasswordDialog({
  p,
  isSelf,
}: {
  p: ProfileRow;
  isSelf: boolean;
}) {
  const [nextPassword, setNextPassword] = useState("");
  return (
    <Dialog
      label="Đặt lại mật khẩu"
      title={`Đặt lại mật khẩu · ${p.member_code} (${p.display_name})`}
    >
      {(close) => (
        <Form
          action={changePassword}
          done={() => {
            setNextPassword("");
            close();
          }}
          submit="Xác nhận đặt lại"
        >
          <input type="hidden" name="user_id" value={p.id} />
          <label>
            Mật khẩu tạm mới (ít nhất 8 ký tự)
            <div className="flex gap-2">
              <input
                type="text"
                name="password"
                required
                minLength={8}
                maxLength={128}
                value={nextPassword}
                onChange={(e) => setNextPassword(e.target.value)}
                placeholder="Bấm Tạo hoặc tự nhập"
                autoComplete="new-password"
              />
              <button
                type="button"
                className="rb-light shrink-0"
                onClick={() => setNextPassword(generateTempPassword(10))}
              >
                <RefreshCw size={14} />
                Tạo
              </button>
            </div>
          </label>
          {!isSelf && (
            <small>
              Hãy copy mật khẩu tạm gửi riêng cho thành viên. Khi đăng nhập lại, hệ thống sẽ yêu cầu
              tự đổi mật khẩu mới.
            </small>
          )}
        </Form>
      )}
    </Dialog>
  );
}

export function AdminPanelClient(data: Props) {
  const { teams, profiles, memberships, suggestions, currentLeadId } = data;
  const [tab, setTab] = useState("people");
  const [page, setPage] = useState(0);
  const unreviewedCount = suggestions.filter((s) => !s.is_reviewed).length;
  const labels = {
    people: "Thành viên · " + profiles.length,
    teams: "Các Ban · " + teams.length,
    inbox: "Thư chưa duyệt · " + unreviewedCount,
  };
  const mobileLabels: Record<string, string> = {
    people: `Thành viên (${profiles.length})`,
    teams: `Các Ban (${teams.length})`,
    inbox: `Hộp thư (${unreviewedCount})`,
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
            <span className="rb-mobile">{mobileLabels[k]}</span>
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
                <p className="font-display font-extrabold text-zinc-900 flex flex-wrap items-center gap-2">
                  <span className="rb-chip bg-zinc-900 border-zinc-900 font-mono text-[#facc15]">
                    {p.member_code}
                  </span>
                  <span>
                    {p.display_name}
                    {p.system_role === "lead" ? " · Lead" : ""}
                  </span>
                  {p.must_change_password && (
                    <span className="rb-chip bg-[#fef08a] border-zinc-900 text-zinc-900">
                      Chờ đổi MK lần đầu
                    </span>
                  )}
                  {!p.is_active && <span className="text-rose-700"> · Đã khóa</span>}
                </p>
                <small>
                  {p.username !== p.member_code.toLowerCase() ? `@${p.username} · ` : ""}
                  {p.instrument_role || "Chưa ghi vai trò"}
                </small>
                <div className="rb-actions mt-2">
                  {memberships
                    .filter((m) => m.user_id === p.id)
                    .map((m) => {
                      const team = teams.find((t) => t.id === m.team_id);
                      return (
                        <span
                          className="rb-chip inline-flex items-center gap-1.5 bg-[#fffdf7] border-zinc-900/75 text-zinc-900"
                          key={m.team_id}
                        >
                          {team ? (
                            <i
                              className="size-2 rounded-full border border-zinc-900"
                              style={{ backgroundColor: team.badge_color }}
                            />
                          ) : null}
                          {m.team_role === "head" ? "Trưởng " : ""}
                          {team?.name}
                        </span>
                      );
                    })}
                </div>
              </div>
              {(data.workflows || data.canProvision || p.id !== currentLeadId) && (
                <MoreActions title={`${p.member_code} · ${p.display_name}`}>
                  <MemberEditor data={data} p={p} />
                  {data.canProvision && (
                    <ResetPasswordDialog p={p} isSelf={p.id === currentLeadId} />
                  )}
                  {p.id !== currentLeadId && (
                    <Form
                      action={toggleActive}
                      compact
                      danger={p.is_active}
                      confirm={
                        p.is_active
                          ? {
                              kind: "lock",
                              action: "Tạm khóa tài khoản",
                              subject: p.display_name + " · " + p.member_code,
                              message: "Thành viên sẽ mất quyền truy cập Portal. Các việc đang mở cần được phân công lại.",
                            }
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
