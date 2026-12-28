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
  nickname: string;
  roleTitle: string;
  shortRole: string;
  currentJob?: string;
  educationLabel?: string;
  isLeaderOrHead?: boolean;
  /** Đường dẫn ảnh tách nền PNG/WebP đặt trong web/public/images/members/ (VD: "/images/members/quanganh.png") */
  photoSerious?: string | null;
  photoChaotic?: string | null;
  avatarEmojiSerious: string;
  avatarEmojiChaotic: string;
  bioSerious: string;
  bioChaotic: string;
  signatureLine: string;
  vibeTags: string[];
  experiences?: MemberExperienceItem[];
  contact?: {
    phoneDisplay: string;
    phoneHref: string;
    email: string;
    emailHref: string;
  };
  stats: {
    energy: number; // 1 - 10
    comedy: number; // 1 - 10
  };
}

export interface LeadershipUnit {
  id: string;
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
  unitHighlights: string[];
  members: PublicMemberProfile[];
}

export interface LiveSessionItem {
  id: string;
  title: string;
  vibeTag: string;
  status: "Sắp lên sóng" | "Đã phát hành";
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
    accentBg: "bg-[#facc15]",
    accentText: "text-zinc-900",
    haloColor: "bg-orange-400/35",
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
    shortTaglineSerious:
      "Làm Data Analysis nhưng mang trọn máu nghệ thuật và phong trào sinh viên UIT — người giữ nhịp kết nối các ban và dẫn dắt hành trình dài hơi của Rắn Band.",
    shortTaglineChaotic:
      "Ban ngày soi dữ liệu Data Analysis cực nghiêm túc, tối về mở kèo tụ tập, nhắc lịch anh em và bị cả band trêu nhiều nhất.",
    unitDescription:
      "Phụ trách kết nối giữa các ban, giữ lửa tinh thần chung và định hình màu sắc cho từng dự án âm nhạc, khám phá địa phương cũng như các hoạt động cộng đồng của Rắn Band.",
    unitHighlights: [
      "Điều phối chung các dự án của nhóm",
      "Kết nối các ban hoạt động ăn ý",
      "Gắn kết tinh thần anh em trên hành trình dài",
    ],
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
        signatureLine: "Làm chơi nhưng phải làm tới nơi tới chốn — vui hết mình và sống có chất!",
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
        stats: { energy: 10, comedy: 9 },
      },
    ],
  },
  {
    id: "truyen-thong",
    badge: "Trưởng Ban",
    cardTitle: "Ban Truyền thông",
    unitName: "Ban Truyền thông",
    accentBg: "bg-orange-200",
    accentText: "text-orange-950",
    haloColor: "bg-[#ff5722]/25",
    leaderName: "Trưởng Ban Truyền thông",
    leaderNickname: "Mẫu tạm",
    leaderRole: "Phụ trách nội dung & hình ảnh",
    leaderPhotoSerious: null,
    leaderPhotoChaotic: null,
    leaderEmojiSerious: "🎬",
    leaderEmojiChaotic: "😜",
    shortTaglineSerious: "Kể câu chuyện của Rắn Band bằng những khung hình gần gũi và vui nhộn.",
    shortTaglineChaotic: "Đội quân chuyên bắt trend, lưu giữ khoảnh khắc dìm hàng không sót một ai.",
    unitDescription:
      "Ban Truyền thông chịu trách nhiệm lên ý tưởng, kể chuyện qua hình ảnh/video và giữ nhịp giao lưu hàng ngày cùng khán giả yêu mến Rắn Band.",
    unitHighlights: [
      "Sáng tạo nội dung giải trí & hậu trường",
      "Sản xuất hình ảnh cho các số Live Session & Review",
      "Giao lưu, kết nối cùng cộng đồng khán giả",
    ],
    members: [
      {
        id: "tt-01",
        name: "Trưởng Ban Truyền thông (Mẫu)",
        nickname: "Đầu tàu Content",
        roleTitle: "Trưởng Ban Truyền thông",
        shortRole: "Trưởng Ban • Ý tưởng",
        isLeaderOrHead: true,
        avatarEmojiSerious: "🎬",
        avatarEmojiChaotic: "😜",
        bioSerious: "Dẫn dắt định hướng nội dung, giữ màu sắc trẻ trung và chân thật trong từng sản phẩm.",
        bioChaotic: "Mỗi lần mở miệng là ra thêm ba kịch bản lầy lội khiến cả nhóm cười không ngậm được mồm.",
        signatureLine: "Cứ tự nhiên đi, khoảnh khắc tự nhiên nhất mới là khoảnh khắc viral!",
        vibeTags: ["Kịch bản", "Bắt trend", "Truyền thông"],
        stats: { energy: 9, comedy: 10 },
      },
      {
        id: "tt-02",
        name: "Thành viên Truyền thông 02 (Mẫu)",
        nickname: "Góc máy chất",
        roleTitle: "Hình ảnh & Ghi hình",
        shortRole: "Ghi hình & Dựng",
        avatarEmojiSerious: "📷",
        avatarEmojiChaotic: "🕵️",
        bioSerious: "Bắt trọn những góc hình tự nhiên, đầy cảm xúc từ lúc hát mộc đến những chuyến đi chơi.",
        bioChaotic: "Đi đâu cũng cầm máy sẵn — đồng đội vừa lộ biểu cảm lạ là thành meme ngay.",
        signatureLine: "Đứng yên 3 giây, góc này lên hình bao đẹp!",
        vibeTags: ["Ghi hình", "Ánh sáng", "Hậu trường"],
        stats: { energy: 8, comedy: 9 },
      },
      {
        id: "tt-03",
        name: "Thành viên Truyền thông 03 (Mẫu)",
        nickname: "Chủ xị giao lưu",
        roleTitle: "Cộng đồng & Tương tác",
        shortRole: "Kết nối khán giả",
        avatarEmojiSerious: "💬",
        avatarEmojiChaotic: "🔥",
        bioSerious: "Trò chuyện cùng khán giả, tổng hợp yêu cầu bài hát và địa điểm thú vị tại Đồng Nai.",
        bioChaotic: "Trả lời bình luận mặn hơn cả muối biển, luôn sẵn sàng bắt chuyện với mọi người.",
        signatureLine: "Nhắn gì tụi mình cũng rep hết nha!",
        vibeTags: ["Tương tác", "Cộng đồng", "Hài hước"],
        stats: { energy: 9, comedy: 9 },
      },
    ],
  },
  {
    id: "am-nhac",
    badge: "Trưởng Ban",
    cardTitle: "Ban Âm nhạc",
    unitName: "Ban Âm nhạc",
    accentBg: "bg-sky-200",
    accentText: "text-sky-950",
    haloColor: "bg-sky-500/25",
    leaderName: "Trưởng Ban Âm nhạc",
    leaderNickname: "Mẫu tạm",
    leaderRole: "Phụ trách chuyên môn & phối bài",
    leaderPhotoSerious: null,
    leaderPhotoChaotic: null,
    leaderEmojiSerious: "🎸",
    leaderEmojiChaotic: "🥁",
    shortTaglineSerious: "Giữ linh hồn âm nhạc mộc mạc cho các bản Live Session của nhóm.",
    shortTaglineChaotic: "Lúc tập thì nghiêm túc, lúc nghỉ giải lao thì hay bẻ nhạc ballad sang nhạc quẩy.",
    unitDescription:
      "Ban Âm nhạc là trái tim của Rắn Band — nơi chọn bài, chia bè, hòa quyện Guitar, Cajon, Organ và giọng hát để mang đến những số Live Session mộc mạc, gần gũi.",
    unitHighlights: [
      "Chọn lọc và làm mới các ca khúc theo phong cách mộc",
      "Kết hợp Guitar, Cajon, Organ và hòa giọng tập thể",
      "Chuẩn bị cho các số Live Session đầy cảm xúc",
    ],
    members: [
      {
        id: "an-01",
        name: "Trưởng Ban Âm nhạc (Mẫu)",
        nickname: "Giữ nhịp chính",
        roleTitle: "Trưởng Ban • Guitar chính",
        shortRole: "Trưởng Ban • Guitar",
        isLeaderOrHead: true,
        avatarEmojiSerious: "🎸",
        avatarEmojiChaotic: "🤣",
        bioSerious: "Định hình màu sắc bản phối acoustic, dẫn nhịp cho cả ban nhạc khi lên sóng Live Session.",
        bioChaotic: "Lên dây đàn hết 15 phút, đánh sai một nốt là cười nguyên buổi tập.",
        signatureLine: "Cảm xúc thật quan trọng hơn mọi kỹ thuật!",
        vibeTags: ["Guitar", "Phối bài", "Acoustic"],
        stats: { energy: 9, comedy: 8 },
      },
      {
        id: "an-02",
        name: "Thành viên Âm nhạc 02 (Mẫu)",
        nickname: "Tay trống Cajon",
        roleTitle: "Cajon • Tiết tấu",
        shortRole: "Cajon",
        avatarEmojiSerious: "🥁",
        avatarEmojiChaotic: "💥",
        bioSerious: "Giữ tiết tấu chắc chắn, tạo điểm nhấn bùng nổ cho mỗi đoạn điệp khúc.",
        bioChaotic: "Chỉ cần đập một tiếng 'BÙM' là cả nhóm lập tức chuyển từ tấu hài sang diễn sâu.",
        signatureLine: "Nhịp chắc thì bài nào cũng cuốn!",
        vibeTags: ["Cajon", "Giữ nhịp", "Năng lượng"],
        stats: { energy: 10, comedy: 9 },
      },
      {
        id: "an-03",
        name: "Thành viên Âm nhạc 03 (Mẫu)",
        nickname: "Phím đàn cảm xúc",
        roleTitle: "Organ • Hòa âm",
        shortRole: "Organ",
        avatarEmojiSerious: "🎹",
        avatarEmojiChaotic: "😈",
        bioSerious: "Đắp lớp hòa âm mềm mại, làm dày không gian âm nhạc cho các bản ballad và mashup.",
        bioChaotic: "Chuyên gia đổi điệu bất ngờ để thử độ nhịn cười của ca sĩ.",
        signatureLine: "Thêm một hợp âm màu là cả bài khác hẳn liền.",
        vibeTags: ["Organ", "Hòa âm", "Sáng tạo"],
        stats: { energy: 8, comedy: 9 },
      },
      {
        id: "an-04",
        name: "Thành viên Âm nhạc 04 (Mẫu)",
        nickname: "Giọng ca chính",
        roleTitle: "Vocal • Dẫn cảm xúc",
        shortRole: "Vocal",
        avatarEmojiSerious: "🎤",
        avatarEmojiChaotic: "🤭",
        bioSerious: "Kể chuyện bằng giọng hát mộc mạc, truyền cảm và gần gũi với người nghe.",
        bioChaotic: "Đang hát cực phiêu mà lỡ nhìn mặt đồng đội là bật cười ngay lập tức.",
        signatureLine: "Hát như đang tâm sự cùng hội bạn thân!",
        vibeTags: ["Vocal", "Live Session", "Cảm xúc"],
        stats: { energy: 9, comedy: 8 },
      },
    ],
  },
  {
    id: "hau-can",
    badge: "Trưởng Ban",
    cardTitle: "Ban Hậu cần & Hoạt động",
    unitName: "Ban Hậu cần & Hoạt động",
    accentBg: "bg-emerald-200",
    accentText: "text-emerald-950",
    haloColor: "bg-emerald-500/25",
    leaderName: "Trưởng Ban Hậu cần",
    leaderNickname: "Mẫu tạm",
    leaderRole: "Tổ chức lịch trình & trải nghiệm",
    leaderPhotoSerious: null,
    leaderPhotoChaotic: null,
    leaderEmojiSerious: "🧭",
    leaderEmojiChaotic: "🍜",
    shortTaglineSerious: "Hậu phương vững chắc cho mọi chuyến đi khám phá và dự án cộng đồng.",
    shortTaglineChaotic: "Thổ địa nắm trọn bản đồ quán ngon Đồng Nai và là 'tạp hóa di động' của nhóm.",
    unitDescription:
      "Ban Hậu cần & Hoạt động lo khâu tìm kiếm những điểm dừng chân thú vị tại Đồng Nai, sắp xếp lịch sinh hoạt gọn gàng và cùng cả nhóm ươm mầm các hoạt động thiện nguyện.",
    unitHighlights: [
      "Tìm kiếm không gian & địa điểm hay tại Đồng Nai",
      "Chuẩn bị chu đáo cho mỗi buổi ghi hình & sinh hoạt",
      "Đồng hành chuẩn bị cho dự án Thiện nguyện cộng đồng",
    ],
    members: [
      {
        id: "hc-01",
        name: "Trưởng Ban Hậu cần (Mẫu)",
        nickname: "Thổ địa Đồng Nai",
        roleTitle: "Trưởng Ban Hậu cần & Hoạt động",
        shortRole: "Trưởng Ban • Tổ chức",
        isLeaderOrHead: true,
        avatarEmojiSerious: "🧭",
        avatarEmojiChaotic: "🍜",
        bioSerious: "Chu đáo trong từng khâu chuẩn bị để mọi buổi gặp mặt và trải nghiệm của nhóm đều trọn vẹn.",
        bioChaotic: "Hỏi quán ăn ngon hay góc chill nào ở Đồng Nai là đọc vanh vách trong 3 giây.",
        signatureLine: "Đi đâu cũng được, miễn là vui và đầy đủ đồ nghề!",
        vibeTags: ["Khám phá", "Tổ chức", "Chu đáo"],
        stats: { energy: 9, comedy: 9 },
      },
      {
        id: "hc-02",
        name: "Thành viên Hậu cần 02 (Mẫu)",
        nickname: "Hậu phương ấm áp",
        roleTitle: "Hỗ trợ sự kiện & Cộng đồng",
        shortRole: "Hỗ trợ & Cộng đồng",
        avatarEmojiSerious: "🤝",
        avatarEmojiChaotic: "🎒",
        bioSerious: "Luôn sẵn sàng hỗ trợ mọi người sau cánh gà và dành nhiều tâm huyết cho mảng thiện nguyện.",
        bioChaotic: "Mở ba lô ra cái gì cũng có, từ dây đàn dự phòng cho tới đồ ăn vặt cứu đói.",
        signatureLine: "Một chút chuẩn bị kỹ giúp cả nhóm thoải mái cháy hết mình!",
        vibeTags: ["Hậu cần", "Thiện nguyện", "Tận tâm"],
        stats: { energy: 8, comedy: 8 },
      },
    ],
  },
];

export const LIVE_SESSIONS: LiveSessionItem[] = [
  {
    id: "ls-01",
    title: "Live Session #01 — Bản Mashup Mộc Mở Màn",
    vibeTag: "Acoustic • Full Band",
    status: "Sắp lên sóng",
    summary: "Những giai điệu quen thuộc được phối lại mộc mạc với Guitar, Cajon, Organ và phần hòa giọng ấm áp.",
    videoUrl: null,
  },
  {
    id: "ls-02",
    title: "Hát Mộc Hoàng Hôn — Một Góc Đồng Nai",
    vibeTag: "Outdoor • Chill",
    status: "Sắp lên sóng",
    summary: "Một buổi chiều ngồi cùng nhau ngoài trời, thả trôi giai điệu nhẹ nhàng không kịch bản cầu kỳ.",
    videoUrl: null,
  },
];

export const DONG_NAI_REVIEWS: DongNaiReviewItem[] = [
  {
    id: "rv-01",
    placeName: "Khám phá thiên đường ăn vặt cuối tuần tại Đồng Nai",
    area: "Đồng Nai",
    summary: "Cùng hội bạn đi thẩm những món ăn vặt ngon – bổ – hợp túi tiền và chấm điểm chân thật nhất.",
    scores: { vibe: "Vui hết nấc", taste: "Sắp chấm", hangout: "Hợp đi đông" },
    status: "Sắp lên sóng",
    videoUrl: null,
  },
  {
    id: "rv-02",
    placeName: "Góc cà phê sân vườn cực chill cho buổi tụ tập cuối tuần",
    area: "Đồng Nai",
    summary: "Tìm những không gian thoáng mát, nước ngon và thoải mái cho nhóm bạn ngồi trò chuyện, nghêu ngao.",
    scores: { vibe: "Cực chill", taste: "Sắp chấm", hangout: "Rộng rãi" },
    status: "Sắp lên sóng",
    videoUrl: null,
  },
];
