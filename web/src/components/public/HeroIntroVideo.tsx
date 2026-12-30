"use client";

import { useRef, useState } from "react";
import { Film, Play, X } from "lucide-react";
import { BAND_META } from "@/config/band-data";

export function HeroIntroVideo() {
  const { heroVideo } = BAND_META;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  return (
    <>
      <div
        id="intro-video"
        className="relative aspect-video w-full overflow-hidden rounded-2xl border-2 border-zinc-900 bg-zinc-950"
      >
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => {
            dialogRef.current?.showModal();
            setLoadFailed(false);
            setOpen(true);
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
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-lg border-2 border-zinc-900 bg-[#ff5722] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-[2px_2px_0px_#18181b]">
            <Film className="h-3 w-3" aria-hidden="true" />
            Intro Ver.04
          </span>

          {/* Nút Phát nhỏ gọn góc dưới phải (căn giữa gọn trên mobile) — không che logo giữa khung */}
          <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-center sm:inset-x-3 sm:bottom-3 sm:justify-end">
            <span className="indie-btn inline-flex items-center gap-2 rounded-xl bg-[#ff5722] px-3 py-1.5 text-xs font-extrabold text-white transition-transform group-hover:-translate-y-0.5 group-hover:bg-[#ea580c]">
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
      </div>

      <dialog
        ref={dialogRef}
        aria-label={heroVideo.title}
        className="indie-dialog m-auto w-[94vw] max-w-5xl overflow-hidden rounded-2xl border-2 border-zinc-900 bg-zinc-950 p-0 shadow-[5px_5px_0px_#18181b]"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onClose={() => {
          videoRef.current?.pause();
          setOpen(false);
        }}
      >
        <div className="flex items-center justify-between gap-2 bg-[#fffdf7] px-3 py-1.5 text-zinc-900">
          <h2 className="font-display text-sm font-extrabold sm:text-lg">{heroVideo.title}</h2>
          <button
            type="button"
            aria-label="Đóng video"
            onClick={() => dialogRef.current?.close()}
            className="indie-btn grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl bg-[#facc15] hover:bg-orange-400"
          >
            <X size={21} aria-hidden="true" />
          </button>
        </div>
        {open && (
          <div className="relative aspect-video max-h-[calc(90dvh-4rem)] w-full bg-black">
            <video
              ref={videoRef}
              src={heroVideo.src}
              controls
              autoPlay
              playsInline
              disablePictureInPicture
              width={heroVideo.width}
              height={heroVideo.height}
              poster={heroVideo.poster}
              aria-label={heroVideo.title}
              onError={() => setLoadFailed(true)}
              className="h-full w-full object-contain"
            >
              Trình duyệt của bạn không hỗ trợ phát video HTML5.
            </video>
            {loadFailed && (
              <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-zinc-950 p-3 text-center text-sm text-white">
                Không tải được video. Bạn thử lại nhé!
                <button
                  type="button"
                  onClick={() => {
                    setLoadFailed(false);
                    videoRef.current?.load();
                  }}
                  className="indie-btn rounded-xl bg-[#facc15] px-3 py-2 font-extrabold text-zinc-900"
                >
                  Thử lại
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
