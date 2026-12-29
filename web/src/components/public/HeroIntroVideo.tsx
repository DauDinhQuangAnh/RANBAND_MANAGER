"use client";

import { useEffect, useRef, useState } from "react";
import { Film, Play, Volume2 } from "lucide-react";
import { BAND_META } from "@/config/band-data";

interface HeroIntroVideoProps {
  isChaotic: boolean;
}

export function HeroIntroVideo({ isChaotic }: HeroIntroVideoProps) {
  const { heroVideo } = BAND_META;
  const [isPlaying, setIsPlaying] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!isPlaying || !videoRef.current) return;
    videoRef.current.play().catch(() => {
      // Trình duyệt vẫn hiển thị thanh điều khiển gốc để người dùng bấm phát thủ công nếu bị chặn.
    });
  }, [isPlaying]);

  return (
    <section
      id="intro-video"
      aria-label={heroVideo.title}
      className="indie-card overflow-hidden rounded-3xl bg-zinc-950"
    >
      {/* Thanh tiêu đề nhỏ gọn theo phong cách Poster Indie */}
      <div
        className={`flex items-center justify-between gap-2 border-b-2 border-zinc-900 px-3.5 py-2.5 transition-colors sm:px-5 ${
          isChaotic ? "bg-violet-50" : "bg-[#fffdf7]"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 border-zinc-900 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-white shadow-[2px_2px_0px_#18181b] ${
              isChaotic ? "bg-[#7c3aed]" : "bg-[#ff5722]"
            }`}
          >
            <Film className="h-3.5 w-3.5" aria-hidden="true" />
            {isChaotic ? heroVideo.badgeChaotic : heroVideo.badgeSerious}
          </span>
          <p className="hidden truncate font-display text-sm font-extrabold text-zinc-900 sm:block sm:text-base">
            {heroVideo.title}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden text-xs font-bold text-zinc-600 sm:inline">
            {heroVideo.subtitle}
          </span>
          <span className="rounded-lg border-2 border-zinc-900 bg-[#facc15] px-2 py-0.5 font-mono text-xs font-extrabold text-zinc-900">
            {heroVideo.durationLabel}
          </span>
        </div>
      </div>

      {/* Khung trình chiếu 16:9 cố định tỷ lệ (CLS = 0) */}
      <div className="relative aspect-video w-full bg-zinc-950">
        {isPlaying ? (
          <>
            <video
              ref={videoRef}
              controls
              autoPlay
              playsInline
              width={heroVideo.width}
              height={heroVideo.height}
              poster={heroVideo.poster}
              preload="auto"
              aria-label={heroVideo.title}
              onError={() => setLoadFailed(true)}
              className="h-full w-full bg-black object-contain"
            >
              <source src={heroVideo.src} type="video/mp4" />
              Trình duyệt của bạn không hỗ trợ phát video HTML5.
            </video>
            {loadFailed ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-zinc-950/92 p-6 text-center text-white">
                <p className="max-w-md text-sm font-semibold text-zinc-200">
                  Không tải được luồng video ngay lúc này. Bạn có thể thử tải lại hoặc mở trực tiếp
                  tệp video.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setLoadFailed(false);
                      videoRef.current?.load();
                    }}
                    className="indie-btn rounded-xl bg-[#facc15] px-4 py-2 text-xs font-extrabold text-zinc-900"
                  >
                    Thử phát lại
                  </button>
                  <a
                    href={heroVideo.src}
                    target="_blank"
                    rel="noreferrer"
                    className="indie-btn rounded-xl bg-[#ff5722] px-4 py-2 text-xs font-extrabold text-white"
                  >
                    Mở video trực tiếp
                  </a>
                </div>
              </div>
            ) : null}
          </>
        ) : (
          <button
            type="button"
            onClick={() => {
              setLoadFailed(false);
              setIsPlaying(true);
            }}
            aria-label={`Phát ${heroVideo.title} (${heroVideo.durationLabel}, có âm thanh)`}
            className="group relative block h-full w-full cursor-pointer overflow-hidden text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#facc15]"
          >
            {/* Ảnh poster 1280x720 nạp tức thì làm ứng viên LCP, giữ trọn bố cục chữ RẮN BAND không bị che */}
            <img
              src={heroVideo.poster}
              alt={`${heroVideo.title} — ${heroVideo.subtitle}`}
              width={1280}
              height={720}
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />

            {/* Lớp chuyển sắc mảnh ở đáy giúp nút Phát nổi rõ mà không che chữ giữa khung */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
              aria-hidden="true"
            />

            {/* Nút Phát đặt gọn ở góc dưới phải (căn giữa gọn trên mobile) */}
            <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-center sm:inset-x-6 sm:bottom-5 sm:justify-between">
              <span className="hidden items-center gap-1.5 rounded-full border-2 border-zinc-900 bg-black/75 px-3 py-1.5 text-xs font-bold text-[#fffdf7] backdrop-blur-sm sm:inline-flex">
                <Volume2 className="h-3.5 w-3.5 text-[#facc15]" aria-hidden="true" />
                Bật loa để nghe trọn nhạc nền
              </span>

              <span
                className={`indie-btn inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-extrabold text-white transition-transform group-hover:-translate-y-0.5 sm:gap-2.5 sm:rounded-2xl sm:px-5 sm:py-3 sm:text-base ${
                  isChaotic
                    ? "bg-[#7c3aed] group-hover:bg-violet-600"
                    : "bg-[#ff5722] group-hover:bg-[#ea580c]"
                }`}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-zinc-900 bg-[#facc15] text-zinc-900 sm:h-7 sm:w-7">
                  <Play className="ml-0.5 h-3 w-3 fill-current sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                </span>
                <span>Xem Intro Ver.04</span>
                <span className="rounded-md bg-black/25 px-1.5 py-0.5 font-mono text-[11px] font-bold sm:text-xs">
                  {heroVideo.durationLabel}
                </span>
              </span>
            </div>
          </button>
        )}
      </div>
    </section>
  );
}
