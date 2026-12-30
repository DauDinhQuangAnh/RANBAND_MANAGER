# Nhận diện Thương hiệu & Tài nguyên Đồ họa — Rắn Band (ver4)

> **Trạng thái:** **Đã có Logo chính thức Rắn Band** (biểu tượng ngọn lửa cam cháy ôm lấy cần đàn guitar 6 khóa + hình rắn cuộn tròn + chữ *Rắn Band*), đã tách nền, xuất đủ biến thể vào `assets/brand/` và gắn đồng bộ lên Website công khai, Cổng nội bộ (`/portal`), Favicon & PWA Icons (`web/`). Font chữ video, ảnh bìa Fanpage và slogan vẫn đang `[Chờ cập nhật]` cùng Designer Phạm Yến Trinh & Lead Quang Anh.  
> **Thư mục lưu file gốc:** `assets/brand/` (và bản WebP tối ưu cho web tại `web/public/images/brand/`)  
> **Mục đích:** Đồng bộ **logo, mã màu, font chữ và phong cách hình ảnh** vào cả Website/Portal lẫn toàn bộ template Animation trong **Remotion** (intro, outro, phụ đề TikTok, thẻ điểm Review, lyrics Live Session) và thumbnail.

---

## 1. Logo & Biểu tượng

| Tài nguyên | Đường dẫn | Trạng thái | Ghi chú sử dụng |
| :--- | :--- | :---: | :--- |
| Logo chính đầy đủ — nền tối (PNG trong suốt HD) | `assets/brand/logo-main.png` | **Đã có (HD)** | Biểu tượng + chữ *Rắn Band* trắng kem tách từ bản gốc 2048px; dùng cho Intro/Outro Remotion, video & thumbnail nền tối |
| Logo chính đầy đủ — nền sáng (PNG trong suốt HD) | `assets/brand/logo-light-bg.png` | **Đã có (HD)** | Biểu tượng + chữ *Rắn Band* đen mực gốc tách từ bản 2048px; dùng cho ấn phẩm, slide & nền sáng |
| Biểu tượng tách riêng (PNG nền trong suốt HD) | `assets/brand/logo-mark.png` | **Đã có (HD)** | Chỉ giữ khối ngọn lửa + đầu cần guitar + rắn; dùng cho sticker, badge nhỏ, HUD & motion icon |
| Bộ layer Animation tách lớp (Remotion/Resolve) | `assets/brand/logo-{flame-only,guitar-glow,wordmark-white,wordmark-dark}.png` | **Đã có (HD)** | Khớp 1:1 theo pixel để dựng hiệu ứng bùng lửa → sáng cần đàn/rắn → quét nét chữ *Rắn Band* |
| Bản gốc chuẩn HD 2048×2048 (đã xóa watermark góc) | `assets/brand/logo-master-hd.png` | **Đã có (HD)** | Bản gốc độ nét cao lưu trữ làm nguồn xuất lại tài nguyên khi cần |
| Logo phiên bản trắng (PNG nền trong suốt) | `assets/brand/logo-white.png` | **Đã có** | Đặt watermark mờ trên video tối màu / Live Session |
| Avatar chuẩn (Fanpage / TikTok, 1024×1024) | `assets/brand/avatar.png` | **Đã có** | Bản độ phân giải cao trên nền kem `#FBEBCA` (đã xóa watermark góc) để đồng bộ hình đại diện các kênh |
| Bản tối ưu Website & Portal (WebP) | `web/public/images/brand/ranband-{icon,mark,logo}.webp` | **Đang dùng live** | Gắn trực tiếp ở Header & Footer Trang Công khai, Sidebar Cổng nội bộ và thẻ Đăng nhập |
| Favicon & Icon PWA (iOS / Android) | `web/src/app/{favicon.ico,icon.png}` & `web/public/{icon-192,icon-512,apple-icon}.png` | **Đang dùng live** | Biểu tượng trên nền kem `#FBEBCA` cho tab trình duyệt & nút cài App lên màn hình chính |
| Logo vector (SVG) | `assets/brand/logo-main.svg` | `[Chờ cung cấp]` | File vector gốc từ Designer (nếu có) để làm animation vẽ nét trong Remotion |
| Ảnh bìa (Cover Fanpage) | `assets/brand/cover.png` | `[Chờ cung cấp]` | Banner giới thiệu 13 thành viên ver4 |

---

## 2. Bảng màu thương hiệu (Color Palette)

*(Mã màu từ **Logo chính thức** đã được trích xuất chuẩn bên dưới và phối khớp tự nhiên với bảng màu **Poster Indie** đang chạy trên Website & Cổng nội bộ tại `web/src/styles/theme-tokens.css`).*

| Vai trò màu | Mã HEX từ Logo chính thức | Mã HEX Web/Portal (`theme-tokens.css`) | Ứng dụng trong Web, Video & Animation |
| :--- | :---: | :---: | :--- |
| **Màu chủ đạo (Primary)** | `#DF441C` *(Cam lửa)* | `#FF5722` *(Cam cháy)* | Biểu tượng ngọn lửa/rắn, CTA chính, điểm nhấn phụ đề, thanh tiến trình, viền nhấn |
| **Màu nhấn (Accent)** | `[Chờ chốt mở rộng]` | `#FACC15` *(Vàng sticker)* | Tab đang chọn, badge nổi bật, highlight từ khóa gây cười |
| **Màu nền giấy & mực chữ** | `#FBEBCA` *(Kem ấm)* / `#131312` *(Đen mực)* | `#FFFDF7` / `#18181B` | Nền badge logo, nền giấy kem Poster Indie, viền `2px` & chữ sắc nét |
| **Màu phụ theo 3 Ban** | `[Đang dùng chuẩn hóa]` | Hồng `#FB7185` (Truyền thông) • Xanh trời `#38BDF8` (Âm nhạc) • Xanh bạc hà `#34D399` (Hậu cần) | Đồng bộ thẻ Ban trên Trang Công khai, Vương miện Leader & chip Ban trong Portal |

---

## 3. Font chữ (Typography)

> **Lưu ý bắt buộc cho tiếng Việt:** Mọi font chọn cho Rắn Band phải hỗ trợ đầy đủ **dấu tiếng Việt chuẩn** (không bị lỗi dấu nhảy dòng trong Remotion/DaVinci).

- **Font đang dùng tạm trên Web/Portal:** `Bricolage Grotesque` (tiêu đề) + `Be Vietnam Pro` (nội dung tiếng Việt).
- **Font chính thức cho Video/Animation (Trend & Review):** `[Chờ cập nhật — gợi ý có thể dùng: Montserrat ExtraBold, Be Vietnam Pro Black, SVN/iCiel Việt hóa]`
- **Font phụ đề (Sub Vlog):** `[Chờ cập nhật — yêu cầu dễ đọc trên màn hình điện thoại dọc 9:16]`
- **Font Live Session (Lyrics):** `[Chờ cập nhật — nhẹ nhàng, có cảm xúc hơn font hài]`

---

## 4. Khẩu hiệu, Giọng điệu & Phong cách Animation

- **Tên hiển thị chính thức:** `Rắn Band` *(hoặc biến thể Lead chọn, ví dụ `Rắn Band ver4`)*
- **Slogan / Catchphrase:** `[Chờ cập nhật]`
- **Câu chào mở đầu video (Hook/Intro quen thuộc):** `[Chờ cập nhật — AI có thể đề xuất sau khi biết danh sách thành viên]`
- **Phong cách chuyển động (Motion Style):**
  - **Trend / Vlog / Review:** Năng động, nảy mượt (bouncy spring), pop-up chữ theo nhịp nói, highlight từ khóa hài hước, có hiệu ứng "tên + vai trò" khi từng thành viên xuất hiện để khán giả nhớ mặt cả 13 người.
  - **Live Session:** Tối giản, tinh tế, tập trung vào âm nhạc và cảm xúc (lower-third tên bài hát + nghệ sĩ cover/sáng tác, lyrics gọn đẹp không che mặt người chơi nhạc).
