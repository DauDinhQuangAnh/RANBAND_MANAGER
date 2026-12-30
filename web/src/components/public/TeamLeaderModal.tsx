"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Award,
  Briefcase,
  Calendar,
  ChevronRight,
  Crown,
  GraduationCap,
  Mail,
  Phone,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import type { LeadershipUnit, PublicMemberProfile } from "@/config/members";
import { MemberStageBackdrop } from "./MemberStageBackdrop";
import { decodeShowcase, personalize, profileKey, type Showcase } from "@/lib/member-showcase";

interface TeamLeaderModalProps {
  unit: LeadershipUnit | null;
  onClose: () => void;
  preview?: { member: PublicMemberProfile; publish: () => void };
}

function isPointerOutsideDialog(e: React.PointerEvent<HTMLDialogElement>, dialog: HTMLDialogElement) {
  const rect = dialog.getBoundingClientRect();
  return (
    e.clientX < rect.left ||
    e.clientX > rect.right ||
    e.clientY < rect.top ||
    e.clientY > rect.bottom
  );
}

export function TeamLeaderModal({ unit, onClose, preview }: TeamLeaderModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);
  const [selection, setSelectedMember] = useState<PublicMemberProfile | null>(null);
  const [published, setPublished] = useState<Record<string, Showcase>>({});
  const selectedMember =
    preview?.member ?? (selection && personalize(selection, published[profileKey(selection.id)]));

  useEffect(() => {
    if (!unit || preview) return;
    const controller = new AbortController();
    fetch("/api/member-profiles", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return;
        const data = await response.json();
        if (!controller.signal.aborted) setPublished(Object.fromEntries(Object.entries(data).map(([key, value]) => [key, decodeShowcase(value)])));
      })
      .catch(() => {
        // Keep the original cards available when offline.
      });
    return () => controller.abort();
  }, [unit, preview]);

  useEffect(() => {
    if (!unit) {
      setSelectedMember(null);
      return;
    }
    // Với thẻ Leader (1 nhân sự duy nhất), mở thẳng hồ sơ chi tiết hoành tráng!
    if (unit.members.length === 1) {
      setSelectedMember(unit.members[0]);
    } else {
      setSelectedMember(null);
    }
  }, [unit]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (unit && !dialog.open) {
      dialog.showModal();
    } else if (!unit && dialog.open) {
      dialog.close();
    }
  }, [unit]);

  const hasMultipleMembers = !preview && (unit?.members.length ?? 0) > 1;
  const activePhoto = selectedMember?.photo ?? null;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      onClose={onClose}
      onPointerDown={(e) => {
        if ("closedBy" in HTMLDialogElement.prototype) return;
        const dialog = dialogRef.current;
        pressedOutsideRef.current = Boolean(dialog && isPointerOutsideDialog(e, dialog));
      }}
      onPointerUp={(e) => {
        if ("closedBy" in HTMLDialogElement.prototype) return;
        const dialog = dialogRef.current;
        if (pressedOutsideRef.current && dialog && isPointerOutsideDialog(e, dialog)) {
          onClose();
        }
        pressedOutsideRef.current = false;
      }}
      aria-labelledby="unit-modal-title"
      className="indie-dialog m-auto max-h-[90vh] w-[calc(100%-1.5rem)] max-w-5xl overflow-y-auto rounded-2xl border-2 border-zinc-900 bg-[#fffdf7] p-0 text-zinc-900 shadow-[6px_6px_0px_#18181b] [overflow-wrap:anywhere] sm:w-[calc(100%-3rem)]"
    >
      {unit ? (
        <div>
          {/* Modal Header with Breadcrumb */}
          <div
            className={`sticky top-0 z-20 flex items-center justify-between gap-3 border-b-2 border-zinc-900 px-5 py-4 ${unit.accentBg} ${unit.accentText}`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              {selectedMember && hasMultipleMembers ? (
                <button
                  type="button"
                  onClick={() => setSelectedMember(null)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-1 text-xs font-extrabold text-zinc-900 hover:bg-zinc-100"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Quay lại Ban</span>
                </button>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border-2 border-zinc-900 bg-zinc-900 px-2.5 py-1 text-xs font-extrabold uppercase text-[#facc15]">
                  {!hasMultipleMembers && !preview ? <Crown className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                  {preview ? "Xem trước" : unit.badge}
                </span>
              )}
              <h2 id="unit-modal-title" className="truncate font-display text-lg font-extrabold">
                {selectedMember ? selectedMember.name : unit.unitName}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng cửa sổ"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-zinc-900 bg-white text-zinc-900 hover:bg-zinc-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Tầng 2: Giới thiệu Ban + Danh sách sơ bộ thành viên */}
          {!selectedMember ? (
            <div className="space-y-5 p-5 sm:p-6">
              <div className="rounded-2xl border-2 border-zinc-900 bg-white p-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">
                  Giới thiệu {unit.unitName}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-800">
                  {unit.unitDescription}
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 font-display text-sm font-extrabold uppercase tracking-wide text-zinc-800">
                    <Users className="h-4 w-4" aria-hidden="true" />
                    Thành viên ({unit.members.length})
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {unit.members.map((original) => {
                    const member = personalize(original, published[profileKey(original.id)]);
                    const memberPhoto = member.photo ?? null;
                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => setSelectedMember(original)}
                        className="indie-btn group flex items-center justify-between gap-3 rounded-xl bg-white p-3.5 text-left"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className={`relative flex h-14 w-14 shrink-0 items-end justify-center overflow-hidden rounded-xl border-2 border-zinc-900 text-2xl shadow-[2px_2px_0px_#18181b] ${
                              member.isLeaderOrHead ? "bg-[#facc15]" : unit.accentBg
                            }`}
                          >
                            <div
                              className="pointer-events-none absolute inset-0 opacity-20"
                              style={{
                                backgroundImage: "radial-gradient(#18181b 1px, transparent 1px)",
                                backgroundSize: "8px 8px",
                              }}
                            />
                            {memberPhoto ? (
                              <img
                                src={memberPhoto}
                                alt={member.name}
                                loading="eager"
                                decoding="async"
                                className="relative z-10 h-full w-full object-contain object-bottom"
                              />
                            ) : (
                              <span className="relative z-10 self-center" aria-hidden="true">
                                {member.avatarEmoji}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-display text-sm font-extrabold leading-snug text-zinc-900 group-hover:text-[#ff5722]">
                              {member.name}
                            </p>
                            <p className="mt-0.5 text-xs font-semibold leading-snug text-zinc-600">
                              {member.shortRole}
                            </p>
                            {member.nickname ? (
                              <p className="mt-0.5 text-[11px] text-zinc-500">
                                Biệt danh: {member.nickname}
                              </p>
                            ) : null}
                          </div>
                        </div>
                        <ChevronRight
                          className="h-4 w-4 shrink-0 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-zinc-900"
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* Tầng 3: Hồ sơ Chi tiết Thành viên / Leader — Spotlight Poster rộng rãi đồng bộ cho MỌI thành viên */
            <div className="space-y-5 p-5 sm:p-7">
              {/* Hero Poster Profile Card */}
              <div className="group relative grid grid-cols-1 overflow-hidden rounded-2xl border-2 border-zinc-900 bg-white shadow-[4px_4px_0px_#18181b] md:grid-cols-12">
                {/* Cột trái: Sân khấu chân dung hoành tráng có vòng xoay & đạo cụ theo Ban */}
                <div
                  className={`relative flex min-h-[280px] flex-col justify-between overflow-hidden border-b-2 border-zinc-900 md:col-span-5 md:min-h-[320px] md:border-b-0 md:border-r-2 ${unit.accentBg}`}
                >
                  <MemberStageBackdrop theme={unit.id} />

                  <div className="relative z-20 flex items-center justify-between gap-2 p-3.5">
                    <span className="inline-flex items-center gap-1 rounded-lg border-2 border-zinc-900 bg-zinc-900 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#facc15] shadow-[2px_2px_0px_#ff5722]">
                      {selectedMember.isLeaderOrHead ? (
                        <Crown className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                      )}
                      {selectedMember.isLeaderOrHead ? unit.badge : unit.unitName}
                    </span>
                  </div>

                  <div
                    className={`relative z-10 flex flex-1 justify-center px-4 ${
                      activePhoto ? "items-end" : "items-center pb-6"
                    }`}
                  >
                    {activePhoto ? (
                      <img
                        src={activePhoto}
                        alt={selectedMember.name}
                        loading="eager"
                        decoding="async"
                        fetchPriority="high"
                        className="max-h-[250px] max-w-full w-auto object-contain object-bottom drop-shadow-[0_14px_18px_rgba(24,24,27,0.34)] transition-transform duration-300 group-hover:scale-[1.04] sm:max-h-[285px]"
                      />
                    ) : (
                      <div className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-zinc-900 bg-[#fffdf7] text-5xl shadow-[5px_5px_0px_#18181b]">
                        <span aria-hidden="true">{selectedMember.avatarEmoji}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Cột phải: Danh tính, vai trò & thẻ thông tin nổi bật */}
                <div className="flex flex-col justify-center space-y-3.5 p-5 sm:p-7 md:col-span-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-zinc-900 bg-zinc-100 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-zinc-800">
                      {unit.cardTitle}
                    </span>
                    {selectedMember.nickname ? (
                      <span className="rounded-full border-2 border-zinc-900 bg-[#facc15] px-2.5 py-0.5 text-xs font-extrabold">
                        {selectedMember.nickname}
                      </span>
                    ) : null}
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-3xl">
                      {selectedMember.name}
                    </h3>
                    <p className="mt-1 text-sm font-extrabold text-[#ff5722] sm:text-base">
                      {selectedMember.roleTitle}
                    </p>
                  </div>

                  {selectedMember.currentJob || selectedMember.educationLabel ? (
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      {selectedMember.currentJob ? (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-zinc-900 bg-zinc-900 px-3 py-1 text-xs font-extrabold text-white">
                          <Briefcase className="h-3.5 w-3.5 text-[#facc15]" aria-hidden="true" />
                          {selectedMember.currentJob}
                        </span>
                      ) : null}
                      {selectedMember.educationLabel ? (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-900 bg-[#fffdf7] px-3 py-1 text-xs font-bold text-zinc-800">
                          <GraduationCap className="h-3.5 w-3.5 text-[#ff5722]" aria-hidden="true" />
                          {selectedMember.educationLabel}
                        </span>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedMember.vibeTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg border-2 border-zinc-900 bg-[#fffdf7] px-2.5 py-1 text-xs font-extrabold text-zinc-900 shadow-[2px_2px_0px_#18181b]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Giới thiệu & Câu nói đặc trưng */}
              <div className="space-y-3 rounded-2xl border-2 border-zinc-900 bg-white p-5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">
                  Giới thiệu
                </p>
                <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-800">{selectedMember.bio}</p>

                {selectedMember.signatureLine ? (
                  <blockquote className="rounded-xl border-l-4 border-zinc-900 bg-[#fffdf7] px-4 py-2.5 text-sm font-semibold italic text-zinc-800">
                    “{selectedMember.signatureLine}”
                  </blockquote>
                ) : null}
              </div>

              {/* Hành trình & Kinh nghiệm hoạt động CLB — đồng bộ cho mọi thành viên */}
              <div className="space-y-4 rounded-2xl border-2 border-zinc-900 bg-white p-5 shadow-[3px_3px_0px_#18181b]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-zinc-900/10 pb-3">
                  <h4 className="flex items-center gap-2 font-display text-base font-extrabold text-zinc-900">
                    <Award className="h-5 w-5 text-[#ff5722]" aria-hidden="true" />
                    Hành trình &amp; Kinh nghiệm hoạt động CLB
                  </h4>
                  {selectedMember.experiences && selectedMember.experiences.length > 0 ? (
                    <span className="rounded-full border border-zinc-900 bg-[#facc15] px-2.5 py-0.5 text-[11px] font-extrabold">
                      {selectedMember.experiences.length} dấu mốc nổi bật
                    </span>
                  ) : (
                    <span className="rounded-full border border-zinc-900 bg-zinc-100 px-2.5 py-0.5 text-[11px] font-bold text-zinc-600">
                      Đang cập nhật
                    </span>
                  )}
                </div>

                {selectedMember.experiences && selectedMember.experiences.length > 0 ? (
                  <ol className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                    {selectedMember.experiences.map((exp, index) => (
                      <li
                        key={index}
                        className="rounded-xl border-2 border-zinc-900 bg-[#fffdf7] p-4 shadow-[2px_2px_0px_#18181b]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 rounded-md border border-zinc-900 bg-zinc-900 px-2.5 py-0.5 text-[11px] font-extrabold text-[#facc15]">
                            <Calendar className="h-3 w-3" aria-hidden="true" />
                            {exp.period}
                          </span>
                          <span
                            className={`rounded-md border border-zinc-900 px-2 py-0.5 text-[11px] font-extrabold ${exp.accentClass}`}
                          >
                            {exp.categoryTag}
                          </span>
                        </div>

                        <p className="mt-2 font-display text-base font-extrabold leading-snug text-zinc-900">
                          {exp.role}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-zinc-600">
                          {exp.institution}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <div className="rounded-xl border-2 border-dashed border-zinc-900/25 bg-[#fffdf7] px-4 py-5 text-center text-sm font-medium text-zinc-600">
                    Đang cập nhật các dấu mốc hoạt động, CLB và thành tích nổi bật của{" "}
                    <strong className="text-zinc-900">{selectedMember.name}</strong>.
                  </div>
                )}
              </div>

              {/* Liên hệ nhanh (nếu có) */}
              {selectedMember.contact ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-zinc-900 bg-[#facc15]/40 p-4">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-800">
                    Liên hệ trực tiếp Leader
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={selectedMember.contact.phoneHref}
                      className="inline-flex items-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-white px-3 py-1.5 text-xs font-extrabold text-zinc-900 hover:bg-[#facc15]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#ff5722]" aria-hidden="true" />
                      {selectedMember.contact.phoneDisplay}
                    </a>
                    <a
                      href={selectedMember.contact.emailHref}
                      className="inline-flex items-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-white px-3 py-1.5 text-xs font-extrabold text-zinc-900 hover:bg-[#facc15]"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#ff5722]" aria-hidden="true" />
                      {selectedMember.contact.email}
                    </a>
                  </div>
                </div>
              ) : null}

              <div className="flex items-center justify-between pt-1">
                {preview ? (
                  <button type="button" className="rb-primary" onClick={preview.publish}>
                    Công khai
                  </button>
                ) : hasMultipleMembers ? (
                  <button
                    type="button"
                    onClick={() => setSelectedMember(null)}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-white px-4 py-2 text-xs font-extrabold text-zinc-900 hover:bg-zinc-100"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Xem thành viên khác trong {unit.unitName}
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-zinc-500">
                    Rắn Band • Đồng Nai
                  </span>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="indie-btn rounded-xl bg-zinc-900 px-4 py-2 text-xs font-extrabold text-white"
                >
                  {preview ? "Sửa tiếp" : "Đóng"}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </dialog>
  );
}
