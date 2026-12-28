"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Compass,
  Guitar,
  HeartHandshake,
  Lock,
  MapPin,
  Mic2,
  Music2,
  Play,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import {
  BAND_MEMBERS,
  BAND_META,
  DONG_NAI_REVIEWS,
  JOURNEY_STEPS,
  LIVE_SESSIONS,
  type BandMemberCard,
} from "@/config/band-data";
import { SuggestionModal } from "./SuggestionModal";

const INSTRUMENT_FILTERS: Array<"Tất cả" | BandMemberCard["instrumentTag"]> = [
  "Tất cả",
  "Vocal",
  "Guitar",
  "Cajon",
  "Organ",
  "Đa năng",
];

export function PublicBandShowcase() {
  const [isChaotic, setIsChaotic] = useState(false);
  const [instrumentFilter, setInstrumentFilter] = useState<
    "Tất cả" | BandMemberCard["instrumentTag"]
  >("Tất cả");
  const [activeMediaTab, setActiveMediaTab] = useState<"live" | "review">("live");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalCategory, setModalCategory] = useState<"review_place" | "song_request">(
    "review_place"
  );

  const visibleMembers =
    instrumentFilter === "Tất cả"
      ? BAND_MEMBERS
      : BAND_MEMBERS.filter((m) => m.instrumentTag === instrumentFilter);

  const heroCopy = isChaotic ? BAND_META.heroChaotic : BAND_META.heroSerious;

  function openSuggestion(category: "review_place" | "song_request") {
    setModalCategory(category);
    setModalOpen(true);
  }

  return (
    <div className="indie-paper-bg min-h-screen text-zinc-900">
      {/* Sticky Indie Header */}
      <header className="sticky top-0 z-30 border-b-2 border-zinc-900 bg-[#fffdf7]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href="#top" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-zinc-900 bg-[#ff5722] text-white shadow-[2px_2px_0px_#18181b]">
              <Music2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-lg font-extrabold tracking-tight">
                  {BAND_META.name}
                </span>
                <span className="rounded-md border border-zinc-900 bg-[#facc15] px-1.5 py-0.5 text-[11px] font-extrabold uppercase">
                  {BAND_META.version}
                </span>
              </div>
              <p className="text-[11px] font-medium text-zinc-600">{BAND_META.location}</p>
            </div>
          </a>

          <nav aria-label="Điều hướng chính" className="hidden items-center gap-5 text-sm font-bold md:flex">
            <a href="#thanh-vien" className="hover:text-[#ff5722]">
              12 Thành viên
            </a>
            <a href="#san-pham" className="hover:text-[#ff5722]">
              Live & Review
            </a>
            <a href="#hanh-trinh" className="hover:text-[#ff5722]">
              Hành trình & Thiện nguyện
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openSuggestion("review_place")}
              className="indie-btn hidden items-center gap-1.5 rounded-xl bg-[#facc15] px-3 py-1.5 text-xs font-extrabold text-zinc-900 sm:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Gửi kèo
            </button>
            <Link
              href="/portal"
              className="indie-btn inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3 py-1.5 text-xs font-bold text-white"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cổng nội bộ</span>
            </Link>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-6xl space-y-16 px-4 py-10 sm:px-6 sm:py-14">
        {/* 1. HERO + CÔNG TẮC 2 NHÂN CÁCH */}
        <section className="indie-card relative overflow-hidden rounded-3xl p-6 sm:p-10">
          <div
            className={`absolute inset-x-0 top-0 h-2.5 transition-colors ${
              isChaotic ? "bg-[#7c3aed]" : "bg-[#ff5722]"
            }`}
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-5 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 px-3 py-1 text-xs font-extrabold uppercase tracking-wide ${
                    isChaotic ? "bg-violet-200 text-violet-950" : "bg-[#facc15] text-zinc-900"
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {heroCopy.badge}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border-2 border-zinc-900 bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-950">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  {BAND_META.memberCount} thành viên
                </span>
              </div>

              <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                {heroCopy.headline}
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-zinc-700 sm:text-lg">
                {heroCopy.subtext}
              </p>

              {/* Công tắc 2 nhân cách: Chế độ Nghệ sĩ <-> Chế độ Bất ổn */}
              <div className="rounded-2xl border-2 border-zinc-900 bg-[#fffdf7] p-4 shadow-[3px_3px_0px_#18181b]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">
                      Công tắc 2 nhân cách Rắn Band
                    </p>
                    <p className="text-sm font-bold text-zinc-900">
                      {isChaotic
                        ? "Đang xem bản thật: Lầy lội hậu trường & bóc phốt"
                        : "Đang xem bản nghiêm túc: Live Session & nhạc cụ"}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isChaotic}
                    onClick={() => setIsChaotic((prev) => !prev)}
                    className={`indie-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold ${
                      isChaotic
                        ? "bg-[#7c3aed] text-white"
                        : "bg-zinc-900 text-[#facc15]"
                    }`}
                  >
                    <span>{isChaotic ? "🤡 Chế độ Bất ổn" : "🎸 Chế độ Nghệ sĩ"}</span>
                    <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px]">
                      Bấm đổi
                    </span>
                  </button>
                </div>
              </div>

              {/* Link-in-Bio Channels */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {BAND_META.channels.facebook.url ? (
                  <a
                    href={BAND_META.channels.facebook.url}
                    target="_blank"
                    rel="noreferrer"
                    className="indie-btn inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-extrabold text-white"
                  >
                    <span>{BAND_META.channels.facebook.label}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-xl border-2 border-dashed border-zinc-900 bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-950">
                    <span>{BAND_META.channels.facebook.label}</span>
                    <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold text-blue-700">
                      {BAND_META.channels.facebook.status}
                    </span>
                  </span>
                )}

                {BAND_META.channels.tiktok.url ? (
                  <a
                    href={BAND_META.channels.tiktok.url}
                    target="_blank"
                    rel="noreferrer"
                    className="indie-btn inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-extrabold text-white"
                  >
                    <span>{BAND_META.channels.tiktok.label}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-xl border-2 border-dashed border-zinc-900 bg-zinc-100 px-4 py-2.5 text-sm font-bold text-zinc-900">
                    <span>{BAND_META.channels.tiktok.label}</span>
                    <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold text-zinc-600">
                      {BAND_META.channels.tiktok.status}
                    </span>
                  </span>
                )}
              </div>
            </div>

            {/* Poster Visual Card (Placeholder gọn đẹp chờ ảnh nhóm & Logo) */}
            <div className="lg:col-span-5">
              <div
                className={`relative rounded-3xl border-2 border-zinc-900 p-6 shadow-[5px_5px_0px_#18181b] transition-colors ${
                  isChaotic ? "bg-violet-100" : "bg-orange-100"
                }`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-1 text-xs font-extrabold uppercase">
                    {isChaotic ? "Hậu trường ver4" : "Poster ver4"}
                  </span>
                  <span className="text-xs font-bold text-zinc-700">
                    [Chờ gắn Logo & Ảnh nhóm]
                  </span>
                </div>

                <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-900 bg-[#fffdf7] px-5 py-9 text-center">
                  <div className="mb-3 text-5xl" aria-hidden="true">
                    {isChaotic ? "🐍🤪🎬" : "🎸🥁🎹"}
                  </div>
                  <p className="font-display text-xl font-extrabold">RẮN BAND • VER4</p>
                  <p className="mt-1 text-xs font-medium text-zinc-600">
                    {isChaotic
                      ? "Đừng để vẻ ngoài cầm đàn đánh lừa — 12 đứa nói nhiều hơn hát!"
                      : "Live Session • Review Đồng Nai • Trend hài • Thiện nguyện"}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {BAND_META.gearHighlights.map((gear) => (
                    <span
                      key={gear}
                      className="rounded-lg border border-zinc-900 bg-white px-2.5 py-1 text-xs font-bold text-zinc-800"
                    >
                      {gear}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. BỘ THẺ BÀI 12 THÀNH VIÊN VER4 */}
        <section id="thanh-vien" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-block rounded-lg border-2 border-zinc-900 bg-[#facc15] px-2.5 py-0.5 text-xs font-extrabold uppercase">
                Đội hình ver4 • 4 đợt tuyển quân
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
                Bộ thẻ bài 12 thành viên Rắn Band
              </h2>
              <p className="mt-1 text-sm text-zinc-600">
                Bấm <strong>Công tắc 2 nhân cách</strong> ở trên để xem 12 thẻ tự lật giữa lời
                giới thiệu nghiêm túc và câu bóc phốt hậu trường!
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Lọc theo vai trò">
              {INSTRUMENT_FILTERS.map((tag) => {
                const active = instrumentFilter === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setInstrumentFilter(tag)}
                    className={`rounded-xl border-2 border-zinc-900 px-3 py-1.5 text-xs font-extrabold transition ${
                      active
                        ? "bg-zinc-900 text-white shadow-[2px_2px_0px_#ff5722]"
                        : "bg-white text-zinc-800 hover:bg-zinc-100"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleMembers.map((member) => (
              <article
                key={member.id}
                className={`indie-card-sm flex flex-col justify-between rounded-2xl p-4 transition-colors ${
                  isChaotic ? "bg-violet-50/70" : "bg-white"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 text-2xl ${
                          member.isPlaceholder ? "bg-zinc-100" : "bg-[#facc15]"
                        }`}
                        aria-hidden="true"
                      >
                        {isChaotic ? member.chaoticEmoji : member.seriousEmoji}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-display text-base font-extrabold">{member.name}</h3>
                          <span className="rounded border border-zinc-900 bg-white px-1.5 py-0.5 text-[10px] font-extrabold">
                            #{String(member.slotNumber).padStart(2, "0")}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-zinc-600">{member.role}</p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border border-zinc-900 px-2 py-0.5 text-[10px] font-extrabold ${
                        member.isPlaceholder
                          ? "bg-zinc-100 text-zinc-600"
                          : "bg-emerald-200 text-emerald-950"
                      }`}
                    >
                      {member.instrumentTag}
                    </span>
                  </div>

                  <p className="mt-3 rounded-xl border border-zinc-900/20 bg-white/90 px-3 py-2.5 text-sm leading-relaxed text-zinc-800">
                    “{isChaotic ? member.chaoticQuote : member.seriousQuote}”
                  </p>
                </div>

                <div className="mt-4 space-y-2 border-t border-zinc-200 pt-3">
                  <div className="flex items-center justify-between text-xs font-bold text-zinc-700">
                    <span>Độ tấu hài</span>
                    <span>{member.stats.comedy}/10</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full border border-zinc-900 bg-white">
                    <div
                      className="h-full bg-[#ff5722]"
                      style={{ width: `${member.stats.comedy * 10}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold text-zinc-700">
                    <span>Tỉ lệ đúng giờ</span>
                    <span>{member.stats.punctuality}/10</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full border border-zinc-900 bg-white">
                    <div
                      className="h-full bg-[#16a34a]"
                      style={{ width: `${member.stats.punctuality * 10}%` }}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 3. GÓC LIVE SESSION & THỔ ĐỊA REVIEW ĐỒNG NAI */}
        <section id="san-pham" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-block rounded-lg border-2 border-zinc-900 bg-emerald-200 px-2.5 py-0.5 text-xs font-extrabold uppercase text-emerald-950">
                4 Trụ cột nội dung
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
                Live Session & Kho Review Đồng Nai
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Chọn chuyên mục nội dung"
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
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {LIVE_SESSIONS.map((item) => (
                <article key={item.id} className="indie-card flex flex-col justify-between rounded-2xl p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg border-2 border-zinc-900 bg-orange-100 px-2.5 py-0.5 text-xs font-extrabold text-orange-950">
                        {item.code}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-zinc-900 bg-zinc-100 px-2.5 py-0.5 text-[11px] font-bold">
                        <Video className="h-3 w-3" aria-hidden="true" />
                        {item.status}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-extrabold">{item.title}</h3>
                    <p className="mt-1.5 text-xs font-bold uppercase tracking-wide text-[#ff5722]">
                      {item.instruments}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-zinc-700">{item.vibeNote}</p>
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
                        Xem clip
                      </a>
                    ) : (
                      <span className="text-xs font-semibold text-zinc-500">
                        Clip sẽ gắn link ngay khi lên sóng
                      </span>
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
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {DONG_NAI_REVIEWS.map((review) => (
                <article key={review.id} className="indie-card flex flex-col justify-between rounded-2xl p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg border-2 border-zinc-900 bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-950">
                        {review.code}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-zinc-900 bg-[#facc15] px-2.5 py-0.5 text-[11px] font-extrabold">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        {review.area}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-extrabold">{review.placeName}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-700">{review.summary}</p>

                    <div className="mt-4 grid grid-cols-3 gap-2">
                      <div className="rounded-xl border border-zinc-900 bg-[#fffdf7] p-2 text-center">
                        <p className="text-[10px] font-bold uppercase text-zinc-500">Đồ ăn/uống</p>
                        <p className="mt-0.5 text-xs font-extrabold">{review.scores.taste}</p>
                      </div>
                      <div className="rounded-xl border border-zinc-900 bg-[#fffdf7] p-2 text-center">
                        <p className="text-[10px] font-bold uppercase text-zinc-500">Nhóm 12 đứa</p>
                        <p className="mt-0.5 text-xs font-extrabold">{review.scores.groupFriendly}</p>
                      </div>
                      <div className="rounded-xl border border-zinc-900 bg-[#fffdf7] p-2 text-center">
                        <p className="text-[10px] font-bold uppercase text-zinc-500">Vibe chill</p>
                        <p className="mt-0.5 text-xs font-extrabold">{review.scores.chill}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-zinc-200 pt-4">
                    <span className="text-xs font-bold text-zinc-500">{review.status}</span>
                    <button
                      type="button"
                      onClick={() => openSuggestion("review_place")}
                      className="text-xs font-extrabold text-zinc-900 underline decoration-2 underline-offset-4 hover:text-[#16a34a]"
                    >
                      Chỉ tụi mình quán khác →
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
                  Biết chỗ đi chơi ngon ở Đồng Nai hay muốn tụi mình hát bài nào?
                </h3>
                <p className="text-sm font-medium text-zinc-800">
                  Gửi thẳng vào hộp thư — cả 12 đứa sẽ đọc trong Cổng nội bộ để chốt lịch quay!
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openSuggestion("review_place")}
              className="indie-btn shrink-0 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-extrabold text-white"
            >
              Gửi đề xuất ngay
            </button>
          </div>
        </section>

        {/* 4. HÀNH TRÌNH VER1 -> VER4 & TẦM NHÌN THIỆN NGUYỆN */}
        <section id="hanh-trinh" className="scroll-mt-24 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="indie-card rounded-3xl p-6 lg:col-span-7">
            <span className="inline-block rounded-lg border-2 border-zinc-900 bg-orange-100 px-2.5 py-0.5 text-xs font-extrabold uppercase text-orange-950">
              Câu chuyện Rắn Band
            </span>
            <h2 className="mt-2 font-display text-2xl font-extrabold">
              Hành trình từ vài người đến ver4 (12 anh em)
            </h2>
            <ol className="mt-5 space-y-4">
              {JOURNEY_STEPS.map((step, index) => (
                <li
                  key={step.tag}
                  className="flex gap-3.5 rounded-2xl border-2 border-zinc-900 bg-[#fffdf7] p-4"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-zinc-900 bg-[#facc15] font-display text-sm font-extrabold">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wide text-[#ff5722]">
                      {step.tag}
                    </p>
                    <h3 className="font-display text-base font-extrabold">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-zinc-700">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="indie-card flex flex-col justify-between rounded-3xl bg-emerald-50 p-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-white px-3 py-1 text-xs font-extrabold text-emerald-900">
                  <HeartHandshake className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  Đang ươm mầm • Dài hạn
                </span>
              </div>
              <h2 className="mt-4 font-display text-2xl font-extrabold text-zinc-900">
                Tầm nhìn Thiện nguyện: Bếp nhỏ trước cổng bệnh viện
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-700">
                Đây là ước mơ lớn nhất mà Rắn Band muốn hướng tới khi nhóm cứng cáp hơn về tổ chức:
                12 anh em cùng nhau đi chợ, tự tay nấu đồ ăn / nước uống đảm bảo vệ sinh và mang đến
                cổng bệnh viện tại <strong>Đồng Nai</strong> chia sẻ với bệnh nhân và người nhà.
              </p>
              <ul className="mt-4 space-y-2 text-sm font-medium text-zinc-800">
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                  Đặt an toàn vệ sinh thực phẩm lên hàng đầu
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                  Tôn trọng sự riêng tư và lòng tự trọng của người nhận
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                  Minh bạch tuyệt đối mọi hoạt động khi triển khai
                </li>
              </ul>
            </div>

            <div className="mt-6 rounded-2xl border-2 border-dashed border-zinc-900 bg-white p-4 text-xs font-semibold text-zinc-700">
              Giai đoạn hiện tại (ver4 sơ bộ): Nhóm tập trung xây kênh truyền thông và mài giũa âm
              nhạc trước để tạo nền tảng bền vững cho hành trình này.
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-10 border-t-2 border-zinc-900 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-sm sm:flex-row sm:px-6">
          <div className="text-center sm:text-left">
            <p className="font-display font-extrabold">
              {BAND_META.name} ({BAND_META.version}) • {BAND_META.location}
            </p>
            <p className="text-xs text-zinc-600">
              12 thành viên • Âm nhạc mộc mạc • Truyền thông bài bản • Hài hước chân thật
            </p>
          </div>
          <Link
            href="/portal"
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-zinc-100 px-3.5 py-2 text-xs font-extrabold text-zinc-900 hover:bg-[#facc15]"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Đăng nhập Cổng thành viên (/portal)
          </Link>
        </div>
      </footer>

      <SuggestionModal
        open={modalOpen}
        defaultCategory={modalCategory}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
