"use client";

interface LeaderStageBackdropProps {
  isChaotic: boolean;
}

/**
 * Sân khấu hậu cảnh minh họa cho thẻ Leader:
 * - Hào quang tỏa sáng + tia sunburst xoay chậm + vòng chữ tròn phong cách Indie Poster
 * - Cây đàn Guitar Acoustic vẽ tay đặt chéo sau lưng nhân vật (cần đàn góc trên phải, thùng đàn góc dưới trái)
 * - Nốt nhạc & tia sáng lấp lánh trôi nhẹ, tôn trọng prefers-reduced-motion
 */
export function LeaderStageBackdrop({ isChaotic }: LeaderStageBackdropProps) {
  const rayFill = isChaotic ? "rgba(124, 58, 237, 0.22)" : "rgba(255, 247, 214, 0.34)";
  const auraCore = isChaotic ? "#ede9fe" : "#fef3c7";
  const auraMid = isChaotic ? "#c4b5fd" : "#fde047";
  const ringStroke = isChaotic ? "#3b0764" : "#18181b";
  const sparkAccent = isChaotic ? "#facc15" : "#fffdf7";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Chấm halftone cổ điển kiểu Poster Indie */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: "radial-gradient(#18181b 1.3px, transparent 1.3px)",
          backgroundSize: "14px 14px",
        }}
      />

      {/* Sân khấu SVG thống nhất tọa độ phía sau chân dung */}
      <svg
        viewBox="0 0 380 380"
        className="absolute left-1/2 top-[53%] h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 overflow-visible sm:h-[385px] sm:w-[385px]"
      >
        <defs>
          {/* Hào quang tỏa nhiệt sau lưng */}
          <radialGradient id="leaderHaloGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={auraCore} stopOpacity="0.92" />
            <stop offset="52%" stopColor={auraMid} stopOpacity="0.52" />
            <stop offset="100%" stopColor="#ff7a29" stopOpacity="0" />
          </radialGradient>

          {/* Mặt gỗ thông vàng ấm của thùng đàn Acoustic để nổi bật trên nền cam */}
          <radialGradient id="guitarTopWood" cx="48%" cy="46%" r="60%">
            <stop offset="0%" stopColor="#fff9eb" />
            <stop offset="68%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#d97706" />
          </radialGradient>

          {/* Đường tròn cho chữ xoay quanh hào quang */}
          <path
            id="leaderOrbitTextPath"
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
          <circle cx="190" cy="190" r="154" fill="url(#leaderHaloGlow)" />
        </g>
        <circle
          cx="190"
          cy="190"
          r="112"
          fill={isChaotic ? "rgba(237, 233, 254, 0.5)" : "rgba(255, 251, 235, 0.56)"}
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
            letterSpacing="3.2"
          >
            <textPath href="#leaderOrbitTextPath" startOffset="0%">
              ★ RẮN BAND • ĐỒNG NAI • LEADER • LIVE SESSION • MUSIC SAVE MY LIFE • ĐỒNG NAI •
            </textPath>
          </text>
        </g>

        {/* Lớp 5: Cây đàn Guitar Acoustic minh họa đặt chéo sau lưng */}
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
              <g transform="translate(7 8)" opacity="0.24">
                <path
                  d="M 0,-12 C 30,-12 48,5 48,30 C 48,47 36,56 36,68 C 36,80 62,92 62,126 C 62,158 38,174 0,174 C -38,174 -62,158 -62,126 C -62,92 -36,80 -36,68 C -36,56 -48,47 -48,30 C -48,5 -30,-12 0,-12 Z"
                  fill="#18181b"
                />
                <rect x="-10" y="-138" width="20" height="130" rx="3" fill="#18181b" />
                <path
                  d="M -11,-134 L -17,-180 Q 0,-187 17,-180 L 11,-134 Z"
                  fill="#18181b"
                />
              </g>

              {/* Khóa đàn (6 tuning pegs hai bên đầu đàn) */}
              <g stroke="#18181b" strokeWidth="2.2" strokeLinecap="round">
                {/* Bên trái */}
                <line x1="-14" y1="-146" x2="-24" y2="-146" />
                <line x1="-15" y1="-159" x2="-25" y2="-159" />
                <line x1="-16" y1="-172" x2="-26" y2="-172" />
                <circle cx="-26" cy="-146" r="4.2" fill="#facc15" />
                <circle cx="-27" cy="-159" r="4.2" fill="#facc15" />
                <circle cx="-28" cy="-172" r="4.2" fill="#facc15" />

                {/* Bên phải */}
                <line x1="14" y1="-146" x2="24" y2="-146" />
                <line x1="15" y1="-159" x2="25" y2="-159" />
                <line x1="16" y1="-172" x2="26" y2="-172" />
                <circle cx="26" cy="-146" r="4.2" fill="#facc15" />
                <circle cx="27" cy="-159" r="4.2" fill="#facc15" />
                <circle cx="28" cy="-172" r="4.2" fill="#facc15" />
              </g>

              {/* Thùng đàn Acoustic (viền gỗ mahogany + mặt gỗ thông sáng) */}
              <path
                d="M 0,-12 C 30,-12 48,5 48,30 C 48,47 36,56 36,68 C 36,80 62,92 62,126 C 62,158 38,174 0,174 C -38,174 -62,158 -62,126 C -62,92 -36,80 -36,68 C -36,56 -48,47 -48,30 C -48,5 -30,-12 0,-12 Z"
                fill="url(#guitarTopWood)"
                stroke="#18181b"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              {/* Đường viền chỉ (binding) bên trong thùng đàn */}
              <path
                d="M 0,-5 C 25,-5 41,9 41,30 C 41,45 30,54 30,68 C 30,82 54,93 54,125 C 54,152 33,166 0,166 C -33,166 -54,152 -54,125 C -54,93 -30,82 -30,68 C -30,54 -41,45 -41,30 C -41,9 -25,-5 0,-5 Z"
                fill="none"
                stroke="#9a3412"
                strokeWidth="2"
                strokeOpacity="0.55"
              />

              {/* Miếng chống xước (Pickguard hình giọt nước) */}
              <path
                d="M 18,44 C 31,48 39,65 37,84 C 35,98 22,101 16,90 C 13,80 20,73 20,62 C 20,54 14,47 18,44 Z"
                fill="#451a03"
                stroke="#18181b"
                strokeWidth="2.2"
              />

              {/* Lỗ thoát âm (Soundhole + hoa văn Rosette) */}
              <circle
                cx="0"
                cy="58"
                r="26"
                fill="none"
                stroke="#9a3412"
                strokeWidth="2.2"
                strokeDasharray="3 2.5"
              />
              <circle
                cx="0"
                cy="58"
                r="21"
                fill="#1f140e"
                stroke="#18181b"
                strokeWidth="3"
              />

              {/* Ngựa đàn (Bridge + 6 chốt dây) */}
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

              {/* Chốt đeo dây cuối thùng đàn */}
              <circle cx="0" cy="174" r="3.2" fill="#facc15" stroke="#18181b" strokeWidth="1.8" />

              {/* Cần đàn (Fretboard gỗ sẫm + phím đàn) */}
              <path
                d="M -11,36 L -8.5,-136 L 8.5,-136 L 11,36 Z"
                fill="#3b1d0f"
                stroke="#18181b"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              {/* Lược đàn (Nut) */}
              <rect x="-9" y="-137" width="18" height="3.5" rx="1" fill="#fffdf7" />

              {/* Các ngăn phím kim loại + chấm định vị */}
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

              {/* Đầu cần đàn (Headstock) */}
              <path
                d="M -10,-136 L -16,-178 Q 0,-185 16,-178 L 10,-136 Z"
                fill="#451a03"
                stroke="#18181b"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              {/* Chốt khóa trên mặt đầu đàn */}
              {[-146, -159, -172].map((py) => (
                <g key={py}>
                  <circle cx="-7.5" cy={py} r="2.2" fill="#fde68a" stroke="#18181b" strokeWidth="1" />
                  <circle cx="7.5" cy={py} r="2.2" fill="#fde68a" stroke="#18181b" strokeWidth="1" />
                </g>
              ))}

              {/* 6 dây đàn mảnh chạy dọc từ ngựa lên lược đàn */}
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

        {/* Lớp 6: Các nốt nhạc & tia sáng lấp lánh trôi nhẹ quanh nhân vật */}
        {/* Tia sáng 4 cánh góc trên trái */}
        <g className="leader-float">
          <path
            d="M 74,98 L 78,108 L 88,112 L 78,116 L 74,126 L 70,116 L 60,112 L 70,108 Z"
            fill={sparkAccent}
            stroke="#18181b"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>

        {/* Nốt nhạc móc đơn góc giữa trái */}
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

        {/* Nốt nhạc kép góc phải giữa */}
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

        {/* Tia sáng nhỏ góc dưới phải */}
        <g className="leader-float-delayed">
          <path
            d="M 304,274 L 307,281 L 314,284 L 307,287 L 304,294 L 301,287 L 294,284 L 301,281 Z"
            fill="#facc15"
            stroke="#18181b"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
}
