# AGENTS.md — Hướng dẫn ngữ cảnh cho AI Agent (`RANBAND_MANAGER`)

> **BẮT BUỘC ĐỌC TRƯỚC KHI HÀNH ĐỘNG:** Mọi AI Agent khi mở repository này phải đọc mục ngữ cảnh tại `context/` (bắt đầu từ `context/README.md`) để nắm đầy đủ thông tin về **Rắn Band (ver4)** trước khi lên ý tưởng, viết kịch bản, tạo animation hoặc chỉnh sửa kế hoạch.

## 1. Bản tóm tắt nhanh (Quick Context)

- **Dự án:** Quản lý, định hướng truyền thông, sáng tạo nội dung và hậu kỳ video bằng AI cho **Rắn Band (ver4)**.
- **Lead (Người vận hành chính):** Quang Anh.
- **Quy mô:** 13 thành viên (tuyển qua 4 đợt, rất thân thiết và gắn kết; chia 3 Ban Truyền thông, Âm nhạc, Hậu cần). Danh sách chi tiết và phân chia các ban được lưu tại `context/roster-and-teams.md`.
- **Địa bàn:** Đồng Nai.
- **Bản sắc / Vibe:** Vui vẻ, hài hước, chân thật kiểu ban nhạc nghiệp dư nhưng làm truyền thông bài bản.
- **Giai đoạn hiện tại:** **Kế hoạch sơ bộ ban đầu** (band mới kiện toàn ver4), tập trung **truyền thông để xây nhận diện** (chưa đi show kiếm tiền).
- **4 trụ cột nội dung & hoạt động:**
  1. **Âm nhạc:** Quay Live Session.
  2. **Review:** Review các địa điểm đi chơi, quán xá, trải nghiệm tại Đồng Nai.
  3. **Content Trend / Vlog:** Bắt trend hài hước, hậu trường nhóm để kéo tương tác.
  4. **Thiện nguyện (Tầm nhìn dài hạn):** Tự nấu đồ ăn/nước uống và phát tại cổng bệnh viện.
- **Bộ thiết bị & hậu kỳ:**
  - **Nhạc cụ:** Guitar, Cajon, Organ (+ vocal).
  - **Quay/Thu:** DJI Pocket 4, DJI Mic Mini 3.
  - **Máy dựng:** ASUS ROG Strix G16 (i5-13450HX, RTX 4050).
  - **Pipeline dựng video:** DaVinci Resolve (Free) + Remotion (Animation bằng code) + FFmpeg + Whisper (GPU).

## 2. Thứ tự đọc ngữ cảnh bắt buộc

1. `context/README.md` — Bản đồ cấu trúc toàn bộ repository và cách sử dụng.
2. `context/band-profile.md` — Hồ sơ chi tiết, lịch sử ver4, định hướng và nguyên tắc kênh.
3. `context/roster-and-teams.md` — Danh sách 13 thành viên và cơ cấu 3 Ban (cập nhật chi tiết hồ sơ khi Lead cung cấp).
4. `context/brand-assets.md` — Logo, màu sắc, font chữ, nhận diện thương hiệu (cập nhật khi Lead cung cấp).
5. `context/roadmap-and-charity.md` — Lộ trình phát triển & tầm nhìn mảng thiện nguyện.
6. `context/tech-and-workflow.md` — Cấu hình 2 máy (máy công ty + laptop ROG Strix G16), thiết bị quay và quy trình edit video với AI.
7. `context/web-and-portal-vision.md` & `context/web-design-plan.md` — Ý tưởng & Bản thiết kế Website công khai (`/`) + Cổng quản lý nội bộ theo Ban (`/portal`), mã nguồn tại `web/`.
8. `channels/page-management.md` — Quy trình quản lý Fanpage Facebook & TikTok, tương tác và lưu ý bản quyền âm nhạc.

## 3. Nguyên tắc làm việc của AI Agent

- **Không bịa đặt thông tin chưa được cung cấp:** Với các mục đang đánh dấu `[Chờ cập nhật]` (tên thành viên, tên ban, link Fanpage, logo, mã màu...), tuyệt đối không tự ý bịa. Hãy hỏi Lead hoặc dùng placeholder rõ ràng.
- **Giữ đúng "chất" Rắn Band:** Mọi kịch bản, caption, animation phải tôn trọng vibe **vui vẻ, hài hước, gần gũi, đời thường ở Đồng Nai**, tránh văn phong sáo rỗng hoặc quá "công nghiệp".
- **Tách bạch kênh TikTok:** Không bao giờ đề xuất gộp hay đăng nội dung Rắn Band lên kênh TikTok cá nhân (~6k follow dịch Mark Rober / HTX Studio) của Quang Anh.
- **Thiết kế sát đồ nghề thực tế:** Mọi shot list và ý tưởng quay phải thực thi được với **DJI Pocket 4**, **DJI Mic Mini 3** và lực lượng **13 thành viên**.
- **Luôn cập nhật lại ngữ cảnh:** Khi Lead cung cấp thêm thông tin mới (thành viên, logo, link kênh, quyết định mới...), chủ động cập nhật file tương ứng trong `context/` để bộ nhớ repo luôn mới nhất.
- **Không commit file media nặng hoặc thông tin nhạy cảm lên Git:** Footage raw (`.mp4`, `.mov`, `.mxf`), file render nặng và cache DaVinci phải nằm ngoài Git (đã cấu hình trong `.gitignore`). Vì repository đang ở chế độ **Public**, tuyệt đối không hardcode hay commit mật khẩu tài khoản Page/Portal, API key hay token vào mã nguồn.

## 4. Khi sửa website và Portal

- Đọc `web/README.md`. Hồ sơ gốc do Lead quản lý nằm ở `web/src/config/members.ts`. Nội dung thành viên tự đăng dùng migration 006.
- Từ `web/` chạy `npm test`, `npm run typecheck`, `npm run lint` và `npm run build`. Khi sửa SQL, dùng `./tests/postgres.ps1` với Docker trên cơ sở dữ liệu tạm để kiểm tra 001–006. Chỉ `supabase/verify_portal.sql` là truy vấn kiểm tra chỉ đọc trong quy trình này.
