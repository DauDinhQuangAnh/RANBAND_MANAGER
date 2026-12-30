"use client";

import { useState } from "react";
import { Eye, Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import {
  memberCards,
  milestoneFields,
  textFields,
  maxMilestones,
  parseShowcase,
  personalize,
  type Showcase,
  type Milestone,
} from "@/lib/member-showcase";
import { publishShowcase } from "@/app/actions/showcase";
import { TeamLeaderModal } from "@/components/public/TeamLeaderModal";
import { useConfirmation } from "./Confirmation";

export function ShowcaseEditor({
  slug,
  stamp,
  published,
}: {
  slug: string;
  stamp: string;
  published: Showcase | null;
}) {
  const cards = memberCards(slug);
  const [index, setIndex] = useState(0);
  const { unit, member } = cards[index];
  const [version, setVersion] = useState(stamp);
  const [live, setLive] = useState(published);
  const [draft, setDraft] = useState(() => published ?? parseShowcase(cards[0].member));
  const [tags, setTags] = useState(draft.vibeTags.join(", "));
  const [preview, setPreview] = useState<Showcase | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { ask, prompt } = useConfirmation();

  function updateMilestones(experiences: Milestone[]) {
    setDraft({ ...draft, experiences });
    setMessage("");
  }
  function move(i: number, by: number) {
    const next = [...draft.experiences];
    const [item] = next.splice(i, 1);
    next.splice(i + by, 0, item);
    updateMilestones(next);
  }
  async function save(content: Showcase | null) {
    if (pending) return;
    if (
      !content &&
      !(await ask({
        kind: "discard",
        action: "Gỡ bản cá nhân",
        message:
          "Trang công khai sẽ dùng lại hồ sơ gốc ở tất cả các Ban. Nội dung bạn đang sửa cũng sẽ bị bỏ.",
      }))
    )
      return;
    setPreview(null);
    setPending(true);
    setMessage("");
    setError("");
    try {
      const result = await publishShowcase(content, version);
      if (!result.ok || !result.stamp) {
        setError(result.message);
        return;
      }
      const next = content ?? parseShowcase(cards[0].member);
      setVersion(result.stamp);
      setLive(content);
      setDraft(next);
      setTags(next.vibeTags.join(", "));
      setMessage(result.message);
    } catch {
      setError("Chưa xác nhận được kết quả. Hãy kiểm tra lại kết nối.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="space-y-2">
        <p className="rb-kicker">Cài đặt cá nhân</p>
        <h1>Hồ sơ công khai</h1>
        <p>
          Thông tin này xuất hiện trên trang Rắn Band. Bạn có thể xem trước và sửa tiếp trước khi
          công khai.
        </p>
      </header>
      <section className="rb-panel space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2>{member.name}</h2>
          <span className="rb-chip bg-yellow-200">
            {live ? "Đã công khai" : "Đang dùng hồ sơ gốc"}
          </span>
        </div>
        <p>{member.roleTitle}</p>
        <p className="text-sm text-zinc-600">
          Lead quản lý tên chính thức, vai trò và ảnh.{" "}
          {cards.length > 1 &&
            "Nội dung cá nhân dùng chung cho các Ban. Chọn thẻ để xem trước từng vai trò."}
        </p>
        {cards.length > 1 && (
          <div className="rb-actions">
            {cards.map((c, i) => (
              <button
                key={c.member.id}
                type="button"
                aria-pressed={index === i}
                className={index === i ? "rb-primary" : "rb-light"}
                onClick={() => setIndex(i)}
              >
                {c.unit.unitName}
              </button>
            ))}
          </div>
        )}
      </section>
      <form
        className="rb-form"
        aria-busy={pending}
        onChange={() => {
          setError("");
          setMessage("");
        }}
        onSubmit={(e) => {
          e.preventDefault();
          if (pending) return;
          try {
            setPreview(parseShowcase({ ...draft, vibeTags: tags.split(",") }));
            setError("");
          } catch (error) {
            setError(error instanceof Error ? error.message : "Hãy kiểm tra lại hồ sơ.");
          }
        }}
      >
        <fieldset disabled={pending} className="rb-panel grid min-w-0 gap-4 sm:grid-cols-2">
          {(Object.keys(textFields) as (keyof typeof textFields)[]).map((key) => {
            const [label, maxLength] = textFields[key];
            const props = {
              name: key,
              maxLength,
              value: draft[key],
              onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                setDraft({ ...draft, [key]: e.target.value }),
            };
            return (
              <label
                key={key}
                className={key === "nickname" || key === "currentJob" ? "" : "sm:col-span-2"}
              >
                {label}
                {key === "bioSerious" ? " *" : ""}
                {key === "bioSerious" ? (
                  <textarea {...props} required rows={5} />
                ) : (
                  <input {...props} />
                )}
              </label>
            );
          })}
          <label className="sm:col-span-2">
            Hashtag
            <input
              value={tags}
              maxLength={220}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Guitar, Acoustic, Đồng Nai"
            />
            <small>Tối đa 6 thẻ, ngăn cách bằng dấu phẩy.</small>
          </label>
        </fieldset>
        <fieldset disabled={pending} className="rb-panel min-w-0 space-y-4">
          <h2>Hành trình & kinh nghiệm hoạt động CLB</h2>
          {draft.experiences.map((item, i) => (
            <div key={i} className="space-y-3 rounded-xl border-2 border-zinc-900 bg-[#fffdf7] p-3">
              <div className="rb-row">
                <strong>Dấu mốc {i + 1}</strong>
                <div className="rb-actions">
                  <button
                    type="button"
                    className="rb-light"
                    aria-label={"Đưa lên " + (i + 1)}
                    disabled={!i}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    type="button"
                    className="rb-light"
                    aria-label={"Đưa xuống " + (i + 1)}
                    disabled={i === draft.experiences.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown size={16} />
                  </button>
                  <button
                    type="button"
                    className="rb-danger"
                    aria-label={"Bỏ dấu mốc " + (i + 1)}
                    onClick={() => updateMilestones(draft.experiences.filter((_, j) => i !== j))}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {(Object.keys(milestoneFields) as (keyof Milestone)[]).map((key) => (
                  <label key={key}>
                    {milestoneFields[key][0]}
                    <input
                      required
                      maxLength={milestoneFields[key][1]}
                      value={item[key]}
                      onChange={(e) =>
                        updateMilestones(
                          draft.experiences.map((m, j) =>
                            j === i ? { ...m, [key]: e.target.value } : m,
                          ),
                        )
                      }
                    />
                  </label>
                ))}
              </div>
            </div>
          ))}
          <button
            className="rb-light"
            type="button"
            disabled={draft.experiences.length >= maxMilestones}
            onClick={() =>
              updateMilestones([
                ...draft.experiences,
                { period: "", role: "", institution: "", categoryTag: "" },
              ])
            }
          >
            <Plus size={16} /> Thêm dấu mốc
          </button>
        </fieldset>
        <p className="text-sm">
          Bản nháp chỉ nằm trên trang này. Tránh ghi thông tin riêng tư vì bất kỳ ai cũng có thể xem
          sau khi bạn đăng.
        </p>
        {error && (
          <p role="alert" className="text-rose-800">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="font-bold text-emerald-800">
            {message}{" "}
            <a className="rb-link" href="/#doi-ngu">
              Xem trang công khai
            </a>
          </p>
        )}
        <div className="rb-actions justify-end">
          {live && (
            <button
              type="button"
              className="rb-light"
              disabled={pending}
              onClick={() => save(null)}
            >
              Gỡ bản cá nhân
            </button>
          )}
          <button className="rb-primary" disabled={pending}>
            <Eye size={17} /> {pending ? "Đang lưu…" : "Xem trước"}
          </button>
        </div>
      </form>
      {preview && (
        <TeamLeaderModal
          unit={unit}
          preview={{ member: personalize(member, preview), publish: () => save(preview) }}
          onClose={() => setPreview(null)}
        />
      )}
      {prompt}
    </div>
  );
}
