import { useState } from "react";
import { Compass, Guitar, MapPin, Mic2, Play } from "lucide-react";
import { DONG_NAI_REVIEWS, LIVE_SESSIONS } from "@/config/band-data";

export function ActivitySection({
  openSuggestion,
}: {
  openSuggestion: (category: "review_place" | "song_request") => void;
}) {
  const [activeMediaTab, setActiveMediaTab] = useState<"live" | "review">("live");
  return (
    <section id="hoat-dong" className="scroll-mt-24 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-block rounded-lg border-2 border-zinc-900 bg-emerald-200 px-2.5 py-0.5 text-xs font-extrabold uppercase text-emerald-950">
            Hoạt động nổi bật
          </span>
          <h2 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
            Live Session & Khám phá Đồng Nai
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Chọn chuyên mục hoạt động"
          className="inline-flex rounded-2xl border-2 border-zinc-900 bg-white p-1 shadow-[3px_3px_0px_#18181b]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeMediaTab === "live"}
            onClick={() => setActiveMediaTab("live")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              activeMediaTab === "live"
                ? "bg-[#ff5722] text-white"
                : "text-zinc-700 hover:bg-zinc-100"
            }`}
          >
            <Guitar className="h-4 w-4" aria-hidden="true" />
            Live Session
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeMediaTab === "review"}
            onClick={() => setActiveMediaTab("review")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              activeMediaTab === "review"
                ? "bg-[#16a34a] text-white"
                : "text-zinc-700 hover:bg-zinc-100"
            }`}
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Review Đồng Nai
          </button>
        </div>
      </div>

      {activeMediaTab === "live" ? (
        <div
          className={`grid grid-cols-1 gap-5 ${LIVE_SESSIONS.length > 1 ? "md:grid-cols-2" : ""}`}
        >
          {LIVE_SESSIONS.map((item) => (
            <article
              key={item.id}
              className="indie-card flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-lg border-2 border-zinc-900 bg-orange-100 px-2.5 py-0.5 text-xs font-extrabold text-orange-950">
                    {item.vibeTag}
                  </span>
                  <span
                    className={`rounded-full border-2 border-zinc-900 px-3 py-0.5 text-[11px] font-extrabold ${
                      item.status === "Đang tiến hành"
                        ? "bg-[#facc15] text-zinc-900"
                        : "bg-zinc-100 text-zinc-800"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-2xl font-extrabold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">{item.summary}</p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-zinc-200 pt-4">
                {item.videoUrl ? (
                  <a
                    href={item.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="indie-btn inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-extrabold text-white"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Xem video
                  </a>
                ) : (
                  <span className="text-xs font-bold text-zinc-600">{item.status}</span>
                )}
                <button
                  type="button"
                  onClick={() => openSuggestion("song_request")}
                  className="text-xs font-extrabold text-zinc-900 underline decoration-2 underline-offset-4 hover:text-[#ff5722]"
                >
                  Yêu cầu bài hát →
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : DONG_NAI_REVIEWS.length === 0 ? (
        <div className="indie-card flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="font-display text-xl font-extrabold text-zinc-900">
              Review Đồng Nai — Coming Soon
            </p>
            <p className="text-sm text-zinc-600">
              Chưa có tập nào lên sóng — tụi mình sẽ cập nhật ngay khi bắt đầu chuỗi khám phá Đồng
              Nai.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openSuggestion("review_place")}
            className="indie-btn shrink-0 rounded-xl bg-[#16a34a] px-4 py-2 text-xs font-extrabold text-white"
          >
            Gợi ý địa điểm →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {DONG_NAI_REVIEWS.map((review) => (
            <article
              key={review.id}
              className="indie-card flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border-2 border-zinc-900 bg-[#facc15] px-2.5 py-0.5 text-[11px] font-extrabold">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    {review.area}
                  </span>
                  <span className="text-xs font-bold text-zinc-500">{review.status}</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-extrabold">{review.placeName}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">{review.summary}</p>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div className="rounded-xl border border-zinc-900 bg-[#fffdf7] p-2 text-center">
                    <p className="text-[10px] font-bold uppercase text-zinc-500">Không khí</p>
                    <p className="mt-0.5 text-xs font-extrabold">{review.scores.vibe}</p>
                  </div>
                  <div className="rounded-xl border border-zinc-900 bg-[#fffdf7] p-2 text-center">
                    <p className="text-[10px] font-bold uppercase text-zinc-500">Trải nghiệm</p>
                    <p className="mt-0.5 text-xs font-extrabold">{review.scores.taste}</p>
                  </div>
                  <div className="rounded-xl border border-zinc-900 bg-[#fffdf7] p-2 text-center">
                    <p className="text-[10px] font-bold uppercase text-zinc-500">Đi cùng nhóm</p>
                    <p className="mt-0.5 text-xs font-extrabold">{review.scores.hangout}</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end border-t border-zinc-200 pt-4">
                <button
                  type="button"
                  onClick={() => openSuggestion("review_place")}
                  className="text-xs font-extrabold text-zinc-900 underline decoration-2 underline-offset-4 hover:text-[#16a34a]"
                >
                  Gợi ý thêm địa điểm →
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Callout Banner gửi kèo */}
      <div className="indie-card-sm flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#facc15] p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 bg-white">
            <Mic2 className="h-5 w-5 text-zinc-900" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-lg font-extrabold">
              Biết chỗ hay ở Đồng Nai hay muốn tụi mình hát bài nào?
            </h3>
            <p className="text-sm font-medium text-zinc-800">
              Nhắn cho Rắn Band — tụi mình đọc hết để lên lịch cho số tiếp theo!
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => openSuggestion("review_place")}
          className="indie-btn shrink-0 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-extrabold text-white"
        >
          Gửi đề xuất
        </button>
      </div>
    </section>
  );
}
