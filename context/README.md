# Mục Ngữ Cảnh — Bản đồ Cấu trúc & Bộ nhớ Rắn Band (ver4)

Thư mục `context/` là **nguồn sự thật duy nhất (Single Source of Truth)** về Rắn Band. Mọi quyết định về sáng tạo nội dung, phân vai, thiết kế animation hay vận hành đều phải dựa trên ngữ cảnh trong thư mục này.

---

## 1. Cấu trúc toàn bộ Repository `RANBAND_MANAGER`

```text
RANBAND_MANAGER/
├── AGENTS.md                        # Quy tắc & hướng dẫn nạp ngữ cảnh tự động cho AI Agent
├── README.md                        # Giới thiệu tổng quan repository
├── CHANGELOG.md                     # Lịch sử các mốc cập nhật & triển khai hệ thống
├── .gitignore                       # Chặn commit footage raw, file render nặng, node_modules, .venv
│
├── context/                         # [MỤC NGỮ CẢNH] Toàn bộ bối cảnh về Rắn Band ver4
│   ├── README.md                    # File này: bản đồ cấu trúc file + trạng thái dữ liệu
│   ├── band-profile.md              # Bản sắc, lịch sử ver4, vibe hài hước, địa bàn Đồng Nai, kênh truyền thông
│   ├── roster-and-teams.md          # Danh sách 13 thành viên & cơ cấu 3 Ban
│   ├── brand-assets.md              # Logo chính thức (`assets/brand/`), bảng màu, font chữ, slogan
│   ├── roadmap-and-charity.md       # Lộ trình phát triển & tầm nhìn Thiện nguyện (phát đồ ăn cổng bệnh viện)
│   ├── tech-and-workflow.md         # Thiết bị quay, nhạc cụ, mô hình 2 máy (Cty + ROG G16) & quy trình Edit AI
│   ├── web-and-portal-vision.md     # Ý tưởng sơ bộ Website công khai (/) & Cổng quản lý theo Ban (/portal)
│   └── web-design-plan.md           # Bản thiết kế chi tiết Web & Portal đã được Lead duyệt (MVP v1)
│
├── web/                             # [WEBSITE & PORTAL] Next.js 16 + Tailwind + Supabase (Deploy Vercel Free)
│   ├── README.md                    # Hướng dẫn chạy cục bộ, nâng cấp migration 001–006 và deploy Vercel
│   ├── supabase/migrations/         # SQL schema 3NF, RLS theo Ban, workflow, MSTV, đổi mật khẩu, Kanban, thông báo & hồ sơ (001–006)
│   └── src/                         # Trang công khai (/) + Cổng nội bộ (/portal) + cấu hình band-data.ts và members.ts
│
├── channels/                        # [QUẢN LÝ PAGE & KÊNH] Vận hành Fanpage FB & TikTok
│   ├── page-management.md           # Setup Page, phân quyền, SOP đăng bài/tương tác, văn phong, bản quyền nhạc
│   └── analytics-log.md             # Nhật ký theo dõi tăng trưởng & hiệu quả video hàng tuần
│
├── content/                         # [SÁNG TẠO NỘI DUNG] Chiến lược, ý tưởng, lịch & kịch bản
│   ├── strategy.md                  # Chiến lược 4 trụ cột: Live Session, Review Đồng Nai, Trend, Thiện nguyện
│   ├── ideas-backlog.md             # Kho ý tưởng phân loại theo 4 trụ cột (có sẵn ý tưởng khởi động)
│   ├── calendar.md                  # Lịch quay & lịch đăng bài theo tuần/tháng
│   └── scripts/                     # Kịch bản chi tiết + shot list DJI Pocket 4 cho từng video
│       └── TEMPLATE-script.md       # Mẫu kịch bản chuẩn tích hợp gợi ý Animation (Remotion)
│
├── video-studio/                    # [XƯỞNG HẬU KỲ AI] Remotion + FFmpeg + Whisper + DaVinci Resolve
│   ├── README.md                    # Kiến trúc pipeline dựng video, hướng dẫn cài đặt & lệnh mẫu
│   ├── raw/                         # (Ignored bởi Git) Nơi chứa footage thô từ DJI Pocket 4
│   └── renders/                     # (Ignored bởi Git) Nơi xuất overlay animation / video thành phẩm
│
├── operations/                      # [VẬN HÀNH NHÓM] Thiết bị, nhạc cụ & họp nhóm
│   ├── gear-and-instruments.md      # Danh mục nhạc cụ, thiết bị quay/thu & checklist đi quay
│   └── meetings/                    # Biên bản buổi họp / buổi tập
│       └── TEMPLATE-meeting.md      # Mẫu biên bản họp ngắn gọn
│
└── assets/                          # [TÀI NGUYÊN NHẸ] Logo, font, đồ họa thương hiệu
    ├── README.md                    # Hướng dẫn đặt logo & tài nguyên để Remotion/AI tự sử dụng
    ├── brand/                       # Đặt logo (PNG/SVG), bộ màu, font chữ Rắn Band tại đây
    └── audio/                       # Nhạc nền ngắn, jingle intro/outro nhẹ (nếu cần lưu)
```

---

## 2. Trạng thái hoàn thiện Ngữ cảnh (Context Completeness)

| Mục ngữ cảnh | File | Trạng thái | Ghi chú |
| :--- | :--- | :---: | :--- |
| Bản sắc, lịch sử ver4, địa bàn, định hướng | `context/band-profile.md` | **Đã có đầy đủ nền tảng** | Đã gắn đủ link Fanpage Facebook & kênh TikTok `@ranbandver4` |
| Danh sách 13 thành viên & 3 Ban | `context/roster-and-teams.md` | **Đã chốt 13 thành viên, 3 Ban & 13 MSTV (`RB0001`–`RB0013`)** | Đã hoàn thiện đủ **13/13 ảnh tách nền** (100% Leader & 3 Ban) • chờ tiểu sử chi tiết |
| Bộ nhận diện (Logo, màu, font, slogan) | `context/brand-assets.md` | **Đã có Logo chính thức** | Đã lưu bộ PNG độ phân giải cao (`assets/brand/`), gắn lên Web/Portal, Favicon & PWA (`#DF441C` / `#FBEBCA`); còn chờ SVG gốc, cover Fanpage, font video & slogan |
| Lộ trình phát triển & Tầm nhìn Thiện nguyện | `context/roadmap-and-charity.md` | **Đã ghi chi tiết** | Sẽ tinh chỉnh thêm khi nhóm vào guồng |
| Thiết bị, máy tính & Quy trình Edit AI | `context/tech-and-workflow.md` | **Đã ghi chi tiết** | Đã ghi rõ mô hình 2 máy (máy công ty + laptop ROG Strix G16) & pipeline Edit AI |
| Website & Cổng nội bộ (`/portal`) | `context/web-design-plan.md` | **Supabase 001–006** | Live tại `https://ranband-manager.vercel.app`, đồng bộ giao diện Poster Indie, Video Intro Ver.04, MSTV `RB0001`–`RB0013` & Bảng Kanban 4 cột |
| Hồ sơ công khai | [Hướng dẫn thành viên](../web/README.md#hồ-sơ-công-khai-của-tôi) | 13 tài khoản, 19 thẻ | Thành viên tự xem trước và công khai phần cá nhân dùng chung giữa các Ban. Lead quản lý tên chính thức, chức danh và ảnh tách nền. |
| Quản lý Fanpage & Kênh TikTok | `channels/page-management.md` | **Đã dựng SOP & gắn đủ 2 kênh** | Trưởng Ban Truyền thông: **Đậu Thị Thanh Mai**; đã gắn link Fanpage Facebook & TikTok `@ranbandver4` |

---

## 3. Cách sử dụng mục ngữ cảnh với AI

- Khi bắt đầu một nhiệm vụ mới (viết kịch bản, nghĩ trend, lập trình animation Remotion, lập kế hoạch buổi quay), AI sẽ đọc bộ file trong `context/` trước để đảm bảo:
  - Chia vai đúng thành viên và đúng thế mạnh (khi đã cập nhật `roster-and-teams.md`).
  - Dùng đúng màu sắc, logo, phong cách chữ (khi đã cập nhật `brand-assets.md`).
  - Viết đúng chất **vui vẻ, hài hước** và gắn với bối cảnh **Đồng Nai**.
  - Tối ưu góc quay/thu âm cho **DJI Pocket 4** & **DJI Mic Mini 3**.
