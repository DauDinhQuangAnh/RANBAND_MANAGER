"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronRight, Sparkles, Users, X } from "lucide-react";
import type { LeadershipUnit, PublicMemberProfile } from "@/config/band-data";

interface TeamLeaderModalProps {
  unit: LeadershipUnit | null;
  isChaotic: boolean;
  onClose: () => void;
}

export function TeamLeaderModal({ unit, isChaotic, onClose }: TeamLeaderModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedMember, setSelectedMember] = useState<PublicMemberProfile | null>(null);

  useEffect(() => {
    setSelectedMember(null);
  }, [unit?.id]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (unit && !dialog.open) {
      dialog.showModal();
    } else if (!unit && dialog.open) {
      dialog.close();
    }
  }, [unit]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      aria-labelledby="unit-modal-title"
      className="indie-dialog m-auto w-[calc(100%-2rem)] max-w-2xl rounded-2xl border-2 border-zinc-900 bg-[#fffdf7] p-0 text-zinc-900 shadow-[6px_6px_0px_#18181b]"
    >
      {unit ? (
        <div>
          {/* Modal Header with Breadcrumb */}
          <div
            className={`flex items-center justify-between gap-3 border-b-2 border-zinc-900 px-5 py-4 ${unit.accentBg} ${unit.accentText}`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              {selectedMember ? (
                <button
                  type="button"
                  onClick={() => setSelectedMember(null)}
                  className="inline-flex items-center gap-1 rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-1 text-xs font-extrabold text-zinc-900 hover:bg-zinc-100"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Quay lại Ban</span>
                </button>
              ) : (
                <span className="rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-1 text-xs font-extrabold uppercase text-zinc-900">
                  {unit.badge}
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

          {/* Body: Tầng 2 (Giới thiệu Ban + Danh sách sơ bộ) HOẶC Tầng 3 (Chi tiết thành viên) */}
          {!selectedMember ? (
            <div className="space-y-5 p-5 sm:p-6">
              {/* Giới thiệu Ban */}
              <div className="rounded-2xl border-2 border-zinc-900 bg-white p-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">
                  Giới thiệu {unit.unitName}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-800">
                  {unit.unitDescription}
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {unit.unitHighlights.map((item) => (
                    <li
                      key={item}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-900/20 bg-[#fffdf7] px-2.5 py-1 text-xs font-semibold text-zinc-800"
                    >
                      <Sparkles className="h-3 w-3 text-[#ff5722]" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Thông tin sơ bộ các thành viên trong Ban */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 font-display text-sm font-extrabold uppercase tracking-wide text-zinc-800">
                    <Users className="h-4 w-4" aria-hidden="true" />
                    Thành viên ({unit.members.length})
                  </h3>
                  <span className="text-xs font-medium text-zinc-500">
                    Bấm vào từng thành viên để xem chi tiết
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {unit.members.map((member) => {
                    const memberPhoto = isChaotic
                      ? member.photoChaotic || member.photoSerious
                      : member.photoSerious || member.photoChaotic;
                    return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => setSelectedMember(member)}
                      className="indie-btn group flex items-center justify-between gap-3 rounded-xl bg-white p-3.5 text-left"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-12 w-12 shrink-0 items-end justify-center overflow-hidden rounded-xl border-2 border-zinc-900 text-xl ${
                            member.isLeaderOrHead ? "bg-[#facc15]" : "bg-zinc-100"
                          }`}
                        >
                          {memberPhoto ? (
                            <img
                              src={memberPhoto}
                              alt={member.name}
                              className="h-full w-full object-contain object-bottom"
                            />
                          ) : (
                            <span className="self-center" aria-hidden="true">
                              {isChaotic ? member.avatarEmojiChaotic : member.avatarEmojiSerious}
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
                          <p className="mt-0.5 text-[11px] text-zinc-500">
                            Biệt danh: {member.nickname}
                          </p>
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
            /* Tầng 3: Thông tin chi tiết thành viên */
            <div className="space-y-5 p-5 sm:p-6">
              <div className="flex flex-col gap-4 rounded-2xl border-2 border-zinc-900 bg-white p-5 sm:flex-row sm:items-center">
                <div
                  className={`flex h-28 w-28 shrink-0 items-end justify-center overflow-hidden rounded-2xl border-2 border-zinc-900 text-4xl shadow-[3px_3px_0px_#18181b] ${
                    isChaotic ? "bg-violet-100" : unit.accentBg
                  }`}
                >
                  {(isChaotic
                    ? selectedMember.photoChaotic || selectedMember.photoSerious
                    : selectedMember.photoSerious || selectedMember.photoChaotic) ? (
                    <img
                      src={
                        (isChaotic
                          ? selectedMember.photoChaotic || selectedMember.photoSerious
                          : selectedMember.photoSerious || selectedMember.photoChaotic)!
                      }
                      alt={selectedMember.name}
                      className="h-full w-full object-contain object-bottom drop-shadow-[0_6px_8px_rgba(24,24,27,0.22)]"
                    />
                  ) : (
                    <span className="self-center" aria-hidden="true">
                      {isChaotic
                        ? selectedMember.avatarEmojiChaotic
                        : selectedMember.avatarEmojiSerious}
                    </span>
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-2xl font-extrabold text-zinc-900">
                      {selectedMember.name}
                    </h3>
                    <span className="rounded-full border border-zinc-900 bg-[#fffdf7] px-2.5 py-0.5 text-xs font-bold">
                      “{selectedMember.nickname}”
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#ff5722]">{selectedMember.roleTitle}</p>
                  <p className="text-xs font-semibold text-zinc-500">{unit.unitName}</p>
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border-2 border-zinc-900 bg-white p-5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">
                  {isChaotic ? "Góc hậu trường bất ổn" : "Giới thiệu"}
                </p>
                <p className="text-sm leading-relaxed text-zinc-800">
                  {isChaotic ? selectedMember.bioChaotic : selectedMember.bioSerious}
                </p>

                <blockquote className="rounded-xl border-l-4 border-zinc-900 bg-[#fffdf7] px-4 py-2.5 text-sm font-semibold italic text-zinc-800">
                  “{selectedMember.signatureLine}”
                </blockquote>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedMember.vibeTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border border-zinc-900 bg-zinc-50 px-2.5 py-1 text-xs font-bold text-zinc-800"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border-2 border-zinc-900 bg-white p-3.5">
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span>Năng lượng sân khấu</span>
                    <span>{selectedMember.stats.energy}/10</span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full border border-zinc-900 bg-[#fffdf7]">
                    <div
                      className="h-full bg-[#ff5722]"
                      style={{ width: `${selectedMember.stats.energy * 10}%` }}
                    />
                  </div>
                </div>
                <div className="rounded-xl border-2 border-zinc-900 bg-white p-3.5">
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span>Độ hài hước</span>
                    <span>{selectedMember.stats.comedy}/10</span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full border border-zinc-900 bg-[#fffdf7]">
                    <div
                      className="h-full bg-[#16a34a]"
                      style={{ width: `${selectedMember.stats.comedy * 10}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedMember(null)}
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-white px-4 py-2 text-xs font-extrabold text-zinc-900 hover:bg-zinc-100"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Xem thành viên khác trong {unit.unitName}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="indie-btn rounded-xl bg-zinc-900 px-4 py-2 text-xs font-extrabold text-white"
                >
                  Đóng
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </dialog>
  );
}
