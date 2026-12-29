# Nhận diện Thương hiệu & Tài nguyên Đồ họa — Rắn Band (ver4)

> **Trạng thái:** **Bộ nhận diện chính thức `[Chờ chốt với Designer Phạm Yến Trinh & Lead Quang Anh]`** — trong thời gian chờ Logo chính thức, Website & Cổng nội bộ (`web/`) đang sử dụng tạm bảng màu & font **Poster Indie** cấu hình tập trung tại `web/src/styles/theme-tokens.css` (dễ thay 1 lần khi chốt bộ chính thức).  
> **Thư mục lưu file gốc:** `assets/brand/`  
> **Mục đích:** Khi có đầy đủ thông tin chính thức ở file này, AI Agent sẽ tự động đồng bộ **logo, mã màu, font chữ và phong cách hình ảnh** vào cả Website/Portal lẫn toàn bộ template Animation trong **Remotion** (intro, outro, phụ đề TikTok, thẻ điểm Review, lyrics Live Session) và thumbnail.

---

## 1. Logo & Biểu tượng

| Tài nguyên | Đường dẫn dự kiến | Trạng thái | Ghi chú sử dụng |
| :--- | :--- | :---: | :--- |
| Logo chính (nền trong suốt PNG) | `assets/brand/logo-main.png` | `[Chờ cung cấp]` | Dùng cho Intro/Outro Remotion, góc video |
| Logo vector (SVG) | `assets/brand/logo-main.svg` | `[Chờ cung cấp]` | Ưu tiên tốt nhất để AI làm animation vẽ nét / chuyển động mượt trong Remotion |
| Logo phiên bản trắng / tối giản | `assets/brand/logo-white.png` | `[Chờ cung cấp]` | Đặt watermark mờ trên video tối màu / Live Session |
| Avatar chuẩn (Fanpage / TikTok) | `assets/brand/avatar.png` | `[Chờ cung cấp]` | Đồng bộ hình đại diện các kênh |
| Ảnh bìa (Cover Fanpage) | `assets/brand/cover.png` | `[Chờ cung cấp]` | Banner giới thiệu 13 thành viên ver4 |

---

## 2. Bảng màu thương hiệu (Color Palette)

*(Bảng màu thương hiệu **chính thức** vẫn đang `[Chờ cập nhật]` khi chốt Logo. Dưới đây ghi nhận rõ bảng màu **tạm thời đang dùng trên Website & Cổng nội bộ** tại `web/src/styles/theme-tokens.css` để dễ tham chiếu và thay đồng loạt sau này).*

| Vai trò màu | Mã HEX chính thức | Mã HEX tạm trên Web/Portal | Ứng dụng trong Web, Video & Animation |
| :--- | :---: | :---: | :--- |
| **Màu chủ đạo (Primary)** | `[Chờ cập nhật]` | `#FF5722` *(Cam cháy)* | CTA chính, điểm nhấn phụ đề, thanh tiến trình, viền nhấn |
| **Màu nhấn (Accent)** | `[Chờ cập nhật]` | `#FACC15` *(Vàng sticker)* | Tab đang chọn, badge nổi bật, highlight từ khóa gây cười |
| **Màu nền giấy & mực chữ** | `[Chờ cập nhật]` | `#FFFDF7` / `#18181B` | Nền giấy kem Poster Indie, viền `2px` & chữ sắc nét |
| **Màu phụ theo 3 Ban** | `[Chờ cập nhật]` | Hồng `#FB7185` (Truyền thông) • Xanh trời `#38BDF8` (Âm nhạc) • Xanh bạc hà `#34D399` (Hậu cần) | Đồng bộ thẻ Ban trên Trang Công khai, Vương miện Leader & chip Ban trong Portal |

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
