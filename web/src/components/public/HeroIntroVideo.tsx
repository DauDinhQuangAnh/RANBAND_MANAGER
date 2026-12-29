"use client";

import { useEffect, useRef, useState } from "react";
import { Film, Play } from "lucide-react";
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
    <div
      id="intro-video"
      className="relative aspect-video w-full overflow-hidden rounded-2xl border-2 border-zinc-900 bg-zinc-950"
    >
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
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-zinc-950/92 p-4 text-center text-white">
              <p className="max-w-xs text-xs font-semibold text-zinc-200 sm:text-sm">
                Không tải được luồng video ngay lúc này. Bạn có thể thử lại hoặc mở trực tiếp.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLoadFailed(false);
                    videoRef.current?.load();
                  }}
                  className="indie-btn rounded-xl bg-[#facc15] px-3 py-1.5 text-xs font-extrabold text-zinc-900"
                >
                  Thử lại
                </button>
                <a
                  href={heroVideo.src}
                  target="_blank"
                  rel="noreferrer"
                  className="indie-btn rounded-xl bg-[#ff5722] px-3 py-1.5 text-xs font-extrabold text-white"
                >
                  Mở video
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
          {/* Poster WebP 1280x720 nạp tức thì làm ứng viên LCP, giữ trọn dòng chữ RẮN BAND không bị che */}
          <img
            src={heroVideo.poster}
            alt={`${heroVideo.title} — ${heroVideo.subtitle}`}
            width={1280}
            height={720}
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />

          {/* Lớp chuyển sắc nhẹ ở đáy giúp nút Phát nổi rõ */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
            aria-hidden="true"
          />

          {/* Nhãn góc trên trái gọn gàng */}
          <span
            className={`absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-lg border-2 border-zinc-900 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-[2px_2px_0px_#18181b] ${
              isChaotic ? "bg-[#7c3aed]" : "bg-[#ff5722]"
            }`}
          >
            <Film className="h-3 w-3" aria-hidden="true" />
            Intro Ver.04
          </span>

          {/* Nút Phát nhỏ gọn góc dưới phải (căn giữa gọn trên mobile) — không che logo giữa khung */}
          <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-center sm:inset-x-3 sm:bottom-3 sm:justify-end">
            <span
              className={`indie-btn inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-extrabold text-white transition-transform group-hover:-translate-y-0.5 ${
                isChaotic
                  ? "bg-[#7c3aed] group-hover:bg-violet-600"
                  : "bg-[#ff5722] group-hover:bg-[#ea580c]"
              }`}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-zinc-900 bg-[#facc15] text-zinc-900">
                <Play className="ml-0.5 h-2.5 w-2.5 fill-current" aria-hidden="true" />
              </span>
              <span>Xem Intro</span>
              <span className="rounded bg-black/25 px-1.5 py-0.5 font-mono text-[10px] font-bold">
                {heroVideo.durationLabel}
              </span>
            </span>
          </div>
        </button>
      )}
    </div>
  );
}
