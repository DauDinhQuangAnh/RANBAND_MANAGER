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
  photoSerious?: string | null;
  photoChaotic?: string | null;
  avatarEmojiSerious: string;
  avatarEmojiChaotic: string;
  bioSerious: string;
  bioChaotic: string;
  signatureLine?: string;
  signatureLineChaotic?: string;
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
  haloColor: string;
  leaderName: string;
  leaderNickname: string;
  leaderRole: string;
  leaderCurrentJob?: string;
  leaderHighlights?: string[];
  /** Ảnh tách nền PNG/WebP đứng nổi trên thẻ dọc cỡ lớn */
  leaderPhotoSerious?: string | null;
  leaderPhotoChaotic?: string | null;
  leaderEmojiSerious: string;
  leaderEmojiChaotic: string;
  shortTaglineSerious: string;
  shortTaglineChaotic: string;
  unitDescription: string;
  members: PublicMemberProfile[];
}

export interface LiveSessionItem {
  id: string;
  title: string;
  vibeTag: string;
  status: "Đang tiến hành" | "Sắp lên sóng" | "Đã phát hành";
  summary: string;
  videoUrl: string | null;
}

export interface DongNaiReviewItem {
  id: string;
  placeName: string;
  area: string;
  summary: string;
  scores: {
    vibe: string;
    taste: string;
    hangout: string;
  };
  status: "Sắp lên sóng" | "Đã lên sóng";
  videoUrl: string | null;
}

export const BAND_META = {
  name: "Rắn Band",
  location: "Đồng Nai",
  logoPath: null as string | null,
  heroVideo: {
    title: "Intro chính thức Rắn Band Ver.04",
    subtitle: "13 thành viên • 3 Ban • Đồng Nai",
    durationLabel: "01:38",
    badgeSerious: "INTRO VER.04 • FULL HD",
    badgeChaotic: "ĐỘI HÌNH VER.04 • LÊN NHẠC!",
    src: "https://blmpjgifnbecspphoccq.supabase.co/storage/v1/object/public/public-media/ranband-v4-16x9.mp4",
    poster: "/images/ranband-v4-poster.webp",
    width: 1920,
    height: 1080,
  },
  heroSerious: {
    badge: "ĐỒNG NAI • ÂM NHẠC & TRẢI NGHIỆM",
    headlineLines: ["Chơi nhạc hết mình,", "rong chơi đất Đồng Nai."] as [string, string],
    subtext:
      "Hát mộc qua các số Live Session, khám phá góc vui Đồng Nai và lan tỏa năng lượng tích cực.",
  },
  heroChaotic: {
    badge: "CHẾ ĐỘ BẤT ỔN ĐANG BẬT",
    headlineLines: ["Lên hình cực sâu,", "tắt máy cực lầy."] as [string, string],
    subtext:
      "Tập nhạc thì nghiêm túc, nghỉ giải lao thì tấu hài — cứ bật nhạc lên là cháy hết mình!",
  },
  channels: {
    facebook: {
      label: "Fanpage Facebook",
      status: "Đang cập nhật link",
      url: null as string | null,
    },
    tiktok: {
      label: "TikTok Rắn Band",
      status: "Sắp ra mắt",
      url: null as string | null,
    },
  },
  contact: {
    fullName: "Đậu Đình Quang Anh",
    roleLabel: "Leader Rắn Band",
    phoneDisplay: "0976 814 910",
    phoneHref: "tel:0976814910",
    email: "ddqa2208@gmail.com",
    emailHref: "mailto:ddqa2208@gmail.com",
  },
  pillars: ["Live Session", "Khám phá Đồng Nai", "Góc giải trí", "Thiện nguyện"],
};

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
    haloColor: "bg-amber-200/45",
    leaderName: "Đậu Đình Quang Anh",
    leaderNickname: "Lead",
    leaderRole: "Leader Rắn Band",
    leaderCurrentJob: "Data Analysis",
    leaderHighlights: [
      "Ban Chủ nhiệm CLB Lớp trưởng UIT",
      "CLB CSAC (Computer Science Art Club)",
      "BCH Đoàn khoa HTTT UIT",
      "Đội CTXH & Mùa Hè Xanh UIT",
    ],
    leaderPhotoSerious: "/images/members/quang-anh.webp",
    leaderPhotoChaotic: "/images/members/quang-anh.webp",
    leaderEmojiSerious: "⚡",
    leaderEmojiChaotic: "🫡",
    shortTaglineSerious: "Music save my life, wanna try ?.",
    shortTaglineChaotic: "Chủ yếu là nhậu lai rai :).",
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
        photoSerious: "/images/members/quang-anh.webp",
        photoChaotic: "/images/members/quang-anh.webp",
        avatarEmojiSerious: "⚡",
        avatarEmojiChaotic: "🫡",
        bioSerious:
          "Hiện đang làm việc trong lĩnh vực IT (Data Analysis), trưởng thành từ môi trường phong trào sinh viên, nghệ thuật và công tác xã hội tại Trường Đại học Công nghệ Thông tin – ĐHQG-HCM (UIT). Đứng vai trò Leader Rắn Band với mong muốn xây dựng một tập thể vui vẻ, gắn kết, chơi nhạc tử tế và tạo ra giá trị tích cực cho cộng đồng.",
        bioChaotic:
          "Ban ngày phân tích dữ liệu (Data Analysis) nghiêm nghị, cuối tuần hóa thân thành tổng đạo diễn mọi kèo vui ở Đồng Nai — miệng luôn nhắc 'tập trung vào bài nha mấy đứa' nhưng ai rủ ăn ngon là gật đầu đầu tiên.",
        signatureLine: "Music save my life, wanna try ?.",
        signatureLineChaotic: "Chủ yếu là nhậu lai rai :).",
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
    haloColor: "bg-rose-400/25",
    leaderName: "Đậu Thị Thanh Mai",
    leaderNickname: "Trưởng Ban",
    leaderRole: "Trưởng Ban Truyền thông",
    leaderPhotoSerious: "/images/members/dau-thi-thanh-mai.webp",
    leaderPhotoChaotic: "/images/members/dau-thi-thanh-mai.webp",
    leaderEmojiSerious: "🎬",
    leaderEmojiChaotic: "😜",
    shortTaglineSerious: "Kể câu chuyện của Rắn Band bằng những khung hình gần gũi và vui nhộn.",
    shortTaglineChaotic: "Đội quân chuyên bắt trend, lưu giữ khoảnh khắc hậu trường vui nhộn.",
    unitDescription:
      "Ban Truyền thông chịu trách nhiệm lên ý tưởng, kể chuyện qua hình ảnh/video và giữ nhịp giao lưu hàng ngày cùng khán giả yêu mến Rắn Band.",
    members: [
      {
        id: "tt-thanh-mai",
        name: "Đậu Thị Thanh Mai",
        roleTitle: "Trưởng Ban Truyền thông",
        shortRole: "Trưởng Ban Truyền thông",
        isLeaderOrHead: true,
        photoSerious: "/images/members/dau-thi-thanh-mai.webp",
        photoChaotic: "/images/members/dau-thi-thanh-mai.webp",
        avatarEmojiSerious: "🎬",
        avatarEmojiChaotic: "😜",
        bioSerious:
          "Đảm nhận vai trò Trưởng Ban Truyền thông — dẫn dắt nội dung, hình ảnh và kết nối câu chuyện của Rắn Band đến khán giả.",
        bioChaotic:
          "Đầu tàu Ban Truyền thông — chuyên lên kèo nội dung vui nhộn và bắt trọn từng khoảnh khắc đáng nhớ của nhóm.",
        vibeTags: ["Trưởng Ban", "Truyền thông"],
      },
      {
        id: "tt-dinh-hai",
        name: "Đậu Đình Hải",
        roleTitle: "Ban Truyền thông • Cajon • Kiêm Ban Hậu cần",
        shortRole: "Truyền thông • Cajon • Hậu cần",
        photoSerious: "/images/members/dau-dinh-hai.webp",
        photoChaotic: "/images/members/dau-dinh-hai.webp",
        avatarEmojiSerious: "🥁",
        avatarEmojiChaotic: "😎",
        bioSerious:
          "Thành viên đa năng đồng hành cùng Ban Truyền thông, Ban Hậu cần và đảm nhận vị trí trống Cajon giữ nhịp cho Rắn Band.",
        bioChaotic:
          "Vừa chạy Truyền thông, lo Hậu cần vừa gõ Cajon cực chắc tay mỗi khi Rắn Band lên kèo.",
        vibeTags: ["Truyền thông", "Cajon", "Hậu cần"],
      },
      {
        id: "tt-thien-tam",
        name: "Vũ Thiện Tâm",
        roleTitle: "Thành viên Ban Truyền thông • Kiêm Ban Hậu cần",
        shortRole: "Truyền thông • Kiêm Hậu cần",
        photoSerious: "/images/members/vu-thien-tam.webp",
        photoChaotic: "/images/members/vu-thien-tam.webp",
        avatarEmojiSerious: "✨",
        avatarEmojiChaotic: "🔥",
        bioSerious:
          "Thành viên Ban Truyền thông đồng thời hỗ trợ Ban Hậu cần chuẩn bị cho các buổi ghi hình và trải nghiệm thực tế.",
        bioChaotic:
          "Góp mặt đều đặn từ khâu Truyền thông tới Hậu cần trong mọi buổi tụ tập của Rắn Band.",
        vibeTags: ["Truyền thông", "Hậu cần"],
      },
      {
        id: "tt-yen-trinh",
        name: "Phạm Yến Trinh",
        roleTitle: "Designer • Ban Truyền thông",
        shortRole: "Designer • Truyền thông",
        photoSerious: "/images/members/pham-yen-trinh.webp",
        photoChaotic: "/images/members/pham-yen-trinh.webp",
        avatarEmojiSerious: "🎨",
        avatarEmojiChaotic: "✨",
        bioSerious:
          "Designer của Rắn Band trong Ban Truyền thông — phụ trách thiết kế hình ảnh, ấn phẩm và thổi màu sắc riêng cho từng sản phẩm của nhóm.",
        bioChaotic:
          "Phù thủy thiết kế của Rắn Band — biến mọi ý tưởng bay bổng của cả nhóm thành ấn phẩm nhìn phát mê liền.",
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
    haloColor: "bg-sky-500/25",
    leaderName: "Phan Lê Thế Sơn",
    leaderNickname: "Trưởng Ban",
    leaderRole: "Trưởng Ban Âm nhạc",
    leaderPhotoSerious: "/images/members/phan-le-the-son.webp",
    leaderPhotoChaotic: "/images/members/phan-le-the-son.webp",
    leaderEmojiSerious: "🎸",
    leaderEmojiChaotic: "🥁",
    shortTaglineSerious: "Giữ linh hồn âm nhạc mộc mạc cho các bản Live Session của nhóm.",
    shortTaglineChaotic: "Lúc tập thì nghiêm túc, lúc nghỉ giải lao thì tấu hài không trượt nhịp.",
    unitDescription:
      "Ban Âm nhạc là trái tim của Rắn Band — nơi chọn bài, chia bè, hòa quyện Guitar, Cajon, Organ và giọng hát để mang đến những số Live Session mộc mạc, gần gũi.",
    members: [
      {
        id: "an-the-son",
        name: "Phan Lê Thế Sơn",
        roleTitle: "Trưởng Ban Âm nhạc • Guitar • Kiêm Ban Hậu cần",
        shortRole: "Trưởng Ban • Guitar",
        isLeaderOrHead: true,
        photoSerious: "/images/members/phan-le-the-son.webp",
        photoChaotic: "/images/members/phan-le-the-son.webp",
        avatarEmojiSerious: "🎸",
        avatarEmojiChaotic: "🤣",
        bioSerious:
          "Đảm nhận vai trò Trưởng Ban Âm nhạc (Guitar) kiêm hỗ trợ Ban Hậu cần — dẫn dắt màu sắc âm nhạc cho các buổi tập và Live Session của Rắn Band.",
        bioChaotic:
          "Trưởng Ban Âm nhạc cầm Guitar kiêm chân Hậu cần nhiệt huyết — cứ lên nhạc là cháy hết mình.",
        vibeTags: ["Trưởng Ban", "Guitar", "Âm nhạc", "Hậu cần"],
      },
      {
        id: "an-tuan-kiet",
        name: "Tuấn Kiệt",
        roleTitle: "Guitar • Ban Âm nhạc • Kiêm Ban Hậu cần",
        shortRole: "Guitar • Kiêm Hậu cần",
        photoSerious: "/images/members/tuan-kiet.webp",
        photoChaotic: "/images/members/tuan-kiet.webp",
        avatarEmojiSerious: "🎸",
        avatarEmojiChaotic: "⚡",
        bioSerious:
          "Đảm nhận vị trí Guitar trong Ban Âm nhạc kiêm Ban Hậu cần — đồng hành từ khâu chuẩn bị cho tới khi cất tiếng nhạc.",
        bioChaotic:
          "Có mặt từ lúc dọn đồ Hậu cần cho tới lúc ôm Guitar chốt bài cùng Ban Âm nhạc.",
        vibeTags: ["Guitar", "Âm nhạc", "Hậu cần"],
      },
      {
        id: "an-dinh-hai",
        name: "Đậu Đình Hải",
        roleTitle: "Cajon • Kiêm Ban Truyền thông & Ban Hậu cần",
        shortRole: "Cajon • Truyền thông & Hậu cần",
        photoSerious: "/images/members/dau-dinh-hai.webp",
        photoChaotic: "/images/members/dau-dinh-hai.webp",
        avatarEmojiSerious: "🥁",
        avatarEmojiChaotic: "💥",
        bioSerious:
          "Đảm nhận trống Cajon giữ tiết tấu chắc chắn cho các bản Live Session, đồng thời hỗ trợ cả Ban Truyền thông lẫn Ban Hậu cần.",
        bioChaotic:
          "Chân đa năng vừa gõ Cajon giữ nhịp cho cả band vừa chạy hết Truyền thông tới Hậu cần.",
        vibeTags: ["Cajon", "Truyền thông", "Hậu cần"],
      },
      {
        id: "an-thien",
        name: "Thiên",
        roleTitle: "Organ • Ban Âm nhạc",
        shortRole: "Organ",
        photoSerious: "/images/members/thien.webp",
        photoChaotic: "/images/members/thien.webp",
        avatarEmojiSerious: "🎹",
        avatarEmojiChaotic: "😎",
        bioSerious:
          "Đảm nhận phím đàn Organ trong Ban Âm nhạc — đắp lớp hòa âm mềm mại và làm dày màu sắc cho từng bản phối của Rắn Band.",
        bioChaotic:
          "Phù thủy phím đàn Organ — chỉ cần đặt tay lên phím là cả buổi tập lên mood ngay.",
        vibeTags: ["Organ", "Âm nhạc"],
      },
      {
        id: "an-chi-dung",
        name: "Hồ Chí Dũng",
        roleTitle: "Vocal • Ban Âm nhạc",
        shortRole: "Vocal",
        photoSerious: "/images/members/ho-chi-dung.webp",
        photoChaotic: "/images/members/ho-chi-dung.webp",
        avatarEmojiSerious: "🎤",
        avatarEmojiChaotic: "😄",
        bioSerious:
          "Đảm nhận vị trí Vocal trong Ban Âm nhạc — đồng hành cùng nhóm trong các buổi tập luyện và thu âm Live Session mộc mạc.",
        bioChaotic:
          "Giọng ca Ban Âm nhạc mang năng lượng thoải mái, vui vẻ trong mỗi buổi tập.",
        vibeTags: ["Vocal", "Âm nhạc"],
      },
      {
        id: "an-phong-phuc",
        name: "Phong Phúc",
        roleTitle: "Vocal • Ban Âm nhạc • Trưởng Ban Hậu cần",
        shortRole: "Vocal • Trưởng Ban Hậu cần",
        photoSerious: "/images/members/phong-phuc.webp",
        photoChaotic: "/images/members/phong-phuc.webp",
        avatarEmojiSerious: "🎤",
        avatarEmojiChaotic: "✨",
        bioSerious:
          "Đảm nhận Vocal trong Ban Âm nhạc đồng thời là Trưởng Ban Hậu cần — góp sức cả trên sân khấu tập nhạc lẫn khâu tổ chức phía sau.",
        bioChaotic:
          "Vừa góp giọng trong Ban Âm nhạc vừa cầm trịch đội Hậu cần ở mọi buổi đi kèo.",
        vibeTags: ["Vocal", "Trưởng Ban Hậu cần", "Âm nhạc"],
      },
      {
        id: "an-nguyen-dong",
        name: "Nguyễn Đông",
        roleTitle: "Vocal • Ban Âm nhạc",
        shortRole: "Vocal",
        photoSerious: "/images/members/nguyen-dong.webp",
        photoChaotic: "/images/members/nguyen-dong.webp",
        avatarEmojiSerious: "🎤",
        avatarEmojiChaotic: "😁",
        bioSerious:
          "Đảm nhận Vocal trong Ban Âm nhạc — góp phần tạo nên màu sắc hòa giọng gần gũi và giàu cảm xúc cho Rắn Band.",
        bioChaotic:
          "Góp giọng hát lẫn tiếng cười trong những buổi tập cuối tuần của cả nhóm.",
        vibeTags: ["Vocal", "Âm nhạc"],
      },
      {
        id: "an-tieu-tan",
        name: "Tiêu Tân",
        roleTitle: "Vocal • Ban Âm nhạc",
        shortRole: "Vocal",
        photoSerious: "/images/members/tieu-tan.webp",
        photoChaotic: "/images/members/tieu-tan.webp",
        avatarEmojiSerious: "🎤",
        avatarEmojiChaotic: "🔥",
        bioSerious:
          "Đảm nhận Vocal trong Ban Âm nhạc — góp giọng hoàn thiện các bản phối và buổi trình diễn mộc của Rắn Band.",
        bioChaotic:
          "Luôn sẵn sàng cất giọng nhập cuộc cùng anh em trong mọi buổi tập và số Live Session sắp tới.",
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
    haloColor: "bg-emerald-500/25",
    leaderName: "Phong Phúc",
    leaderNickname: "Trưởng Ban",
    leaderRole: "Trưởng Ban Hậu cần",
    leaderPhotoSerious: "/images/members/phong-phuc.webp",
    leaderPhotoChaotic: "/images/members/phong-phuc.webp",
    leaderEmojiSerious: "🧭",
    leaderEmojiChaotic: "🍜",
    shortTaglineSerious: "Hậu phương vững chắc cho mọi chuyến đi khám phá và dự án cộng đồng.",
    shortTaglineChaotic: "Lo trọn hậu cần cho mọi kèo vui ở Đồng Nai — cứ lên lịch là có mặt!",
    unitDescription:
      "Ban Hậu cần lo khâu chuẩn bị cho từng buổi ghi hình, tìm kiếm những điểm dừng chân thú vị tại Đồng Nai và cùng cả nhóm ươm mầm các hoạt động thiện nguyện.",
    members: [
      {
        id: "hc-phong-phuc",
        name: "Phong Phúc",
        roleTitle: "Trưởng Ban Hậu cần • Vocal (Ban Âm nhạc)",
        shortRole: "Trưởng Ban • Vocal",
        isLeaderOrHead: true,
        photoSerious: "/images/members/phong-phuc.webp",
        photoChaotic: "/images/members/phong-phuc.webp",
        avatarEmojiSerious: "🧭",
        avatarEmojiChaotic: "✨",
        bioSerious:
          "Đảm nhận vai trò Trưởng Ban Hậu cần kiêm Vocal Ban Âm nhạc — giữ nhịp chuẩn bị chu đáo để mọi buổi ghi hình, sinh hoạt và chuyến đi của Rắn Band diễn ra trọn vẹn.",
        bioChaotic:
          "Đầu tàu hậu phương vững chắc của cả nhóm kiêm giọng ca Ban Âm nhạc — có mặt là mọi kèo đều gọn gàng từ A tới Z.",
        vibeTags: ["Trưởng Ban", "Hậu cần", "Vocal"],
      },
      {
        id: "hc-phuoc-loc",
        name: "Lê Phước Lộc",
        roleTitle: "Thành viên Ban Hậu cần",
        shortRole: "Thành viên Ban Hậu cần",
        photoSerious: "/images/members/le-phuoc-loc.webp",
        photoChaotic: "/images/members/le-phuoc-loc.webp",
        avatarEmojiSerious: "🧭",
        avatarEmojiChaotic: "🍜",
        bioSerious:
          "Thành viên Ban Hậu cần — đồng hành chuẩn bị chu đáo cho các buổi ghi hình, sinh hoạt và hoạt động cộng đồng của Rắn Band.",
        bioChaotic:
          "Hậu phương cực nhiệt của cả nhóm trong mọi kèo tụ tập và khám phá tại Đồng Nai.",
        vibeTags: ["Hậu cần"],
      },
      {
        id: "hc-dinh-hai",
        name: "Đậu Đình Hải",
        roleTitle: "Ban Hậu cần • Cajon • Kiêm Ban Truyền thông",
        shortRole: "Hậu cần • Cajon • Truyền thông",
        photoSerious: "/images/members/dau-dinh-hai.webp",
        photoChaotic: "/images/members/dau-dinh-hai.webp",
        avatarEmojiSerious: "🥁",
        avatarEmojiChaotic: "😎",
        bioSerious:
          "Thành viên đồng hành cùng Ban Hậu cần, Ban Truyền thông và đảm nhận trống Cajon giữ nhịp cho nhóm.",
        bioChaotic:
          "Thành viên đa năng chạy Hậu cần, Truyền thông lẫn gõ Cajon mỗi khi Rắn Band lên kèo.",
        vibeTags: ["Hậu cần", "Cajon", "Truyền thông"],
      },
      {
        id: "hc-tuan-kiet",
        name: "Tuấn Kiệt",
        roleTitle: "Ban Hậu cần • Guitar (Ban Âm nhạc)",
        shortRole: "Hậu cần • Guitar",
        photoSerious: "/images/members/tuan-kiet.webp",
        photoChaotic: "/images/members/tuan-kiet.webp",
        avatarEmojiSerious: "🎸",
        avatarEmojiChaotic: "⚡",
        bioSerious:
          "Thành viên Ban Hậu cần kiêm Guitar của Ban Âm nhạc — hỗ trợ chu đáo phía sau cánh gà trước mỗi buổi tập và ghi hình.",
        bioChaotic:
          "Có mặt từ lúc chuẩn bị Hậu cần cho tới lúc ôm Guitar lên nhạc cùng cả nhóm.",
        vibeTags: ["Hậu cần", "Guitar"],
      },
      {
        id: "hc-thien-tam",
        name: "Vũ Thiện Tâm",
        roleTitle: "Thành viên Ban Hậu cần • Kiêm Ban Truyền thông",
        shortRole: "Hậu cần • Kiêm Truyền thông",
        photoSerious: "/images/members/vu-thien-tam.webp",
        photoChaotic: "/images/members/vu-thien-tam.webp",
        avatarEmojiSerious: "✨",
        avatarEmojiChaotic: "🔥",
        bioSerious:
          "Thành viên Ban Hậu cần kiêm Ban Truyền thông — luôn sẵn sàng hỗ trợ công tác tổ chức và sản xuất cho nhóm.",
        bioChaotic:
          "Góp mặt đều đặn từ khâu Hậu cần tới Truyền thông trong mọi buổi tụ tập của Rắn Band.",
        vibeTags: ["Hậu cần", "Truyền thông"],
      },
      {
        id: "hc-the-son",
        name: "Phan Lê Thế Sơn",
        roleTitle: "Ban Hậu cần • Trưởng Ban Âm nhạc (Guitar)",
        shortRole: "Hậu cần • Guitar",
        photoSerious: "/images/members/phan-le-the-son.webp",
        photoChaotic: "/images/members/phan-le-the-son.webp",
        avatarEmojiSerious: "🎸",
        avatarEmojiChaotic: "🤣",
        bioSerious:
          "Trưởng Ban Âm nhạc (Guitar) đồng thời sát cánh cùng Ban Hậu cần trong các hoạt động chung và buổi quay ngoại cảnh.",
        bioChaotic:
          "Vừa cầm Guitar dẫn dắt Ban Âm nhạc vừa xung phong lo Hậu cần cực nhiệt cho anh em.",
        vibeTags: ["Hậu cần", "Guitar"],
      },
    ],
  },
];

export const LIVE_SESSIONS: LiveSessionItem[] = [
  {
    id: "ls-tet-2027",
    title: "Live Session Tết 2027",
    vibeTag: "3 bài hát",
    status: "Đang tiến hành",
    summary: "Dự án Live Session Tết 2027 gồm 3 bài hát đang được Rắn Band chuẩn bị và thực hiện.",
    videoUrl: null,
  },
];

export const DONG_NAI_REVIEWS: DongNaiReviewItem[] = [];
