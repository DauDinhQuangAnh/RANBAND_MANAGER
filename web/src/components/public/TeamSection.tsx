import { useEffect, useState } from "react";
import { Crown } from "lucide-react";
import { MemberStageBackdrop } from "./MemberStageBackdrop";
import { TeamLeaderModal } from "./TeamLeaderModal";
import { LEADERSHIP_UNITS, type LeadershipUnit } from "@/config/members";

const preloadedImageUrls = new Set<string>();

function preloadImageUrls(urls: Array<string | null | undefined>) {
  if (typeof window === "undefined") return;
  for (const url of urls) {
    if (!url || preloadedImageUrls.has(url)) continue;
    preloadedImageUrls.add(url);
    const img = new window.Image();
    img.decoding = "async";
    img.src = url;
    if (typeof img.decode === "function") {
      img.decode().catch(() => {
        // Bỏ qua lỗi decode ngầm (ảnh vẫn nằm trong cache HTTP)
      });
    }
  }
}

function collectUnitMemberPhotos(unit: LeadershipUnit): string[] {
  const urls: string[] = [];
  for (const member of unit.members) {
    if (member.photo) urls.push(member.photo);
  }
  return urls;
}

export function TeamSection() {
  const [selectedUnit, setSelectedUnit] = useState<LeadershipUnit | null>(null);
  // Âm thầm nạp trước bộ ảnh thành viên trong các Ban khi trình duyệt rảnh
  // để bấm vào Ban Âm nhạc / Truyền thông / Hậu cần hiện ảnh tức thì (kể cả trên mobile).
  useEffect(() => {
    const allMemberUrls = LEADERSHIP_UNITS.flatMap(collectUnitMemberPhotos);
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === "function") {
      const idleId = win.requestIdleCallback(() => preloadImageUrls(allMemberUrls), {
        timeout: 1500,
      });
      return () => {
        if (typeof win.cancelIdleCallback === "function") {
          win.cancelIdleCallback(idleId);
        }
      };
    }

    const timerId = window.setTimeout(() => preloadImageUrls(allMemberUrls), 600);
    return () => window.clearTimeout(timerId);
  }, []);

  const leaderUnit = LEADERSHIP_UNITS.find((u) => u.id === "leader");
  const truyenThongUnit = LEADERSHIP_UNITS.find((u) => u.id === "truyen-thong");
  const amNhacUnit = LEADERSHIP_UNITS.find((u) => u.id === "am-nhac");
  const hauCanUnit = LEADERSHIP_UNITS.find((u) => u.id === "hau-can");
  function renderPosterCard(unit: LeadershipUnit) {
    const cutoutSrc = unit.leaderPhoto;
    const cornerLabel = unit.id === "leader" ? unit.badge : unit.leaderRole;

    return (
      <button
        key={unit.id}
        type="button"
        onClick={() => setSelectedUnit(unit)}
        onPointerEnter={() => preloadImageUrls(collectUnitMemberPhotos(unit))}
        onFocus={() => preloadImageUrls(collectUnitMemberPhotos(unit))}
        aria-label={`${unit.leaderName} — ${cornerLabel}`}
        className="indie-btn group flex w-full flex-col overflow-hidden rounded-3xl bg-white text-center transition-colors"
      >
        {/* Khung chân dung Poster đồng đều cho cả Leader & 3 Trưởng Ban */}
        <div
          className={`homepage-stage-bg relative flex h-80 w-full flex-col justify-between overflow-hidden border-b-2 border-zinc-900 sm:h-[340px] ${unit.accentBg}`}
        >
          <MemberStageBackdrop theme={unit.id} />

          {/* Nhãn góc trên trái tối giản, đồng nhất 4 thẻ */}
          <div className="relative z-20 flex items-center justify-start p-3.5">
            <span className="inline-flex items-center gap-1 rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-zinc-900 shadow-[2px_2px_0px_#18181b]">
              {unit.id === "leader" ? (
                <Crown className="h-3.5 w-3.5 text-[#ff5722]" aria-hidden="true" />
              ) : null}
              {cornerLabel}
            </span>
          </div>

          {/* Ảnh tách nền (đứng sát đáy) hoặc huy hiệu trung tâm */}
          <div
            className={`relative z-10 flex flex-1 justify-center px-4 ${
              cutoutSrc ? "items-end" : "items-center pb-6"
            }`}
          >
            {cutoutSrc ? (
              <img
                src={cutoutSrc}
                alt={unit.leaderName}
                decoding="async"
                fetchPriority="high"
                className="max-h-[275px] max-w-full w-auto object-contain object-bottom drop-shadow-[0_14px_18px_rgba(24,24,27,0.34)] transition-transform duration-300 group-hover:scale-[1.04] sm:max-h-[295px]"
              />
            ) : (
              <div className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-zinc-900 bg-[#fffdf7] text-5xl shadow-[5px_5px_0px_#18181b] transition-transform duration-300 group-hover:-translate-y-1">
                <span aria-hidden="true">{unit.leaderEmoji}</span>
              </div>
            )}
          </div>
        </div>

        {/* Chỉ giữ tên thành viên gọn sạch, không chú thích — bấm vào xem toàn bộ chi tiết */}
        <div className="px-4 py-3.5">
          <h3 className="font-display text-lg font-extrabold leading-snug text-zinc-900 group-hover:text-[#ff5722] sm:text-xl">
            {unit.leaderName}
          </h3>
        </div>
      </button>
    );
  }
  return (
    <>
      <section id="doi-ngu" className="scroll-mt-24 space-y-8">
        <div className="text-center">
          <span className="inline-block rounded-lg border-2 border-zinc-900 bg-[#facc15] px-3 py-0.5 text-xs font-extrabold uppercase">
            Đội ngũ & Các Ban
          </span>
          <h2 className="mt-2.5 font-display text-3xl font-extrabold sm:text-4xl">
            Đội Ngũ Nhân Sự
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:grid-rows-2 md:items-center">
          {/* Trên giữa: Leader */}
          {leaderUnit ? (
            <div className="md:col-start-2 md:row-start-1">{renderPosterCard(leaderUnit)}</div>
          ) : null}

          {/* Trái — đẩy lên chính giữa theo chiều dọc giữa Leader và Ban Âm nhạc */}
          {truyenThongUnit ? (
            <div className="md:col-start-1 md:row-span-2 md:row-start-1 md:self-center">
              {renderPosterCard(truyenThongUnit)}
            </div>
          ) : null}

          {/* Dưới giữa: Trưởng Ban Âm nhạc */}
          {amNhacUnit ? (
            <div className="md:col-start-2 md:row-start-2">{renderPosterCard(amNhacUnit)}</div>
          ) : null}

          {/* Phải — đẩy lên chính giữa theo chiều dọc giữa Leader và Ban Âm nhạc */}
          {hauCanUnit ? (
            <div className="md:col-start-3 md:row-span-2 md:row-start-1 md:self-center">
              {renderPosterCard(hauCanUnit)}
            </div>
          ) : null}
        </div>
      </section>
      <TeamLeaderModal unit={selectedUnit} onClose={() => setSelectedUnit(null)} />
    </>
  );
}
