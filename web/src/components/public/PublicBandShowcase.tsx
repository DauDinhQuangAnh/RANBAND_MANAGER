"use client";
import { useState } from "react";
import Link from "next/link";
import { HeartHandshake, Lock, Mail, Phone, Sparkles } from "lucide-react";
import { BAND_META } from "@/config/band-data";
import { SuggestionModal } from "./SuggestionModal";
import { HeroSection } from "./HeroSection";
import { TeamSection } from "./TeamSection";
import { ActivitySection } from "./ActivitySection";

export function PublicBandShowcase() {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalCategory, setModalCategory] = useState<"review_place" | "song_request">(
    "review_place",
  );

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
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border-2 border-zinc-900 bg-[#fbebca] shadow-[2px_2px_0px_#18181b]">
              <img
                src={BAND_META.logoPath}
                alt=""
                width={40}
                height={40}
                decoding="async"
                className="h-full w-full object-cover"
              />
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
        <HeroSection />
        <TeamSection />
        <ActivitySection openSuggestion={openSuggestion} />
        {/* 4. GÓC CỘNG ĐỒNG & THIỆN NGUYỆN — COMING SOON */}
        <section
          id="thien-nguyen"
          className="scroll-mt-24 indie-card rounded-3xl bg-emerald-50 p-6 sm:p-8"
        >
          <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-white px-3 py-1 text-xs font-extrabold text-emerald-900">
                <HeartHandshake className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                Cộng đồng &amp; Thiện nguyện
              </span>
              <h2 className="font-display text-2xl font-extrabold text-zinc-900">
                Dự án Thiện nguyện Rắn Band
              </h2>
            </div>
            <div className="shrink-0 rounded-2xl border-2 border-zinc-900 bg-zinc-900 px-6 py-3.5 text-center shadow-[4px_4px_0px_#facc15]">
              <p className="font-display text-lg font-extrabold uppercase tracking-widest text-[#facc15]">
                Coming Soon
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer + Thông tin liên hệ */}
      <footer className="mt-10 border-t-2 border-zinc-900 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 text-sm md:flex-row md:items-center md:justify-between sm:px-6">
          <div className="flex flex-col items-center gap-3 text-center md:flex-row md:text-left">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border-2 border-zinc-900 bg-[#fbebca] shadow-[2px_2px_0px_#18181b]">
              <img
                src={BAND_META.logoPath}
                alt=""
                width={44}
                height={44}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-1">
              <p className="font-display text-base font-extrabold">
                {BAND_META.name} • {BAND_META.location}
              </p>
              <p className="text-xs text-zinc-600">
                Âm nhạc mộc mạc • Khám phá Đồng Nai • Năng lượng tích cực
              </p>
            </div>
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

      <SuggestionModal
        open={modalOpen}
        defaultCategory={modalCategory}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
