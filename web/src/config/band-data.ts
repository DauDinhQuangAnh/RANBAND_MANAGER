/**
 * ============================================================================
 * DỮ LIỆU CÔNG KHAI RẮN BAND (ver4) — CHỈ CẦN SỬA FILE NÀY KHI CÓ DỮ LIỆU THẬT!
 * ============================================================================
 * Hiện đang sử dụng Danh sách mẫu tạm thời 12 thành viên (khớp với context/roster-and-teams.md)
 * để triển khai chạy thử. Khi Lead chốt danh sách thật & Logo, cập nhật tại đây.
 *
 * Lưu ý tuân thủ AGENTS.md:
 * - Tuyệt đối KHÔNG gắn link hay gộp kênh TikTok cá nhân 6k follow (Mark Rober / HTX Studio).
 */

export interface BandMemberCard {
  id: string;
  slotNumber: number;
  name: string;
  nickname: string;
  role: string;
  teamTag: "Ban Truyền thông" | "Ban Âm nhạc" | "Ban Hậu cần & Sự kiện" | "Điều hành";
  instrumentTag: "Vocal" | "Guitar" | "Cajon" | "Organ" | "Đa năng";
  seriousQuote: string;
  chaoticQuote: string;
  seriousEmoji: string;
  chaoticEmoji: string;
  stats: {
    comedy: number;
    punctuality: number;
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
  logoPath: null as string | null,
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
      status: "Mới tạo — Chờ gắn link",
      url: null as string | null,
    },
    tiktok: {
      label: "TikTok Rắn Band",
      status: "Kênh mới sắp ra mắt",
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
    role: "Lead • Điều hành & Kỹ thuật AI",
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
    name: "Thành viên 02 (Mẫu)",
    nickname: "Biên tập Trend",
    role: "Vocal phụ • Kịch bản & Content",
    teamTag: "Ban Truyền thông",
    instrumentTag: "Vocal",
    seriousQuote: "Lên ý tưởng bắt trend, chia thoại tự nhiên cho cả 12 anh em.",
    chaoticQuote: "Chuyên gia nghĩ ra kịch bản lầy rồi bắt cả band diễn trước ống kính.",
    seriousEmoji: "📝",
    chaoticEmoji: "😜",
    stats: { comedy: 10, punctuality: 7 },
    isPlaceholder: true,
  },
  {
    id: "member-03",
    slotNumber: 3,
    name: "Thành viên 03 (Mẫu)",
    nickname: "Tay máy Pocket 4",
    role: "Quay DJI Pocket 4 & Thu Mic Mini 3",
    teamTag: "Ban Truyền thông",
    instrumentTag: "Đa năng",
    seriousQuote: "Bắt trọn mọi góc máy đẹp từ buổi tập Live Session đến quán xá Đồng Nai.",
    chaoticQuote: "Cầm DJI Pocket 4 đi đâu là soi cận mặt lúc đồng đội đang ăn nhiều nhất.",
    seriousEmoji: "🎥",
    chaoticEmoji: "🕵️",
    stats: { comedy: 9, punctuality: 8 },
    isPlaceholder: true,
  },
  {
    id: "member-04",
    slotNumber: 4,
    name: "Thành viên 04 (Mẫu)",
    nickname: "Admin Trực Page",
    role: "Quản trị Fanpage & TikTok Rắn Band",
    teamTag: "Ban Truyền thông",
    instrumentTag: "Đa năng",
    seriousQuote: "Giữ tương tác Fanpage ấm áp, trả lời comment và lên lịch đăng bài đều đặn.",
    chaoticQuote: "Comment dạo mặn hơn cả muối, luôn hú 11 người còn lại vào seeding 30 phút đầu.",
    seriousEmoji: "📱",
    chaoticEmoji: "💬",
    stats: { comedy: 9, punctuality: 9 },
    isPlaceholder: true,
  },
  {
    id: "member-05",
    slotNumber: 5,
    name: "Thành viên 05 (Mẫu)",
    nickname: "Guitar Chính",
    role: "Guitar Acoustic / Lead",
    teamTag: "Ban Âm nhạc",
    instrumentTag: "Guitar",
    seriousQuote: "Giữ hồn giai điệu mộc mạc cho những bản Live Session chất lượng.",
    chaoticQuote: "Chỉnh dây đàn hết 20 phút, đánh nhầm hợp âm cả nhóm cười thêm 30 phút.",
    seriousEmoji: "🎸",
    chaoticEmoji: "🤣",
    stats: { comedy: 8, punctuality: 7 },
    isPlaceholder: true,
  },
  {
    id: "member-06",
    slotNumber: 6,
    name: "Thành viên 06 (Mẫu)",
    nickname: "Guitar Đệm",
    role: "Guitar Rhythm • Hát bè",
    teamTag: "Ban Âm nhạc",
    instrumentTag: "Guitar",
    seriousQuote: "Tạo nền hợp âm dày dặn và hòa bè ăn ý cho phần điệp khúc.",
    chaoticQuote: "Hay quên capo ở nhà nên cả band phải tự đổi tông tại chỗ.",
    seriousEmoji: "🎶",
    chaoticEmoji: "😅",
    stats: { comedy: 8, punctuality: 6 },
    isPlaceholder: true,
  },
  {
    id: "member-07",
    slotNumber: 7,
    name: "Thành viên 07 (Mẫu)",
    nickname: "Trống Cajon",
    role: "Cajon • Giữ nhịp toàn band",
    teamTag: "Ban Âm nhạc",
    instrumentTag: "Cajon",
    seriousQuote: "Giữ nhịp chắc tay để cả ban nhạc bùng nổ đúng điểm rơi.",
    chaoticQuote: "Gõ 1 phát 'BÙM' là cả band tự động chuyển từ tấu hài sang diễn sâu.",
    seriousEmoji: "🥁",
    chaoticEmoji: "💥",
    stats: { comedy: 9, punctuality: 8 },
    isPlaceholder: true,
  },
  {
    id: "member-08",
    slotNumber: 8,
    name: "Thành viên 08 (Mẫu)",
    nickname: "Phím Organ",
    role: "Organ • Hòa âm & Phối khí",
    teamTag: "Ban Âm nhạc",
    instrumentTag: "Organ",
    seriousQuote: "Lấp đầy không gian âm thanh mượt mà cho các bản ballad và mashup.",
    chaoticQuote: "Chuyên gia cố tình bẻ nhạc ballad sang điệu xập xình trêu vocal.",
    seriousEmoji: "🎹",
    chaoticEmoji: "😈",
    stats: { comedy: 9, punctuality: 8 },
    isPlaceholder: true,
  },
  {
    id: "member-09",
    slotNumber: 9,
    name: "Thành viên 09 (Mẫu)",
    nickname: "Vocal Chính",
    role: "Giọng ca chính Live Session",
    teamTag: "Ban Âm nhạc",
    instrumentTag: "Vocal",
    seriousQuote: "Truyền tải cảm xúc chân thật qua từng câu hát mộc của Rắn Band.",
    chaoticQuote: "Đang hát cực deep nhưng nhìn mặt 11 đứa bên dưới là không nhịn được cười.",
    seriousEmoji: "🎤",
    chaoticEmoji: "🤭",
    stats: { comedy: 8, punctuality: 8 },
    isPlaceholder: true,
  },
  {
    id: "member-10",
    slotNumber: 10,
    name: "Thành viên 10 (Mẫu)",
    nickname: "Vocal & Host Review",
    role: "Vocal • Dẫn chuyện Review Đồng Nai",
    teamTag: "Ban Âm nhạc",
    instrumentTag: "Vocal",
    seriousQuote: "Kết nối âm nhạc với khán giả và dẫn dắt series Review địa điểm Đồng Nai.",
    chaoticQuote: "Đi review quán nào cũng khen ngon trước rồi mới nhớ chưa bật DJI Mic Mini 3.",
    seriousEmoji: "🎙️",
    chaoticEmoji: "🧋",
    stats: { comedy: 10, punctuality: 7 },
    isPlaceholder: true,
  },
  {
    id: "member-11",
    slotNumber: 11,
    name: "Thành viên 11 (Mẫu)",
    nickname: "Thổ địa Đồng Nai",
    role: "Khảo sát địa điểm & Lịch đi chơi",
    teamTag: "Ban Hậu cần & Sự kiện",
    instrumentTag: "Đa năng",
    seriousQuote: "Tìm kiếm những quán xá, không gian thú vị tại Đồng Nai phù hợp cho nhóm đông.",
    chaoticQuote: "Thuộc bản đồ ăn vặt Đồng Nai còn rành hơn thuộc lời bài hát đang tập.",
    seriousEmoji: "🗺️",
    chaoticEmoji: "🍜",
    stats: { comedy: 9, punctuality: 8 },
    isPlaceholder: true,
  },
  {
    id: "member-12",
    slotNumber: 12,
    name: "Thành viên 12 (Mẫu)",
    nickname: "Hậu cần & Thiện nguyện",
    role: "Nhạc cụ, Thiết bị & Tầm nhìn Thiện nguyện",
    teamTag: "Ban Hậu cần & Sự kiện",
    instrumentTag: "Đa năng",
    seriousQuote: "Chăm lo dây đàn, pin sạc trước buổi quay và ươm mầm kế hoạch thiện nguyện dài hạn.",
    chaoticQuote: "Tạp hóa di động của Rắn Band — từ dây jack, capo tới khăn giấy đều có sẵn.",
    seriousEmoji: "🎒",
    chaoticEmoji: "🐍",
    stats: { comedy: 8, punctuality: 10 },
    isPlaceholder: true,
  },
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
