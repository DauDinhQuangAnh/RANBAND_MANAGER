"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
  Compass,
  Crown,
  GraduationCap,
  Guitar,
  HeartHandshake,
  Lock,
  Mail,
  MapPin,
  Mic2,
  Music2,
  Phone,
  Play,
  Sparkles,
  Users,
} from "lucide-react";
import {
  BAND_META,
  DONG_NAI_REVIEWS,
  LEADERSHIP_UNITS,
  LIVE_SESSIONS,
  type LeadershipUnit,
} from "@/config/band-data";
import { SuggestionModal } from "./SuggestionModal";
import { TeamLeaderModal } from "./TeamLeaderModal";

export function PublicBandShowcase() {
  const [isChaotic, setIsChaotic] = useState(false);
  const [activeMediaTab, setActiveMediaTab] = useState<"live" | "review">("live");
  const [selectedUnit, setSelectedUnit] = useState<LeadershipUnit | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalCategory, setModalCategory] = useState<"review_place" | "song_request">(
    "review_place"
  );

  const heroCopy = isChaotic ? BAND_META.heroChaotic : BAND_META.heroSerious;
  const leaderUnit = LEADERSHIP_UNITS[0];
  const departmentUnits = LEADERSHIP_UNITS.slice(1);

  function openSuggestion(category: "review_place" | "song_request") {
    setModalCategory(category);
    setModalOpen(true);
  }

  function renderLeaderSpotlightCard(unit: LeadershipUnit) {
    const cutoutSrc = isChaotic
      ? unit.leaderPhotoChaotic || unit.leaderPhotoSerious
      : unit.leaderPhotoSerious || unit.leaderPhotoChaotic;

    return (
      <button
        key={unit.id}
        type="button"
        onClick={() => setSelectedUnit(unit)}
        className={`indie-btn group grid w-full grid-cols-1 overflow-hidden rounded-3xl text-left transition-colors md:grid-cols-12 ${
          isChaotic ? "bg-violet-50/95" : "bg-white"
        }`}
      >
        {/* Cột trái: Khung chân dung lớn cho ảnh tách nền của Leader */}
        <div
          className={`relative flex min-h-[300px] flex-col justify-between overflow-hidden border-b-2 border-zinc-900 md:col-span-5 md:min-h-[360px] md:border-b-0 md:border-r-2 ${unit.accentBg}`}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage: "radial-gradient(#18181b 1.3px, transparent 1.3px)",
              backgroundSize: "14px 14px",
            }}
          />
          <div
            className={`pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full ${unit.haloColor}`}
          />
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-zinc-900/25" />

          <div className="relative z-10 flex items-center justify-between gap-2 p-4">
            <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-zinc-900 bg-zinc-900 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#facc15] shadow-[2px_2px_0px_#ff5722]">
              <Crown className="h-3.5 w-3.5" aria-hidden="true" />
              {unit.badge}
            </span>
            {unit.leaderCurrentJob ? (
              <span className="inline-flex items-center gap-1 rounded-full border-2 border-zinc-900 bg-white px-2.5 py-0.5 text-xs font-extrabold text-zinc-900">
                <Briefcase className="h-3 w-3 text-[#ff5722]" aria-hidden="true" />
                {unit.leaderCurrentJob}
              </span>
            ) : null}
          </div>

          <div className="relative z-10 flex flex-1 items-end justify-center px-4 pt-2">
            {cutoutSrc ? (
              <img
                src={cutoutSrc}
                alt={unit.leaderName}
                className="h-[290px] w-auto object-contain object-bottom drop-shadow-[0_14px_16px_rgba(24,24,27,0.3)] transition-transform duration-300 group-hover:scale-[1.04] sm:h-[325px]"
              />
            ) : (
              <div className="mb-7 flex flex-col items-center justify-center text-center">
                <div className="flex h-32 w-32 items-center justify-center rounded-full border-2 border-zinc-900 bg-[#fffdf7] text-6xl shadow-[5px_5px_0px_#18181b] transition-transform duration-300 group-hover:-translate-y-1">
                  <span aria-hidden="true">
                    {isChaotic ? unit.leaderEmojiChaotic : unit.leaderEmojiSerious}
                  </span>
                </div>
                <span className="mt-3.5 rounded-full border border-dashed border-zinc-900/60 bg-white/85 px-3 py-1 text-[11px] font-bold text-zinc-800">
                  Khung chân dung tách nền Leader
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Cột phải: Thông tin hoành tráng của Leader (IT + Dấu ấn UIT) */}
        <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-7">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-zinc-900 bg-orange-100 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-orange-950">
                {unit.cardTitle}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md border border-zinc-900/20 bg-zinc-100 px-2.5 py-0.5 text-[11px] font-bold text-zinc-700">
                <GraduationCap className="h-3.5 w-3.5 text-zinc-800" aria-hidden="true" />
                ĐH CNTT – ĐHQG-HCM (UIT)
              </span>
            </div>

            <div>
              <h3 className="font-display text-2xl font-extrabold tracking-tight text-zinc-900 group-hover:text-[#ff5722] sm:text-3xl">
                {unit.leaderName}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-700 sm:text-base">
                {isChaotic ? unit.shortTaglineChaotic : unit.shortTaglineSerious}
              </p>
            </div>

            {unit.leaderHighlights && unit.leaderHighlights.length > 0 ? (
              <div className="space-y-2 pt-1">
                <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-zinc-500">
                  <Award className="h-3.5 w-3.5 text-[#ff5722]" aria-hidden="true" />
                  Dấu ấn hoạt động nổi bật (2021 – 2024)
                </p>
                <div className="flex flex-wrap gap-2">
                  {unit.leaderHighlights.map((hl) => (
                    <span
                      key={hl}
                      className="rounded-xl border-2 border-zinc-900 bg-[#fffdf7] px-3 py-1.5 text-xs font-extrabold text-zinc-900 shadow-[2px_2px_0px_#18181b]"
                    >
                      {hl}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="mt-6 flex items-center justify-between border-t-2 border-zinc-900/10 pt-4 text-sm font-extrabold text-zinc-900">
            <span>
              Xem hồ sơ chi tiết &amp; {unit.members[0]?.experiences?.length ?? 0} dấu mốc UIT
            </span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-zinc-900 bg-[#facc15] transition group-hover:translate-x-1 group-hover:bg-[#ff5722] group-hover:text-white">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
        </div>
      </button>
    );
  }

  function renderUnitCard(unit: LeadershipUnit, isFeaturedLeader: boolean) {
    const cutoutSrc = isChaotic
      ? unit.leaderPhotoChaotic || unit.leaderPhotoSerious
      : unit.leaderPhotoSerious || unit.leaderPhotoChaotic;

    return (
      <button
        key={unit.id}
        type="button"
        onClick={() => setSelectedUnit(unit)}
        className={`indie-btn group flex h-full w-full flex-col overflow-hidden rounded-3xl text-left transition-colors ${
          isChaotic ? "bg-violet-50/90" : "bg-white"
        }`}
      >
        {/* Khung chân dung dọc cỡ lớn sẵn sàng cho ảnh tách nền PNG/WebP */}
        <div
          className={`relative flex w-full flex-col justify-between overflow-hidden border-b-2 border-zinc-900 ${
            isFeaturedLeader ? "h-80 sm:h-[340px]" : "h-72 sm:h-80"
          } ${unit.accentBg}`}
        >
          {/* Họa tiết chấm nhẹ + hào quang phía sau nhân vật tách nền */}
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage: "radial-gradient(#18181b 1.2px, transparent 1.2px)",
              backgroundSize: "14px 14px",
            }}
          />
          <div
            className={`pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full ${unit.haloColor}`}
          />

          {/* Top badges */}
          <div className="relative z-10 flex items-center justify-between gap-2 p-4">
            <span className="rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-zinc-900 shadow-[2px_2px_0px_#18181b]">
              {unit.badge}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-zinc-900 bg-white/95 px-2.5 py-0.5 text-xs font-extrabold text-zinc-900">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              {unit.members.length}
            </span>
          </div>

          {/* Ảnh tách nền (nếu đã có) hoặc khung chân dung sẵn chờ thả hình */}
          <div className="relative z-10 flex flex-1 items-end justify-center px-4">
            {cutoutSrc ? (
              <img
                src={cutoutSrc}
                alt={unit.leaderName}
                className="max-h-full w-auto object-contain object-bottom drop-shadow-[0_12px_14px_rgba(24,24,27,0.28)] transition-transform duration-300 group-hover:scale-[1.04]"
              />
            ) : (
              <div className="mb-5 flex flex-col items-center justify-center text-center">
                <div className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-zinc-900 bg-[#fffdf7] text-5xl shadow-[4px_4px_0px_#18181b] transition-transform duration-300 group-hover:-translate-y-1">
                  <span aria-hidden="true">
                    {isChaotic ? unit.leaderEmojiChaotic : unit.leaderEmojiSerious}
                  </span>
                </div>
                <span className="mt-3 rounded-full border border-dashed border-zinc-900/60 bg-white/80 px-3 py-0.5 text-[11px] font-bold text-zinc-700">
                  Khung sẵn ảnh tách nền
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Phần nội dung dưới thẻ */}
        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#ff5722]">
              {unit.cardTitle}
            </p>
            <h3 className="mt-1 font-display text-xl font-extrabold leading-snug text-zinc-900 group-hover:text-[#ff5722]">
              {unit.leaderName}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-700">
              {isChaotic ? unit.shortTaglineChaotic : unit.shortTaglineSerious}
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-zinc-200 pt-3.5 text-xs font-extrabold text-zinc-900">
            <span>
              {isFeaturedLeader ? "Xem chi tiết Leader" : "Xem Ban & Thành viên"}
            </span>
            <ArrowRight
              className="h-4 w-4 transition group-hover:translate-x-1 group-hover:text-[#ff5722]"
              aria-hidden="true"
            />
          </div>
        </div>
      </button>
    );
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
              <span className="font-display text-lg font-extrabold tracking-tight">
                {BAND_META.name}
              </span>
              <p className="text-[11px] font-medium text-zinc-600">{BAND_META.location}</p>
            </div>
          </a>

          <nav
            aria-label="Điều hướng chính"
            className="hidden items-center gap-5 text-sm font-bold md:flex"
          >
            <a href="#doi-ngu" className="hover:text-[#ff5722]">
              Các Ban
            </a>
            <a href="#hoat-dong" className="hover:text-[#ff5722]">
              Âm nhạc & Khám phá
            </a>
            <a href="#thien-nguyen" className="hover:text-[#ff5722]">
              Cộng đồng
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
              href="/portal/login"
              className="indie-btn inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3 py-1.5 text-xs font-bold text-white"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nội bộ</span>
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
              </div>

              <h1 className="font-display text-3xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl">
                <span className="block">{heroCopy.headlineLines[0]}</span>
                <span className="block">{heroCopy.headlineLines[1]}</span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-zinc-700 sm:text-lg">
                {heroCopy.subtext}
              </p>

              {/* Công tắc 2 nhân cách */}
              <div className="rounded-2xl border-2 border-zinc-900 bg-[#fffdf7] p-4 shadow-[3px_3px_0px_#18181b]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">
                      Hai sắc thái của Rắn Band
                    </p>
                    <p className="text-sm font-bold text-zinc-900">
                      {isChaotic
                        ? "Bản hậu trường: Vui nhộn & tự nhiên"
                        : "Bản sân khấu: Mộc mạc & chỉn chu"}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isChaotic}
                    onClick={() => setIsChaotic((prev) => !prev)}
                    className={`indie-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold ${
                      isChaotic ? "bg-[#7c3aed] text-white" : "bg-zinc-900 text-[#facc15]"
                    }`}
                  >
                    <span>{isChaotic ? "🤡 Chế độ Bất ổn" : "🎸 Chế độ Nghệ sĩ"}</span>
                    <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px]">
                      Đổi góc nhìn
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

            {/* Clean Indie Poster Card */}
            <div className="lg:col-span-5">
              <div
                className={`relative rounded-3xl border-2 border-zinc-900 p-6 shadow-[5px_5px_0px_#18181b] transition-colors ${
                  isChaotic ? "bg-violet-100" : "bg-orange-100"
                }`}
              >
                <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-zinc-900 bg-[#fffdf7] px-5 py-10 text-center">
                  <div className="mb-3 text-5xl" aria-hidden="true">
                    {isChaotic ? "🐍🤪🎶" : "🎸🥁🎹"}
                  </div>
                  <p className="font-display text-2xl font-extrabold tracking-tight">RẮN BAND</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-widest text-zinc-500">
                    Đồng Nai
                  </p>
                  <p className="mt-3 max-w-xs text-xs leading-relaxed text-zinc-600">
                    {isChaotic
                      ? "Tấu hài tự nhiên, hát mộc hết mình — năng lượng tích cực mỗi cuối tuần."
                      : "Âm nhạc mộc mạc, hành trình khám phá Đồng Nai và những hoạt động ý nghĩa."}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                  {BAND_META.pillars.map((pillar) => (
                    <span
                      key={pillar}
                      className="rounded-lg border border-zinc-900 bg-white px-2.5 py-1 text-xs font-bold text-zinc-800"
                    >
                      {pillar}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. BỐ CỤC 1-TRÊN / 3-DƯỚI: LEADER CHÍNH GIỮA HÀNG TRÊN, 3 TRƯỞNG BAN HÀNG DƯỚI */}
        <section id="doi-ngu" className="scroll-mt-24 space-y-8">
          <div className="text-center">
            <span className="inline-block rounded-lg border-2 border-zinc-900 bg-[#facc15] px-3 py-0.5 text-xs font-extrabold uppercase">
              Đội ngũ & Các Ban
            </span>
            <h2 className="mt-2.5 font-display text-3xl font-extrabold sm:text-4xl">
              Leader & Các Trưởng Ban
            </h2>
            <p className="mt-1.5 text-sm text-zinc-600">
              Bấm vào từng thẻ để xem <strong>giới thiệu Ban</strong> và{" "}
              <strong>thông tin chi tiết thành viên</strong>.
            </p>
          </div>

          {/* Hàng 1: Leader đứng 1 hàng riêng chính giữa — Spotlight Card hoành tráng */}
          {leaderUnit ? (
            <div className="mx-auto max-w-4xl">
              {renderLeaderSpotlightCard(leaderUnit)}
            </div>
          ) : null}

          {/* Hàng 2: 3 thẻ Trưởng Ban cỡ lớn bên dưới */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {departmentUnits.map((unit) => renderUnitCard(unit, false))}
          </div>
        </section>

        {/* 3. ÂM NHẠC (LIVE SESSION) & KHÁM PHÁ ĐỒNG NAI */}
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
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {LIVE_SESSIONS.map((item) => (
                <article
                  key={item.id}
                  className="indie-card flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg border-2 border-zinc-900 bg-orange-100 px-2.5 py-0.5 text-xs font-extrabold text-orange-950">
                        {item.vibeTag}
                      </span>
                      <span className="rounded-full border border-zinc-900 bg-zinc-100 px-2.5 py-0.5 text-[11px] font-bold">
                        {item.status}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-extrabold">{item.title}</h3>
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
                      <span className="text-xs font-semibold text-zinc-500">Đang chuẩn bị phát sóng</span>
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

        {/* 4. GÓC CỘNG ĐỒNG & THIỆN NGUYỆN (TINH GỌN) */}
        <section
          id="thien-nguyen"
          className="scroll-mt-24 indie-card rounded-3xl bg-emerald-50 p-6 sm:p-8"
        >
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-white px-3 py-1 text-xs font-extrabold text-emerald-900">
                <HeartHandshake className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                Hướng tới cộng đồng
              </span>
              <h2 className="font-display text-2xl font-extrabold text-zinc-900">
                Thiện nguyện — Chia sẻ những bữa ăn ấm áp
              </h2>
              <p className="text-sm leading-relaxed text-zinc-700">
                Bên cạnh âm nhạc và những chuyến đi vui vẻ, Rắn Band ấp ủ hành trình tự tay chuẩn bị
                những phần ăn, thức uống sạch sẽ để trao gửi trước cổng bệnh viện tại{" "}
                <strong>Đồng Nai</strong> — lan tỏa chút ấm áp từ chính niềm vui của tuổi trẻ.
              </p>
            </div>
            <div className="shrink-0 rounded-2xl border-2 border-zinc-900 bg-white px-5 py-4 text-center shadow-[3px_3px_0px_#18181b]">
              <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                Dự án dài hạn
              </p>
              <p className="mt-1 font-display text-lg font-extrabold text-zinc-900">
                Đang ươm mầm
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer + Thông tin liên hệ */}
      <footer className="mt-10 border-t-2 border-zinc-900 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 text-sm md:flex-row md:items-center md:justify-between sm:px-6">
          <div className="space-y-1 text-center md:text-left">
            <p className="font-display text-base font-extrabold">
              {BAND_META.name} • {BAND_META.location}
            </p>
            <p className="text-xs text-zinc-600">
              Âm nhạc mộc mạc • Khám phá Đồng Nai • Năng lượng tích cực
            </p>
          </div>

          <div className="flex flex-col items-center gap-2 md:items-start">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500">
              Liên hệ — {BAND_META.contact.fullName}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
              <a
                href={BAND_META.contact.phoneHref}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-[#fffdf7] px-3 py-1.5 text-xs font-extrabold text-zinc-900 hover:bg-[#facc15]"
              >
                <Phone className="h-3.5 w-3.5 text-[#ff5722]" aria-hidden="true" />
                <span>{BAND_META.contact.phoneDisplay}</span>
              </a>
              <a
                href={BAND_META.contact.emailHref}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-[#fffdf7] px-3 py-1.5 text-xs font-extrabold text-zinc-900 hover:bg-[#facc15]"
              >
                <Mail className="h-3.5 w-3.5 text-[#ff5722]" aria-hidden="true" />
                <span>{BAND_META.contact.email}</span>
              </a>
            </div>
          </div>

          <div className="flex justify-center md:justify-end">
            <Link
              href="/portal/login"
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-zinc-100 px-3.5 py-2 text-xs font-extrabold text-zinc-900 hover:bg-[#facc15]"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Cổng nội bộ
            </Link>
          </div>
        </div>
      </footer>

      <TeamLeaderModal
        unit={selectedUnit}
        isChaotic={isChaotic}
        onClose={() => setSelectedUnit(null)}
      />

      <SuggestionModal
        open={modalOpen}
        defaultCategory={modalCategory}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
