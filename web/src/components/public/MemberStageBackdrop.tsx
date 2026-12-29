"use client";

import { useId } from "react";

export type StageThemeId = "leader" | "truyen-thong" | "am-nhac" | "hau-can";

interface MemberStageBackdropProps {
  theme: StageThemeId;
  isChaotic: boolean;
  /** Dùng phiên bản gọn hơn trong modal chi tiết thành viên */
  compact?: boolean;
}

const THEME_CONFIG: Record<
  StageThemeId,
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
    orbitText:
      "★ RẮN BAND • LEADER • ĐIỀU HÀNH & KẾT NỐI • MUSIC SAVE MY LIFE • ĐỒNG NAI •",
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
    orbitText:
      "★ RẮN BAND • BAN TRUYỀN THÔNG • CONTENT & MEDIA • ĐỒNG NAI • STORYTELLER •",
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
    orbitText:
      "★ RẮN BAND • BAN ÂM NHẠC • LIVE SESSION • ACOUSTIC • ĐỒNG NAI • RẮN BAND •",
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
    orbitText:
      "★ RẮN BAND • BAN HẬU CẦN • ĐỒNG NAI • KHÁM PHÁ & SỰ KIỆN • THIỆN NGUYỆN •",
    guitarBodyTop: "#fff9eb",
    guitarBodyMid: "#fde68a",
    guitarBodyEdge: "#d97706",
  },
};

function DiagonalLeaderProp({ crownGradId }: { crownGradId: string }) {
  return (
    <g
      className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
      style={{ transformOrigin: "190px 190px", transformBox: "view-box" }}
    >
      <g
        className="leader-guitar-sway"
        style={{ transformOrigin: "190px 190px", transformBox: "view-box" }}
      >
        {/* Dải mạch kết nối hệ thống chạy chéo sau lưng (từ Dashboard -> 3 Ban -> Vương miện) */}
        <path
          d="M 88,214 L 128,166 L 236,166 L 266,136"
          fill="none"
          stroke="#fffdf7"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.65"
        />
        <path
          d="M 88,214 L 128,166 L 236,166 L 266,136"
          fill="none"
          stroke="#18181b"
          strokeWidth="2.8"
          strokeDasharray="7 6"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.72"
        />

        <path
          d="M 104,264 L 254,264 L 296,252"
          fill="none"
          stroke="#fffdf7"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.55"
        />
        <path
          d="M 104,264 L 254,264 L 296,252"
          fill="none"
          stroke="#18181b"
          strokeWidth="2.4"
          strokeDasharray="6 6"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.58"
        />

        {/* Hai nút giao mạch kết nối hệ thống */}
        <circle cx="105" cy="194" r="5" fill="#fb7185" stroke="#18181b" strokeWidth="2.2" />
        <circle cx="262" cy="140" r="5" fill="#38bdf8" stroke="#18181b" strokeWidth="2.2" />

        {/* Góc trên phải: Vương miện Hoàng Kim Indie (đính 3 viên ngọc màu 3 Ban) */}
        <g transform="translate(292 102) rotate(13) scale(0.95)">
          {/* Tia tỏa sáng trên đỉnh vương miện */}
          <g stroke="#fffdf7" strokeWidth="3.2" strokeLinecap="round">
            <line x1="0" y1="-44" x2="0" y2="-54" />
            <line x1="-22" y1="-39" x2="-28" y2="-48" />
            <line x1="22" y1="-39" x2="28" y2="-48" />
          </g>

          {/* Đổ bóng cứng phong cách Poster Indie */}
          <g transform="translate(5 6)" opacity="0.22">
            <path
              d="M -38,24 L -44,-18 L -18,0 L 0,-30 L 18,0 L 44,-18 L 38,24 Z"
              fill="#18181b"
            />
            <rect x="-38" y="20" width="76" height="12" rx="4" fill="#18181b" />
          </g>

          {/* Thân vương miện vàng */}
          <path
            d="M -38,22 L -44,-18 L -18,0 L 0,-30 L 18,0 L 44,-18 L 38,22 Z"
            fill={`url(#${crownGradId})`}
            stroke="#18181b"
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
          {/* Mảng sáng highlight mặt trong vương miện */}
          <path
            d="M -30,15 L -34,-8 L -16,5 L 0,-18 L 16,5 L 34,-8 L 30,15 Z"
            fill="#fef9c3"
            fillOpacity="0.48"
          />

          {/* 3 Hạt ngọc đỉnh chóp */}
          <circle cx="-44" cy="-21" r="5.2" fill="#fffdf7" stroke="#18181b" strokeWidth="2.6" />
          <circle cx="0" cy="-33" r="6" fill="#ff5722" stroke="#18181b" strokeWidth="2.6" />
          <circle cx="44" cy="-21" r="5.2" fill="#fffdf7" stroke="#18181b" strokeWidth="2.6" />

          {/* Đai chân vương miện đính 3 viên ngọc màu 3 Ban (Truyền thông - Âm nhạc - Hậu cần) */}
          <rect
            x="-39"
            y="18"
            width="78"
            height="13"
            rx="4.5"
            fill="#27272a"
            stroke="#18181b"
            strokeWidth="3.2"
          />
          <circle cx="-20" cy="24.5" r="3.8" fill="#fb7185" stroke="#fffdf7" strokeWidth="1.2" />
          <circle cx="0" cy="24.5" r="4.3" fill="#38bdf8" stroke="#fffdf7" strokeWidth="1.2" />
          <circle cx="20" cy="24.5" r="3.8" fill="#34d399" stroke="#fffdf7" strokeWidth="1.2" />
        </g>

        {/* Góc dưới trái: Cửa sổ Hệ thống quản lý & Biểu đồ Data Analysis */}
        <g transform="translate(68 242) rotate(-11)">
          {/* Đổ bóng cứng */}
          <rect
            x="-38"
            y="-38"
            width="76"
            height="76"
            rx="10"
            fill="#18181b"
            opacity="0.22"
            transform="translate(5 6)"
          />

          {/* Khung cửa sổ Dashboard */}
          <rect
            x="-38"
            y="-38"
            width="76"
            height="76"
            rx="10"
            fill="#fffdf7"
            stroke="#18181b"
            strokeWidth="3.4"
          />

          {/* Thanh tiêu đề cửa sổ hệ thống */}
          <path
            d="M -38,-28 Q -38,-38 -28,-38 L 28,-38 Q 38,-38 38,-28 L 38,-21 L -38,-21 Z"
            fill="#27272a"
            stroke="#18181b"
            strokeWidth="3.2"
          />
          <circle cx="-27" cy="-29.5" r="2.9" fill="#fb7185" />
          <circle cx="-18" cy="-29.5" r="2.9" fill="#facc15" />
          <circle cx="-9" cy="-29.5" r="2.9" fill="#34d399" />
          <rect x="6" y="-31.5" width="22" height="4.2" rx="2.1" fill="#fffdf7" fillOpacity="0.82" />

          {/* Khu vực trên: Biểu đồ cột Data Analysis + mũi tên tăng trưởng */}
          <line
            x1="-29"
            y1="7"
            x2="29"
            y2="7"
            stroke="#18181b"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <rect
            x="-25"
            y="-2"
            width="9.5"
            height="9"
            rx="2"
            fill="#fb7185"
            stroke="#18181b"
            strokeWidth="2"
          />
          <rect
            x="-12"
            y="-6"
            width="9.5"
            height="13"
            rx="2"
            fill="#38bdf8"
            stroke="#18181b"
            strokeWidth="2"
          />
          <rect
            x="1"
            y="-10"
            width="9.5"
            height="17"
            rx="2"
            fill="#34d399"
            stroke="#18181b"
            strokeWidth="2"
          />
          <rect
            x="14"
            y="-14"
            width="9.5"
            height="21"
            rx="2"
            fill="#facc15"
            stroke="#18181b"
            strokeWidth="2"
          />
          <path
            d="M -22,-6 L -7,-11 L 7,-14 L 22,-18"
            fill="none"
            stroke="#ff5722"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon points="26,-19 18,-20 21,-13" fill="#ff5722" />

          {/* Khu vực dưới: Thanh trạng thái điều hành 3 Ban */}
          <line
            x1="-29"
            y1="14"
            x2="29"
            y2="14"
            stroke="#18181b"
            strokeWidth="1.4"
            strokeOpacity="0.18"
          />
          <circle cx="-24" cy="22" r="3.4" fill="#34d399" stroke="#18181b" strokeWidth="1.6" />
          <rect x="-16" y="19.5" width="38" height="4.8" rx="2.4" fill="#18181b" fillOpacity="0.82" />
          <circle cx="-24" cy="31" r="3.4" fill="#38bdf8" stroke="#18181b" strokeWidth="1.6" />
          <rect x="-16" y="28.5" width="26" height="4.8" rx="2.4" fill="#18181b" fillOpacity="0.58" />
        </g>

        {/* Góc dưới phải: Huy hiệu Sơ đồ tổ chức điều phối 3 Ban (Org-Tree Chip) */}
        <g transform="translate(310 260) rotate(11)">
          <rect
            x="-25"
            y="-22"
            width="50"
            height="44"
            rx="9"
            fill="#18181b"
            opacity="0.22"
            transform="translate(4 5)"
          />
          <rect
            x="-25"
            y="-22"
            width="50"
            height="44"
            rx="9"
            fill="#fffdf7"
            stroke="#18181b"
            strokeWidth="3"
          />
          {/* Nhánh sơ đồ: 1 Leader -> 3 Ban */}
          <path
            d="M 0,-6 L 0,2 M -13,2 L 13,2 M -13,2 L -13,9 M 0,2 L 0,9 M 13,2 L 13,9"
            fill="none"
            stroke="#18181b"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Node đỉnh (Leader) */}
          <rect
            x="-8"
            y="-15"
            width="16"
            height="9"
            rx="3"
            fill="#facc15"
            stroke="#18181b"
            strokeWidth="2.2"
          />
          {/* 3 Node đáy (Truyền thông - Âm nhạc - Hậu cần) */}
          <circle cx="-13" cy="12" r="4.5" fill="#fb7185" stroke="#18181b" strokeWidth="2" />
          <circle cx="0" cy="12" r="4.5" fill="#38bdf8" stroke="#18181b" strokeWidth="2" />
          <circle cx="13" cy="12" r="4.5" fill="#34d399" stroke="#18181b" strokeWidth="2" />
        </g>
      </g>
    </g>
  );
}

function DiagonalGuitarProp({ woodGradId }: { woodGradId: string }) {
  return (
    <g
      className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
      style={{ transformOrigin: "184px 186px", transformBox: "view-box" }}
    >
      <g
        className="leader-guitar-sway"
        style={{ transformOrigin: "184px 186px", transformBox: "view-box" }}
      >
        <g transform="translate(184 186) rotate(44)">
          {/* Đổ bóng cứng phong cách Poster Indie */}
          <g transform="translate(7 8)" opacity="0.22">
            <path
              d="M 0,-12 C 30,-12 48,5 48,30 C 48,47 36,56 36,68 C 36,80 62,92 62,126 C 62,158 38,174 0,174 C -38,174 -62,158 -62,126 C -62,92 -36,80 -36,68 C -36,56 -48,47 -48,30 C -48,5 -30,-12 0,-12 Z"
              fill="#18181b"
            />
            <rect x="-10" y="-138" width="20" height="130" rx="3" fill="#18181b" />
            <path d="M -11,-134 L -17,-180 Q 0,-187 17,-180 L 11,-134 Z" fill="#18181b" />
          </g>

          {/* 6 khóa đàn hai bên đầu đàn */}
          <g stroke="#18181b" strokeWidth="2.2" strokeLinecap="round">
            <line x1="-14" y1="-146" x2="-24" y2="-146" />
            <line x1="-15" y1="-159" x2="-25" y2="-159" />
            <line x1="-16" y1="-172" x2="-26" y2="-172" />
            <circle cx="-26" cy="-146" r="4.2" fill="#facc15" />
            <circle cx="-27" cy="-159" r="4.2" fill="#facc15" />
            <circle cx="-28" cy="-172" r="4.2" fill="#facc15" />

            <line x1="14" y1="-146" x2="24" y2="-146" />
            <line x1="15" y1="-159" x2="25" y2="-159" />
            <line x1="16" y1="-172" x2="26" y2="-172" />
            <circle cx="26" cy="-146" r="4.2" fill="#facc15" />
            <circle cx="27" cy="-159" r="4.2" fill="#facc15" />
            <circle cx="28" cy="-172" r="4.2" fill="#facc15" />
          </g>

          {/* Thùng đàn Acoustic */}
          <path
            d="M 0,-12 C 30,-12 48,5 48,30 C 48,47 36,56 36,68 C 36,80 62,92 62,126 C 62,158 38,174 0,174 C -38,174 -62,158 -62,126 C -62,92 -36,80 -36,68 C -36,56 -48,47 -48,30 C -48,5 -30,-12 0,-12 Z"
            fill={`url(#${woodGradId})`}
            stroke="#18181b"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M 0,-5 C 25,-5 41,9 41,30 C 41,45 30,54 30,68 C 30,82 54,93 54,125 C 54,152 33,166 0,166 C -33,166 -54,152 -54,125 C -54,93 -30,82 -30,68 C -30,54 -41,45 -41,30 C -41,9 -25,-5 0,-5 Z"
            fill="none"
            stroke="#9a3412"
            strokeWidth="2"
            strokeOpacity="0.55"
          />

          {/* Miếng chống xước */}
          <path
            d="M 18,44 C 31,48 39,65 37,84 C 35,98 22,101 16,90 C 13,80 20,73 20,62 C 20,54 14,47 18,44 Z"
            fill="#451a03"
            stroke="#18181b"
            strokeWidth="2.2"
          />

          {/* Lỗ thoát âm + Rosette */}
          <circle
            cx="0"
            cy="58"
            r="26"
            fill="none"
            stroke="#9a3412"
            strokeWidth="2.2"
            strokeDasharray="3 2.5"
          />
          <circle cx="0" cy="58" r="21" fill="#1f140e" stroke="#18181b" strokeWidth="3" />

          {/* Ngựa đàn + chốt dây */}
          <path
            d="M -25,118 L 25,118 L 29,130 L -29,130 Z"
            fill="#29150c"
            stroke="#18181b"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="-20" y="121" width="40" height="2.6" rx="1" fill="#fffdf7" />
          {[-14, -8.5, -3, 3, 8.5, 14].map((pinX) => (
            <circle key={pinX} cx={pinX} cy="127" r="1.4" fill="#fde68a" />
          ))}
          <circle cx="0" cy="174" r="3.2" fill="#facc15" stroke="#18181b" strokeWidth="1.8" />

          {/* Cần đàn & phím */}
          <path
            d="M -11,36 L -8.5,-136 L 8.5,-136 L 11,36 Z"
            fill="#3b1d0f"
            stroke="#18181b"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <rect x="-9" y="-137" width="18" height="3.5" rx="1" fill="#fffdf7" />
          {[-124, -110, -96, -82, -68, -54, -40, -26, -12, 2, 16].map((fy) => (
            <line
              key={fy}
              x1="-9"
              y1={fy}
              x2="9"
              y2={fy}
              stroke="#fde68a"
              strokeWidth="1.3"
              strokeOpacity="0.8"
            />
          ))}
          {[-103, -75, -47, -19].map((dotY) => (
            <circle key={dotY} cx="0" cy={dotY} r="2" fill="#fffdf7" fillOpacity="0.88" />
          ))}

          {/* Đầu cần đàn */}
          <path
            d="M -10,-136 L -16,-178 Q 0,-185 16,-178 L 10,-136 Z"
            fill="#451a03"
            stroke="#18181b"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {[-146, -159, -172].map((py) => (
            <g key={py}>
              <circle cx="-7.5" cy={py} r="2.2" fill="#fde68a" stroke="#18181b" strokeWidth="1" />
              <circle cx="7.5" cy={py} r="2.2" fill="#fde68a" stroke="#18181b" strokeWidth="1" />
            </g>
          ))}

          {/* 6 dây đàn */}
          {[-6.5, -3.9, -1.3, 1.3, 3.9, 6.5].map((sx, idx) => (
            <line
              key={idx}
              x1={sx * 1.65}
              y1="121"
              x2={sx}
              y2="-137"
              stroke="#fffdf7"
              strokeWidth={idx < 3 ? "1.1" : "0.85"}
              strokeOpacity="0.85"
            />
          ))}
        </g>
      </g>
    </g>
  );
}

function DiagonalMediaProp() {
  return (
    <g
      className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
      style={{ transformOrigin: "190px 190px", transformBox: "view-box" }}
    >
      <g
        className="leader-guitar-sway"
        style={{ transformOrigin: "190px 190px", transformBox: "view-box" }}
      >
        {/* Dải cuộn phim 35mm chạy chéo từ góc dưới trái lên trên phải */}
        <g transform="translate(190 192) rotate(-42)">
          <rect
            x="-178"
            y="-22"
            width="356"
            height="44"
            rx="6"
            fill="#18181b"
            stroke="#18181b"
            strokeWidth="3"
          />
          {Array.from({ length: 12 }).map((_, i) => {
            const x = -164 + i * 28;
            return (
              <g key={i}>
                <rect x={x} y="-17" width="12" height="6" rx="1.5" fill="#fffdf7" />
                <rect x={x} y="11" width="12" height="6" rx="1.5" fill="#fffdf7" />
                <rect
                  x={x - 3}
                  y="-7"
                  width="18"
                  height="14"
                  rx="2"
                  fill={i % 2 === 0 ? "#fde047" : "#fb7185"}
                  fillOpacity="0.82"
                />
              </g>
            );
          })}
        </g>

        {/* Bảng Clapperboard điện ảnh góc trên phải */}
        <g transform="translate(274 106) rotate(14)">
          <rect x="-32" y="-12" width="68" height="48" rx="6" fill="#18181b" opacity="0.22" transform="translate(5 6)" />
          {/* Phần thân bảng */}
          <rect
            x="-34"
            y="-10"
            width="68"
            height="46"
            rx="6"
            fill="#27272a"
            stroke="#18181b"
            strokeWidth="3.2"
          />
          <line x1="-26" y1="6" x2="26" y2="6" stroke="#fffdf7" strokeWidth="2" strokeOpacity="0.85" />
          <line x1="-26" y1="18" x2="10" y2="18" stroke="#fde047" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="21" cy="22" r="5" fill="#ff5722" stroke="#fffdf7" strokeWidth="1.6" />
          {/* Thanh gõ sọc vàng đen hơi mở lên */}
          <g transform="translate(-34 -10) rotate(-14)">
            <rect
              x="0"
              y="-14"
              width="68"
              height="14"
              rx="3"
              fill="#facc15"
              stroke="#18181b"
              strokeWidth="3"
            />
            <polygon points="10,-14 22,-14 14,0 2,0" fill="#18181b" />
            <polygon points="32,-14 44,-14 36,0 24,0" fill="#18181b" />
            <polygon points="54,-14 66,-14 58,0 46,0" fill="#18181b" />
          </g>
        </g>

        {/* Máy quay phim cổ điển góc dưới trái */}
        <g transform="translate(86 254) rotate(-14)">
          {/* Bóng đổ */}
          <rect x="-34" y="-14" width="66" height="46" rx="10" fill="#18181b" opacity="0.22" transform="translate(5 6)" />
          {/* Hai cuộn băng trên nóc máy quay */}
          <circle cx="-18" cy="-24" r="16" fill="#facc15" stroke="#18181b" strokeWidth="3.2" />
          <circle cx="-18" cy="-24" r="5" fill="#18181b" />
          <circle cx="14" cy="-22" r="13" fill="#fffdf7" stroke="#18181b" strokeWidth="3.2" />
          <circle cx="14" cy="-22" r="4.5" fill="#18181b" />
          {/* Thân máy quay */}
          <rect
            x="-34"
            y="-12"
            width="64"
            height="44"
            rx="9"
            fill="#fffdf7"
            stroke="#18181b"
            strokeWidth="3.4"
          />
          {/* Ống kính */}
          <polygon
            points="30,-2 48,-12 48,26 30,16"
            fill="#27272a"
            stroke="#18181b"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Đèn REC đỏ */}
          <circle cx="-18" cy="2" r="5.5" fill="#ef4444" stroke="#18181b" strokeWidth="2" />
          <rect x="-4" y="-2" width="22" height="20" rx="4" fill="#fb7185" stroke="#18181b" strokeWidth="2.2" />
        </g>
      </g>
    </g>
  );
}

function DiagonalLogisticsProp() {
  return (
    <g
      className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
      style={{ transformOrigin: "190px 190px", transformBox: "view-box" }}
    >
      <g
        className="leader-guitar-sway"
        style={{ transformOrigin: "190px 190px", transformBox: "view-box" }}
      >
        {/* Dải đường hành trình / bản đồ chéo sau lưng */}
        <path
          d="M 68,296 Q 145,215 194,186 T 308,92"
          fill="none"
          stroke="#18181b"
          strokeWidth="12"
          strokeLinecap="round"
          strokeOpacity="0.16"
        />
        <path
          d="M 68,296 Q 145,215 194,186 T 308,92"
          fill="none"
          stroke="#fffdf7"
          strokeWidth="5"
          strokeDasharray="10 9"
          strokeLinecap="round"
        />

        {/* Ghim định vị & Cờ hành trình Đồng Nai góc trên phải */}
        <g transform="translate(284 108) rotate(14)">
          <path
            d="M 0,-36 C 19,-36 32,-22 32,-5 C 32,16 0,40 0,40 C 0,40 -32,16 -32,-5 C -32,-22 -19,-36 0,-36 Z"
            fill="#18181b"
            opacity="0.22"
            transform="translate(5 6)"
          />
          <path
            d="M 0,-36 C 19,-36 32,-22 32,-5 C 32,16 0,40 0,40 C 0,40 -32,16 -32,-5 C -32,-22 -19,-36 0,-36 Z"
            fill="#facc15"
            stroke="#18181b"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <circle cx="0" cy="-6" r="12" fill="#fffdf7" stroke="#18181b" strokeWidth="3" />
          <circle cx="0" cy="-6" r="5" fill="#ff5722" />
        </g>

        {/* La bàn thám hiểm cổ điển góc dưới trái */}
        <g transform="translate(92 252) rotate(-14)">
          <circle cx="5" cy="6" r="42" fill="#18181b" opacity="0.22" />
          {/* Vòng treo trên đỉnh la bàn */}
          <circle cx="0" cy="-48" r="8" fill="none" stroke="#18181b" strokeWidth="3.5" />
          <circle cx="0" cy="-48" r="8" fill="none" stroke="#facc15" strokeWidth="1.5" />
          {/* Thân la bàn */}
          <circle cx="0" cy="0" r="42" fill="#facc15" stroke="#18181b" strokeWidth="3.6" />
          <circle cx="0" cy="0" r="33" fill="#fffdf7" stroke="#18181b" strokeWidth="2.4" />
          {/* Vạch chia 4 hướng */}
          <line x1="0" y1="-29" x2="0" y2="-22" stroke="#18181b" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="0" y1="22" x2="0" y2="29" stroke="#18181b" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="-29" y1="0" x2="-22" y2="0" stroke="#18181b" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="22" y1="0" x2="29" y2="0" stroke="#18181b" strokeWidth="2.5" strokeLinecap="round" />
          {/* Kim la bàn 2 màu cam đỏ / mực đen */}
          <g transform="rotate(34)">
            <polygon
              points="0,-24 8,0 -8,0"
              fill="#ff5722"
              stroke="#18181b"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polygon
              points="0,24 8,0 -8,0"
              fill="#27272a"
              stroke="#18181b"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="0" r="4.5" fill="#facc15" stroke="#18181b" strokeWidth="2" />
          </g>
        </g>
      </g>
    </g>
  );
}

/**
 * Sân khấu hậu cảnh minh họa đồng bộ theo chủ đề cho Leader và cả 3 Ban (dùng cho thẻ trang chủ lẫn modal chi tiết):
 * - Hào quang tỏa sáng + tia sunburst xoay chậm + vòng chữ tròn Indie Poster
 * - Đạo cụ đặc trưng đặt chéo sau lưng: Hệ thống quản lý & Vương miện (Leader), Cuộn phim & Clapperboard (Truyền thông), Guitar Acoustic (Âm nhạc), La bàn & Định vị (Hậu cần)
 * - Dùng React.useId() để tránh trùng SVG gradient/textPath ID khi nhiều thẻ hiển thị cùng lúc
 */
export function MemberStageBackdrop({
  theme,
  isChaotic,
  compact = false,
}: MemberStageBackdropProps) {
  const uid = useId().replace(/:/g, "");
  const haloGradId = `stageHalo-${uid}`;
  const woodGradId = `guitarWood-${uid}`;
  const crownGradId = `leaderCrown-${uid}`;
  const orbitPathId = `stageOrbit-${uid}`;

  const cfg = THEME_CONFIG[theme];
  const rayFill = isChaotic ? "rgba(124, 58, 237, 0.22)" : cfg.rayFill;
  const auraCore = isChaotic ? "#ede9fe" : cfg.auraCore;
  const auraMid = isChaotic ? "#c4b5fd" : cfg.auraMid;
  const ringStroke = isChaotic ? "#3b0764" : cfg.ringStroke;
  const sparkAccent = isChaotic ? "#facc15" : "#fffdf7";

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
          fill={isChaotic ? "rgba(237, 233, 254, 0.5)" : cfg.discFill}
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
