export function DiagonalLeaderProp({ crownGradId }: { crownGradId: string }) {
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
