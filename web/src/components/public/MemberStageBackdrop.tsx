"use client";

import { useId } from "react";
import { DiagonalLeaderProp } from "./stage/LeaderProp";
import { DiagonalGuitarProp } from "./stage/GuitarProp";
import { DiagonalMediaProp } from "./stage/MediaProp";
import { DiagonalLogisticsProp } from "./stage/LogisticsProp";
import type { LeadershipUnitId } from "@/config/members";

interface MemberStageBackdropProps {
  theme: LeadershipUnitId;
  /** Dùng phiên bản gọn hơn trong modal chi tiết thành viên */
  compact?: boolean;
}

const THEME_CONFIG: Record<
  LeadershipUnitId,
  {
    rayFill: string;
    auraCore: string;
    auraMid: string;
    auraEdge: string;
    discFill: string;
    ringStroke: string;
    orbitText: string;
    guitarBodyTop: string;
    guitarBodyMid: string;
    guitarBodyEdge: string;
  }
> = {
  leader: {
    rayFill: "rgba(255, 247, 214, 0.34)",
    auraCore: "#fef3c7",
    auraMid: "#fde047",
    auraEdge: "#ff7a29",
    discFill: "rgba(255, 251, 235, 0.56)",
    ringStroke: "#18181b",
    orbitText: "★ RẮN BAND • LEADER • ĐIỀU HÀNH & KẾT NỐI • MUSIC SAVE MY LIFE • ĐỒNG NAI •",
    guitarBodyTop: "#fff9eb",
    guitarBodyMid: "#fde68a",
    guitarBodyEdge: "#d97706",
  },
  "truyen-thong": {
    rayFill: "rgba(255, 253, 247, 0.44)",
    auraCore: "#fffdf7",
    auraMid: "#fef08a",
    auraEdge: "#fda4af",
    discFill: "rgba(255, 253, 247, 0.58)",
    ringStroke: "#4c0519",
    orbitText: "★ RẮN BAND • BAN TRUYỀN THÔNG • CONTENT & MEDIA • ĐỒNG NAI • STORYTELLER •",
    guitarBodyTop: "#fff9eb",
    guitarBodyMid: "#fde68a",
    guitarBodyEdge: "#d97706",
  },
  "am-nhac": {
    rayFill: "rgba(255, 253, 247, 0.44)",
    auraCore: "#fffdf7",
    auraMid: "#fef08a",
    auraEdge: "#7dd3fc",
    discFill: "rgba(255, 253, 247, 0.58)",
    ringStroke: "#0c4a6e",
    orbitText: "★ RẮN BAND • BAN ÂM NHẠC • LIVE SESSION • ACOUSTIC • ĐỒNG NAI • RẮN BAND •",
    guitarBodyTop: "#fffdf7",
    guitarBodyMid: "#fed7aa",
    guitarBodyEdge: "#ea580c",
  },
  "hau-can": {
    rayFill: "rgba(255, 253, 247, 0.42)",
    auraCore: "#fffdf7",
    auraMid: "#fef08a",
    auraEdge: "#6ee7b7",
    discFill: "rgba(255, 253, 247, 0.56)",
    ringStroke: "#064e3b",
    orbitText: "★ RẮN BAND • BAN HẬU CẦN • ĐỒNG NAI • KHÁM PHÁ & SỰ KIỆN • THIỆN NGUYỆN •",
    guitarBodyTop: "#fff9eb",
    guitarBodyMid: "#fde68a",
    guitarBodyEdge: "#d97706",
  },
};

/**
 * Sân khấu hậu cảnh minh họa đồng bộ theo chủ đề cho Leader và cả 3 Ban (dùng cho thẻ trang chủ lẫn modal chi tiết):
 * - Hào quang tỏa sáng + tia sunburst xoay chậm + vòng chữ tròn Indie Poster
 * - Đạo cụ đặc trưng đặt chéo sau lưng: Hệ thống quản lý & Vương miện (Leader), Cuộn phim & Clapperboard (Truyền thông), Guitar Acoustic (Âm nhạc), La bàn & Định vị (Hậu cần)
 * - Dùng React.useId() để tránh trùng SVG gradient/textPath ID khi nhiều thẻ hiển thị cùng lúc
 */
export function MemberStageBackdrop({ theme, compact = false }: MemberStageBackdropProps) {
  const uid = useId().replace(/:/g, "");
  const haloGradId = `stageHalo-${uid}`;
  const woodGradId = `guitarWood-${uid}`;
  const crownGradId = `leaderCrown-${uid}`;
  const orbitPathId = `stageOrbit-${uid}`;

  const cfg = THEME_CONFIG[theme];
  const rayFill = cfg.rayFill;
  const auraCore = cfg.auraCore;
  const auraMid = cfg.auraMid;
  const ringStroke = cfg.ringStroke;
  const sparkAccent = "#fffdf7";

  const svgSizeClass = compact
    ? "h-[255px] w-[255px] sm:h-[285px] sm:w-[285px]"
    : "h-[330px] w-[330px] sm:h-[370px] sm:w-[370px]";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Chấm halftone cổ điển kiểu Poster Indie */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: "radial-gradient(#18181b 1.25px, transparent 1.25px)",
          backgroundSize: "14px 14px",
        }}
      />

      <svg
        viewBox="0 0 380 380"
        className={`absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 overflow-visible ${svgSizeClass}`}
      >
        <defs>
          <radialGradient id={haloGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={auraCore} stopOpacity="0.92" />
            <stop offset="54%" stopColor={auraMid} stopOpacity="0.48" />
            <stop offset="100%" stopColor={cfg.auraEdge} stopOpacity="0" />
          </radialGradient>

          <radialGradient id={woodGradId} cx="48%" cy="46%" r="60%">
            <stop offset="0%" stopColor={cfg.guitarBodyTop} />
            <stop offset="68%" stopColor={cfg.guitarBodyMid} />
            <stop offset="100%" stopColor={cfg.guitarBodyEdge} />
          </radialGradient>

          <linearGradient id={crownGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="52%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>

          <path
            id={orbitPathId}
            d="M 190,190 m -134,0 a 134,134 0 1,1 268,0 a 134,134 0 1,1 -268,0"
          />
        </defs>

        {/* Lớp 1: Tia Sunburst xoay chậm */}
        <g
          className="leader-spin-slow"
          style={{ transformOrigin: "190px 190px", transformBox: "view-box" }}
        >
          {Array.from({ length: 16 }).map((_, idx) => (
            <polygon
              key={idx}
              points="190,190 177,22 203,22"
              fill={rayFill}
              transform={`rotate(${idx * 22.5} 190 190)`}
            />
          ))}
        </g>

        {/* Lớp 2: Vầng hào quang tỏa nhịp + đĩa Vinyl đồng tâm */}
        <g
          className="leader-halo-pulse"
          style={{ transformOrigin: "190px 190px", transformBox: "view-box" }}
        >
          <circle cx="190" cy="190" r="154" fill={`url(#${haloGradId})`} />
        </g>
        <circle
          cx="190"
          cy="190"
          r="112"
          fill={cfg.discFill}
          stroke={ringStroke}
          strokeWidth="2.5"
          strokeOpacity="0.32"
        />
        <circle
          cx="190"
          cy="190"
          r="96"
          fill="none"
          stroke={ringStroke}
          strokeWidth="1.2"
          strokeOpacity="0.18"
        />
        <circle
          cx="190"
          cy="190"
          r="80"
          fill="none"
          stroke={ringStroke}
          strokeWidth="1"
          strokeOpacity="0.14"
        />

        {/* Lớp 3: Vòng nét đứt + hạt quỹ đạo xoay ngược chiều */}
        <g
          className="leader-spin-reverse"
          style={{ transformOrigin: "190px 190px", transformBox: "view-box" }}
        >
          <circle
            cx="190"
            cy="190"
            r="122"
            fill="none"
            stroke={ringStroke}
            strokeWidth="2.2"
            strokeDasharray="8 9"
            strokeLinecap="round"
            strokeOpacity="0.4"
          />
          <circle cx="190" cy="68" r="4.5" fill="#facc15" stroke="#18181b" strokeWidth="1.8" />
          <circle cx="312" cy="190" r="3.5" fill="#fffdf7" stroke="#18181b" strokeWidth="1.8" />
          <circle cx="190" cy="312" r="4" fill="#ff5722" stroke="#18181b" strokeWidth="1.8" />
          <circle cx="68" cy="190" r="3.5" fill="#facc15" stroke="#18181b" strokeWidth="1.8" />
        </g>

        {/* Lớp 4: Vòng chữ Poster Indie xoay chậm bao quanh */}
        <g
          className="leader-spin-slow"
          style={{ transformOrigin: "190px 190px", transformBox: "view-box" }}
        >
          <text
            fill={ringStroke}
            fillOpacity="0.46"
            fontSize="10.2"
            fontWeight="800"
            letterSpacing="3.1"
          >
            <textPath href={`#${orbitPathId}`} startOffset="0%">
              {cfg.orbitText}
            </textPath>
          </text>
        </g>

        {/* Lớp 5: Đạo cụ đặc trưng theo từng Ban */}
        {theme === "leader" ? (
          <DiagonalLeaderProp crownGradId={crownGradId} />
        ) : theme === "truyen-thong" ? (
          <DiagonalMediaProp />
        ) : theme === "hau-can" ? (
          <DiagonalLogisticsProp />
        ) : (
          <DiagonalGuitarProp woodGradId={woodGradId} />
        )}

        {/* Lớp 6: Các nốt nhạc & tia sáng lấp lánh trôi nhẹ quanh nhân vật */}
        <g className="leader-float">
          <path
            d="M 74,98 L 78,108 L 88,112 L 78,116 L 74,126 L 70,116 L 60,112 L 70,108 Z"
            fill={sparkAccent}
            stroke="#18181b"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>

        <g className="leader-float-delayed">
          <g transform="translate(48 168) rotate(-14)">
            <ellipse
              cx="0"
              cy="12"
              rx="6.5"
              ry="4.8"
              transform="rotate(-20 0 12)"
              fill="#facc15"
              stroke="#18181b"
              strokeWidth="2.2"
            />
            <path
              d="M 5.2,10 L 5.2,-12 C 11,-10 15,-6 14,-1"
              fill="none"
              stroke="#18181b"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>
        </g>

        <g className="leader-float-slow">
          <g transform="translate(318 202) rotate(10)">
            <ellipse
              cx="0"
              cy="12"
              rx="5.5"
              ry="4.2"
              transform="rotate(-18 0 12)"
              fill={sparkAccent}
              stroke="#18181b"
              strokeWidth="2"
            />
            <ellipse
              cx="15"
              cy="9"
              rx="5.5"
              ry="4.2"
              transform="rotate(-18 15 9)"
              fill={sparkAccent}
              stroke="#18181b"
              strokeWidth="2"
            />
            <path
              d="M 4.5,10 L 4.5,-8 L 19.5,-11 L 19.5,7"
              fill="none"
              stroke="#18181b"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>

        <g className="leader-float-delayed">
          {theme === "leader" ? (
            <path
              d="M 336,300 L 339,307 L 346,310 L 339,313 L 336,320 L 333,313 L 326,310 L 333,307 Z"
              fill="#facc15"
              stroke="#18181b"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          ) : (
            <path
              d="M 304,274 L 307,281 L 314,284 L 307,287 L 304,294 L 301,287 L 294,284 L 301,281 Z"
              fill="#facc15"
              stroke="#18181b"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          )}
        </g>
      </svg>
    </div>
  );
}
