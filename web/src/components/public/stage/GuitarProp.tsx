export function DiagonalGuitarProp({ woodGradId }: { woodGradId: string }) {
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
