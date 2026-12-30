export function DiagonalLogisticsProp() {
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
