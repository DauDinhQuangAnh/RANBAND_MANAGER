export function DiagonalMediaProp() {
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
