/**
 * ============================================================================
 * DỮ LIỆU CÔNG KHAI RẮN BAND — CHỈ HIỂN THỊ NỘI DUNG DÀNH CHO KHÁN GIẢ
 * ============================================================================
 * Nguyên tắc:
 * - Không đưa ngữ cảnh nội bộ (thiết bị quay, quy trình AI, kế hoạch vận hành) ra công khai.
 * - Trang chủ chỉ hiện 4 thẻ: Leader + 3 Trưởng Ban.
 * - Bấm vào thẻ -> Giới thiệu Ban + danh sách sơ bộ thành viên -> Bấm từng người -> Chi tiết.
 */

export interface MemberExperienceItem {
  period: string;
  role: string;
  organization: string;
  institution: string;
  categoryTag: string;
  accentClass: string;
}

export interface PublicMemberProfile {
  id: string;
  name: string;
  nickname?: string;
  roleTitle: string;
  shortRole: string;
  currentJob?: string;
  educationLabel?: string;
  isLeaderOrHead?: boolean;
  /** Đường dẫn ảnh tách nền PNG/WebP đặt trong web/public/images/members/ (VD: "/images/members/quang-anh.webp") */
  photo?: string | null;
  avatarEmoji: string;
  bio: string;
  signatureLine?: string;
  vibeTags: string[];
  experiences?: MemberExperienceItem[];
  contact?: {
    phoneDisplay: string;
    phoneHref: string;
    email: string;
    emailHref: string;
  };
}

export type LeadershipUnitId = "leader" | "truyen-thong" | "am-nhac" | "hau-can";

export interface LeadershipUnit {
  id: LeadershipUnitId;
  badge: string;
  cardTitle: string;
  unitName: string;
  accentBg: string;
  accentText: string;
  leaderName: string;
  leaderRole: string;
  /** Ảnh tách nền PNG/WebP đứng nổi trên thẻ dọc cỡ lớn */
  leaderPhoto?: string | null;
  leaderEmoji: string;
  unitDescription: string;
  members: PublicMemberProfile[];
}

/**
 * ĐÚNG 4 THẺ TRÊN TRANG CHỦ:
 * 1. Leader (Quang Anh)
 * 2. Trưởng Ban Truyền thông
 * 3. Trưởng Ban Âm nhạc
 * 4. Trưởng Ban Hậu cần & Sự kiện
 */
export const LEADERSHIP_UNITS: LeadershipUnit[] = [
  {
    id: "leader",
    badge: "Leader",
    cardTitle: "Trưởng nhóm Rắn Band",
    unitName: "Điều hành & Định hướng",
    accentBg: "bg-[#ff7a29]",
    accentText: "text-zinc-900",
    leaderName: "Đậu Đình Quang Anh",
    leaderRole: "Leader Rắn Band",
    leaderPhoto: "/images/members/quang-anh.webp",
    leaderEmoji: "⚡",
    unitDescription:
      "Phụ trách kết nối giữa các ban, giữ lửa tinh thần chung và định hình màu sắc cho từng dự án âm nhạc, khám phá địa phương cũng như các hoạt động cộng đồng của Rắn Band.",
    members: [
      {
        id: "quang-anh",
        name: "Đậu Đình Quang Anh",
        nickname: "Lead",
        roleTitle: "Leader Rắn Band — Điều hành & Định hướng",
        shortRole: "Leader",
        currentJob: "IT — Data Analysis",
        educationLabel: "Trường Đại học Công nghệ Thông tin – ĐHQG-HCM (UIT)",
        isLeaderOrHead: true,
        photo: "/images/members/quang-anh.webp",
        avatarEmoji: "⚡",
        bio: "Hiện đang làm việc trong lĩnh vực IT (Data Analysis), trưởng thành từ môi trường phong trào sinh viên, nghệ thuật và công tác xã hội tại Trường Đại học Công nghệ Thông tin – ĐHQG-HCM (UIT). Đứng vai trò Leader Rắn Band với mong muốn xây dựng một tập thể vui vẻ, gắn kết, chơi nhạc tử tế và tạo ra giá trị tích cực cho cộng đồng.",
        signatureLine: "Music save my life, wanna try ?.",
        vibeTags: ["Leader", "Data Analysis", "UIT", "Nghệ thuật", "Cộng đồng"],
        experiences: [
          {
            period: "2022 – 2023",
            role: "Ban Chủ nhiệm CLB Lớp trưởng UIT",
            organization: "CLB Lớp trưởng UIT",
            institution: "Trường Đại học Công nghệ Thông tin – ĐHQG-HCM (UIT)",
            categoryTag: "Điều hành & Lãnh đạo",
            accentClass: "bg-[#facc15] text-zinc-900",
          },
          {
            period: "2021 – 2024",
            role: "Thành viên CLB CSAC (Computer Science Art Club)",
            organization: "Computer Science Art Club (CSAC)",
            institution: "Trường Đại học Công nghệ Thông tin – ĐHQG-HCM (UIT)",
            categoryTag: "Nghệ thuật & Âm nhạc",
            accentClass: "bg-orange-200 text-orange-950",
          },
          {
            period: "2021 – 2023",
            role: "Ủy viên Ban Chấp hành Đoàn khoa Hệ thống Thông tin",
            organization: "Đoàn khoa Hệ thống Thông tin UIT",
            institution: "Trường Đại học Công nghệ Thông tin – ĐHQG-HCM (UIT)",
            categoryTag: "Đoàn – Hội & Tổ chức",
            accentClass: "bg-sky-200 text-sky-950",
          },
          {
            period: "2023 – 2024",
            role: "Thành viên Đội Công tác Xã hội UIT",
            organization: "Đội Công tác Xã hội UIT",
            institution: "Trường Đại học Công nghệ Thông tin – ĐHQG-HCM (UIT)",
            categoryTag: "Thiện nguyện & Cộng đồng",
            accentClass: "bg-emerald-200 text-emerald-950",
          },
          {
            period: "2023",
            role: "Thành viên Đội hình Chuyến Xe Công nghệ — Mùa Hè Xanh UIT",
            organization: "Đội hình Chuyến Xe Công nghệ (Mùa Hè Xanh UIT 2023)",
            institution: "Trường Đại học Công nghệ Thông tin – ĐHQG-HCM (UIT)",
            categoryTag: "Tình nguyện Công nghệ",
            accentClass: "bg-violet-200 text-violet-950",
          },
        ],
        contact: {
          phoneDisplay: "0976 814 910",
          phoneHref: "tel:0976814910",
          email: "ddqa2208@gmail.com",
          emailHref: "mailto:ddqa2208@gmail.com",
        },
      },
    ],
  },
  {
    id: "truyen-thong",
    badge: "Trưởng Ban",
    cardTitle: "Ban Truyền thông",
    unitName: "Ban Truyền thông",
    accentBg: "bg-rose-300",
    accentText: "text-rose-950",
    leaderName: "Đậu Thị Thanh Mai",
    leaderRole: "Trưởng Ban Truyền thông",
    leaderPhoto: "/images/members/dau-thi-thanh-mai.webp",
    leaderEmoji: "🎬",
    unitDescription:
      "Ban Truyền thông chịu trách nhiệm lên ý tưởng, kể chuyện qua hình ảnh/video và giữ nhịp giao lưu hàng ngày cùng khán giả yêu mến Rắn Band.",
    members: [
      {
        id: "tt-thanh-mai",
        name: "Đậu Thị Thanh Mai",
        roleTitle: "Trưởng Ban Truyền thông",
        shortRole: "Trưởng Ban Truyền thông",
        isLeaderOrHead: true,
        photo: "/images/members/dau-thi-thanh-mai.webp",
        avatarEmoji: "🎬",
        bio: "Đảm nhận vai trò Trưởng Ban Truyền thông — dẫn dắt nội dung, hình ảnh và kết nối câu chuyện của Rắn Band đến khán giả.",
        vibeTags: ["Trưởng Ban", "Truyền thông"],
      },
      {
        id: "tt-dinh-hai",
        name: "Đậu Đình Hải",
        roleTitle: "Ban Truyền thông • Cajon • Kiêm Ban Hậu cần",
        shortRole: "Truyền thông • Cajon • Hậu cần",
        photo: "/images/members/dau-dinh-hai.webp",
        avatarEmoji: "🥁",
        bio: "Thành viên đa năng đồng hành cùng Ban Truyền thông, Ban Hậu cần và đảm nhận vị trí trống Cajon giữ nhịp cho Rắn Band.",
        vibeTags: ["Truyền thông", "Cajon", "Hậu cần"],
      },
      {
        id: "tt-thien-tam",
        name: "Vũ Thiện Tâm",
        roleTitle: "Thành viên Ban Truyền thông • Kiêm Ban Hậu cần",
        shortRole: "Truyền thông • Kiêm Hậu cần",
        photo: "/images/members/vu-thien-tam.webp",
        avatarEmoji: "✨",
        bio: "Thành viên Ban Truyền thông đồng thời hỗ trợ Ban Hậu cần chuẩn bị cho các buổi ghi hình và trải nghiệm thực tế.",
        vibeTags: ["Truyền thông", "Hậu cần"],
      },
      {
        id: "tt-yen-trinh",
        name: "Phạm Yến Trinh",
        roleTitle: "Designer • Ban Truyền thông",
        shortRole: "Designer • Truyền thông",
        photo: "/images/members/pham-yen-trinh.webp",
        avatarEmoji: "🎨",
        bio: "Designer của Rắn Band trong Ban Truyền thông — phụ trách thiết kế hình ảnh, ấn phẩm và thổi màu sắc riêng cho từng sản phẩm của nhóm.",
        vibeTags: ["Designer", "Truyền thông"],
      },
    ],
  },
  {
    id: "am-nhac",
    badge: "Trưởng Ban",
    cardTitle: "Ban Âm nhạc",
    unitName: "Ban Âm nhạc",
    accentBg: "bg-sky-300",
    accentText: "text-sky-950",
    leaderName: "Phan Lê Thế Sơn",
    leaderRole: "Trưởng Ban Âm nhạc",
    leaderPhoto: "/images/members/phan-le-the-son.webp",
    leaderEmoji: "🎸",
    unitDescription:
      "Ban Âm nhạc là trái tim của Rắn Band — nơi chọn bài, chia bè, hòa quyện Guitar, Cajon, Organ và giọng hát để mang đến những số Live Session mộc mạc, gần gũi.",
    members: [
      {
        id: "an-the-son",
        name: "Phan Lê Thế Sơn",
        roleTitle: "Trưởng Ban Âm nhạc • Guitar • Kiêm Ban Hậu cần",
        shortRole: "Trưởng Ban • Guitar",
        isLeaderOrHead: true,
        photo: "/images/members/phan-le-the-son.webp",
        avatarEmoji: "🎸",
        bio: "Đảm nhận vai trò Trưởng Ban Âm nhạc (Guitar) kiêm hỗ trợ Ban Hậu cần — dẫn dắt màu sắc âm nhạc cho các buổi tập và Live Session của Rắn Band.",
        vibeTags: ["Trưởng Ban", "Guitar", "Âm nhạc", "Hậu cần"],
      },
      {
        id: "an-tuan-kiet",
        name: "Tuấn Kiệt",
        roleTitle: "Guitar • Ban Âm nhạc • Kiêm Ban Hậu cần",
        shortRole: "Guitar • Kiêm Hậu cần",
        photo: "/images/members/tuan-kiet.webp",
        avatarEmoji: "🎸",
        bio: "Đảm nhận vị trí Guitar trong Ban Âm nhạc kiêm Ban Hậu cần — đồng hành từ khâu chuẩn bị cho tới khi cất tiếng nhạc.",
        vibeTags: ["Guitar", "Âm nhạc", "Hậu cần"],
      },
      {
        id: "an-dinh-hai",
        name: "Đậu Đình Hải",
        roleTitle: "Cajon • Kiêm Ban Truyền thông & Ban Hậu cần",
        shortRole: "Cajon • Truyền thông & Hậu cần",
        photo: "/images/members/dau-dinh-hai.webp",
        avatarEmoji: "🥁",
        bio: "Đảm nhận trống Cajon giữ tiết tấu chắc chắn cho các bản Live Session, đồng thời hỗ trợ cả Ban Truyền thông lẫn Ban Hậu cần.",
        vibeTags: ["Cajon", "Truyền thông", "Hậu cần"],
      },
      {
        id: "an-thien",
        name: "Thiên",
        roleTitle: "Organ • Ban Âm nhạc",
        shortRole: "Organ",
        photo: "/images/members/thien.webp",
        avatarEmoji: "🎹",
        bio: "Đảm nhận phím đàn Organ trong Ban Âm nhạc — đắp lớp hòa âm mềm mại và làm dày màu sắc cho từng bản phối của Rắn Band.",
        vibeTags: ["Organ", "Âm nhạc"],
      },
      {
        id: "an-chi-dung",
        name: "Hồ Chí Dũng",
        roleTitle: "Vocal • Ban Âm nhạc",
        shortRole: "Vocal",
        photo: "/images/members/ho-chi-dung.webp",
        avatarEmoji: "🎤",
        bio: "Đảm nhận vị trí Vocal trong Ban Âm nhạc — đồng hành cùng nhóm trong các buổi tập luyện và thu âm Live Session mộc mạc.",
        vibeTags: ["Vocal", "Âm nhạc"],
      },
      {
        id: "an-phong-phuc",
        name: "Phong Phúc",
        roleTitle: "Vocal • Ban Âm nhạc • Trưởng Ban Hậu cần",
        shortRole: "Vocal • Trưởng Ban Hậu cần",
        photo: "/images/members/phong-phuc.webp",
        avatarEmoji: "🎤",
        bio: "Đảm nhận Vocal trong Ban Âm nhạc đồng thời là Trưởng Ban Hậu cần — góp sức cả trên sân khấu tập nhạc lẫn khâu tổ chức phía sau.",
        vibeTags: ["Vocal", "Trưởng Ban Hậu cần", "Âm nhạc"],
      },
      {
        id: "an-nguyen-dong",
        name: "Nguyễn Đông",
        roleTitle: "Vocal • Ban Âm nhạc",
        shortRole: "Vocal",
        photo: "/images/members/nguyen-dong.webp",
        avatarEmoji: "🎤",
        bio: "Đảm nhận Vocal trong Ban Âm nhạc — góp phần tạo nên màu sắc hòa giọng gần gũi và giàu cảm xúc cho Rắn Band.",
        vibeTags: ["Vocal", "Âm nhạc"],
      },
      {
        id: "an-tieu-tan",
        name: "Tiêu Tân",
        roleTitle: "Vocal • Ban Âm nhạc",
        shortRole: "Vocal",
        photo: "/images/members/tieu-tan.webp",
        avatarEmoji: "🎤",
        bio: "Đảm nhận Vocal trong Ban Âm nhạc — góp giọng hoàn thiện các bản phối và buổi trình diễn mộc của Rắn Band.",
        vibeTags: ["Vocal", "Âm nhạc"],
      },
    ],
  },
  {
    id: "hau-can",
    badge: "Trưởng Ban",
    cardTitle: "Ban Hậu cần",
    unitName: "Ban Hậu cần",
    accentBg: "bg-emerald-300",
    accentText: "text-emerald-950",
    leaderName: "Phong Phúc",
    leaderRole: "Trưởng Ban Hậu cần",
    leaderPhoto: "/images/members/phong-phuc.webp",
    leaderEmoji: "🧭",
    unitDescription:
      "Ban Hậu cần lo khâu chuẩn bị cho từng buổi ghi hình, tìm kiếm những điểm dừng chân thú vị tại Đồng Nai và cùng cả nhóm ươm mầm các hoạt động thiện nguyện.",
    members: [
      {
        id: "hc-phong-phuc",
        name: "Phong Phúc",
        roleTitle: "Trưởng Ban Hậu cần • Vocal (Ban Âm nhạc)",
        shortRole: "Trưởng Ban • Vocal",
        isLeaderOrHead: true,
        photo: "/images/members/phong-phuc.webp",
        avatarEmoji: "🧭",
        bio: "Đảm nhận vai trò Trưởng Ban Hậu cần kiêm Vocal Ban Âm nhạc — giữ nhịp chuẩn bị chu đáo để mọi buổi ghi hình, sinh hoạt và chuyến đi của Rắn Band diễn ra trọn vẹn.",
        vibeTags: ["Trưởng Ban", "Hậu cần", "Vocal"],
      },
      {
        id: "hc-phuoc-loc",
        name: "Lê Phước Lộc",
        roleTitle: "Thành viên Ban Hậu cần",
        shortRole: "Thành viên Ban Hậu cần",
        photo: "/images/members/le-phuoc-loc.webp",
        avatarEmoji: "🧭",
        bio: "Thành viên Ban Hậu cần — đồng hành chuẩn bị chu đáo cho các buổi ghi hình, sinh hoạt và hoạt động cộng đồng của Rắn Band.",
        vibeTags: ["Hậu cần"],
      },
      {
        id: "hc-dinh-hai",
        name: "Đậu Đình Hải",
        roleTitle: "Ban Hậu cần • Cajon • Kiêm Ban Truyền thông",
        shortRole: "Hậu cần • Cajon • Truyền thông",
        photo: "/images/members/dau-dinh-hai.webp",
        avatarEmoji: "🥁",
        bio: "Thành viên đồng hành cùng Ban Hậu cần, Ban Truyền thông và đảm nhận trống Cajon giữ nhịp cho nhóm.",
        vibeTags: ["Hậu cần", "Cajon", "Truyền thông"],
      },
      {
        id: "hc-tuan-kiet",
        name: "Tuấn Kiệt",
        roleTitle: "Ban Hậu cần • Guitar (Ban Âm nhạc)",
        shortRole: "Hậu cần • Guitar",
        photo: "/images/members/tuan-kiet.webp",
        avatarEmoji: "🎸",
        bio: "Thành viên Ban Hậu cần kiêm Guitar của Ban Âm nhạc — hỗ trợ chu đáo phía sau cánh gà trước mỗi buổi tập và ghi hình.",
        vibeTags: ["Hậu cần", "Guitar"],
      },
      {
        id: "hc-thien-tam",
        name: "Vũ Thiện Tâm",
        roleTitle: "Thành viên Ban Hậu cần • Kiêm Ban Truyền thông",
        shortRole: "Hậu cần • Kiêm Truyền thông",
        photo: "/images/members/vu-thien-tam.webp",
        avatarEmoji: "✨",
        bio: "Thành viên Ban Hậu cần kiêm Ban Truyền thông — luôn sẵn sàng hỗ trợ công tác tổ chức và sản xuất cho nhóm.",
        vibeTags: ["Hậu cần", "Truyền thông"],
      },
      {
        id: "hc-the-son",
        name: "Phan Lê Thế Sơn",
        roleTitle: "Ban Hậu cần • Trưởng Ban Âm nhạc (Guitar)",
        shortRole: "Hậu cần • Guitar",
        photo: "/images/members/phan-le-the-son.webp",
        avatarEmoji: "🎸",
        bio: "Trưởng Ban Âm nhạc (Guitar) đồng thời sát cánh cùng Ban Hậu cần trong các hoạt động chung và buổi quay ngoại cảnh.",
        vibeTags: ["Hậu cần", "Guitar"],
      },
    ],
  },
];
