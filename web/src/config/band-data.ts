/**
 * ============================================================================
 * DỮ LIỆU CÔNG KHAI RẮN BAND (ver4) — CHỈ CẦN SỬA FILE NÀY KHI CÓ DỮ LIỆU THẬT!
 * ============================================================================
 * Lưu ý tuân thủ AGENTS.md:
 * - Các mục chưa có thông tin thật đều đánh dấu rõ [Chờ cập nhật] / placeholder.
 * - Tuyệt đối KHÔNG gắn link hay gộp kênh TikTok cá nhân 6k follow (Mark Rober / HTX Studio).
 */

export interface BandMemberCard {
  id: string;
  slotNumber: number;
  name: string;
  nickname: string;
  role: string;
  teamTag: string;
  instrumentTag: "Vocal" | "Guitar" | "Cajon" | "Organ" | "Đa năng";
  seriousQuote: string;
  chaoticQuote: string;
  seriousEmoji: string;
  chaoticEmoji: string;
  stats: {
    comedy: number;     // 1 - 10
    punctuality: number; // 1 - 10
  };
  isPlaceholder: boolean;
}

export interface LiveSessionItem {
  id: string;
  code: string;
  title: string;
  instruments: string;
  status: "Sắp quay" | "Đã đăng";
  vibeNote: string;
  videoUrl: string | null;
}

export interface DongNaiReviewItem {
  id: string;
  code: string;
  placeName: string;
  area: string;
  summary: string;
  scores: {
    taste: string;
    groupFriendly: string;
    chill: string;
  };
  status: "Dự kiến đi thẩm" | "Đã lên sóng";
  videoUrl: string | null;
}

export const BAND_META = {
  name: "Rắn Band",
  version: "ver4",
  location: "Đồng Nai",
  memberCount: 12,
  logoPath: null as string | null, // Đặt "/brand/logo-main.png" khi copy logo vào web/public/brand/
  heroSerious: {
    badge: "BAN NHẠC NGHIỆP DƯ • ĐỒNG NAI",
    headline: "12 anh em chơi nhạc thật, sống thật tại Đồng Nai.",
    subtext:
      "Qua 4 đợt tuyển quân (ver4), Rắn Band quy tụ đủ bộ Guitar, Cajon, Organ và Vocal — mang âm nhạc mộc mạc của Live Session đến gần mọi người hơn.",
  },
  heroChaotic: {
    badge: "CẢNH BÁO: CHẾ ĐỘ BẤT ỔN ĐANG BẬT",
    headline: "Họp tập 2 tiếng thì 1 tiếng chọn quán trà sữa ở Đồng Nai.",
    subtext:
      "12 cái miệng không ai chịu nhường ai, cầm DJI Pocket 4 đi đâu là ồn tới đó — nhưng hễ đếm 1-2-3 đập Cajon là tự dưng nghiêm túc ngang!",
  },
  channels: {
    facebook: {
      label: "Fanpage Rắn Band",
      status: "Mới tạo — Chờ cập nhật link",
      url: null as string | null,
    },
    tiktok: {
      label: "TikTok Rắn Band",
      status: "Kênh riêng sắp ra mắt",
      url: null as string | null,
    },
  },
  gearHighlights: ["Guitar", "Cajon", "Organ", "DJI Pocket 4", "DJI Mic Mini 3"],
};

export const BAND_MEMBERS: BandMemberCard[] = [
  {
    id: "member-01",
    slotNumber: 1,
    name: "Quang Anh",
    nickname: "Lead ver4",
    role: "Lead / Điều hành & Kỹ thuật AI",
    teamTag: "Điều hành",
    instrumentTag: "Đa năng",
    seriousQuote: "Giữ nhịp cả band, định hướng truyền thông và dựng hậu kỳ cùng AI.",
    chaoticQuote: "Người duy nhất nhắc deadline nhưng thỉnh thoảng cũng mê code web quên giờ.",
    seriousEmoji: "🎛️",
    chaoticEmoji: "⚡",
    stats: { comedy: 8, punctuality: 9 },
    isPlaceholder: false,
  },
  {
    id: "member-02",
    slotNumber: 2,
    name: "Thành viên #02",
    nickname: "[Chờ cập nhật]",
    role: "Vocal / [Chờ cập nhật Ban]",
    teamTag: "Chờ phân Ban",
    instrumentTag: "Vocal",
    seriousQuote: "Hồ sơ chi tiết đang chờ Lead cập nhật từ danh sách ver4.",
    chaoticQuote: "Chưa lộ danh tính nhưng chắc chắn nằm trong đội quân phá đảo buổi tập.",
    seriousEmoji: "🎤",
    chaoticEmoji: "😜",
    stats: { comedy: 9, punctuality: 7 },
    isPlaceholder: true,
  },
  {
    id: "member-03",
    slotNumber: 3,
    name: "Thành viên #03",
    nickname: "[Chờ cập nhật]",
    role: "Guitar / [Chờ cập nhật Ban]",
    teamTag: "Chờ phân Ban",
    instrumentTag: "Guitar",
    seriousQuote: "Phụ trách giai điệu Guitar mộc mạc cho các số Live Session.",
    chaoticQuote: "Chỉnh dây đàn mất 20 phút, đánh nhầm hợp âm cười 30 phút.",
    seriousEmoji: "🎸",
    chaoticEmoji: "🤣",
    stats: { comedy: 8, punctuality: 7 },
    isPlaceholder: true,
  },
  {
    id: "member-04",
    slotNumber: 4,
    name: "Thành viên #04",
    nickname: "[Chờ cập nhật]",
    role: "Cajon / [Chờ cập nhật Ban]",
    teamTag: "Chờ phân Ban",
    instrumentTag: "Cajon",
    seriousQuote: "Giữ nhịp chắc tay cho cả ban nhạc khi lên sóng Live Session.",
    chaoticQuote: "Gõ 1 phát 'BÙM' là cả band tự động chuyển từ tấu hài sang diễn sâu.",
    seriousEmoji: "🥁",
    chaoticEmoji: "💥",
    stats: { comedy: 9, punctuality: 8 },
    isPlaceholder: true,
  },
  {
    id: "member-05",
    slotNumber: 5,
    name: "Thành viên #05",
    nickname: "[Chờ cập nhật]",
    role: "Organ / [Chờ cập nhật Ban]",
    teamTag: "Chờ phân Ban",
    instrumentTag: "Organ",
    seriousQuote: "Tạo lớp hòa âm mềm mượt và làm nền cảm xúc cho bản phối.",
    chaoticQuote: "Chuyên gia bẻ nhạc ballad sang nhạc xập xình trêu vocal.",
    seriousEmoji: "🎹",
    chaoticEmoji: "😈",
    stats: { comedy: 9, punctuality: 8 },
    isPlaceholder: true,
  },
  ...Array.from({ length: 7 }, (_, idx): BandMemberCard => {
    const num = idx + 6;
    const padded = String(num).padStart(2, "0");
    return {
      id: `member-${padded}`,
      slotNumber: num,
      name: `Thành viên #${padded}`,
      nickname: "[Chờ cập nhật]",
      role: "[Chờ cập nhật vai trò & Ban]",
      teamTag: "Chờ phân Ban",
      instrumentTag: num % 2 === 0 ? "Vocal" : "Đa năng",
      seriousQuote: "Mảnh ghép chính thức trong đại gia đình 12 người của Rắn Band ver4.",
      chaoticQuote: "Bí ẩn tới phút chót — đón chờ màn bóc phốt trong clip giới thiệu TR-01!",
      seriousEmoji: "🎵",
      chaoticEmoji: "🐍",
      stats: { comedy: 9, punctuality: 7 },
      isPlaceholder: true,
    };
  }),
];

export const LIVE_SESSIONS: LiveSessionItem[] = [
  {
    id: "ls-01",
    code: "LS-01",
    title: "Live Session #01 — Bản mashup ra mắt đội hình ver4",
    instruments: "Guitar • Cajon • Organ • Full Vocal",
    status: "Sắp quay",
    vibeNote: "Chơi mộc 100%, thu & quay cùng DJI Pocket 4 + Mic Mini 3.",
    videoUrl: null,
  },
  {
    id: "ls-02",
    code: "LS-02",
    title: "Acoustic ngẫu hứng một góc hoàng hôn Đồng Nai",
    instruments: "Guitar • Cajon • Vocal",
    status: "Sắp quay",
    vibeNote: "Ngồi chill ngoài trời, hát không kịch bản cầu kỳ — đúng chất bạn thân.",
    videoUrl: null,
  },
];

export const DONG_NAI_REVIEWS: DongNaiReviewItem[] = [
  {
    id: "rv-01",
    code: "RV-01",
    placeName: "Thử thách ăn vặt nhóm 12 đứa tại Đồng Nai",
    area: "Đồng Nai (Chờ chốt quán)",
    summary: "Cầm ngân sách sinh viên đi thẩm tụ điểm ăn vặt quen thuộc, chia bill minh bạch từng đồng.",
    scores: { taste: "Sắp chấm", groupFriendly: "12/12 chỗ", chill: "Vui hết nấc" },
    status: "Dự kiến đi thẩm",
    videoUrl: null,
  },
  {
    id: "rv-02",
    code: "RV-02",
    placeName: "Quán cà phê sân vườn hợp tụ tập đông & hát acoustic",
    area: "Đồng Nai (Chờ chốt quán)",
    summary: "Đánh giá theo bộ tiêu chí độc quyền Rắn Band: Đồ uống ngon, góc quay đẹp và chịu nổi độ ồn.",
    scores: { taste: "Sắp chấm", groupFriendly: "Rộng rãi", chill: "Chill mượt" },
    status: "Dự kiến đi thẩm",
    videoUrl: null,
  },
];

export const JOURNEY_STEPS = [
  {
    tag: "ver1 → ver3",
    title: "Từ vài người yêu nhạc tụ lại chơi cho vui",
    desc: "Khởi đầu nhỏ gọn, qua từng đợt tuyển thành viên để tìm ra những mảnh ghép thật sự hợp tính và hợp gu.",
  },
  {
    tag: "ver4 (Hiện tại)",
    title: "12 anh em gắn kết — Đẩy mạnh truyền thông Đồng Nai",
    desc: "Chưa vội đi show thương mại; tập trung quay Live Session, Review Đồng Nai và Content hài để mọi người biết đến Rắn Band.",
  },
  {
    tag: "Tầm nhìn dài hạn",
    title: "Thiện nguyện: Bếp nhỏ Rắn Band trước cổng bệnh viện",
    desc: "Mục tiêu tâm đắc nhất của cả nhóm: tự tay nấu những phần ăn/nước uống sạch sẽ, ấm áp và trao tận tay bệnh nhân, người nhà bệnh nhân.",
  },
];
