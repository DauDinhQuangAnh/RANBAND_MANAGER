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
  logoPath: "/images/brand/ranband-icon.webp",
  logoFullPath: "/images/brand/ranband-logo.webp",
  logoMarkPath: "/images/brand/ranband-mark.webp",
  heroVideo: {
    title: "Intro chính thức Rắn Band Ver.04",
    subtitle: "13 thành viên • 3 Ban • Đồng Nai",
    durationLabel: "01:40",
    src: "https://blmpjgifnbecspphoccq.supabase.co/storage/v1/object/public/public-media/ranband-v4-16x9-v2.mp4",
    poster: "/images/ranband-v4-poster-v2.webp",
    width: 1920,
    height: 1080,
  },
  hero: {
    badge: "ĐỒNG NAI • MUSIC & CREATIVE",
    headlineLines: ["Kết nối bằng âm nhạc.", "Lan tỏa bằng sáng tạo."] as [string, string],
    subtext:
      "Rắn Band là tập thể những người trẻ tại Đồng Nai, cùng nhau làm nhạc, sáng tạo nội dung và mang những giá trị tích cực đến cộng đồng.",
  },
  channels: {
    facebook: {
      label: "Fanpage Facebook",
      status: "Đang hoạt động",
      url: "https://www.facebook.com/share/1GwGS7AtQo/" as string | null,
    },
    tiktok: {
      label: "TikTok Rắn Band",
      status: "Đang hoạt động",
      url: "https://www.tiktok.com/@ranbandver4" as string | null,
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
