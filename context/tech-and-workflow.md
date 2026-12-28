# Hạ tầng Kỹ thuật, Thiết bị & Quy trình Edit Video cùng AI

> **Cập nhật gần nhất:** 2026-12-28

---

## 1. Thiết bị Quay, Thu & Nhạc cụ

### Nhạc cụ (Đã đủ bộ cơ bản)
- **Guitar**
- **Cajon**
- **Organ**
- *(Chi tiết số lượng/model/phụ kiện sẽ bổ sung thêm tại `operations/gear-and-instruments.md`)*

### Thiết bị Quay & Thu âm
- **Camera chính:** **DJI Pocket 4**
  - *Thế mạnh:* Siêu gọn nhẹ, chống rung gimbal 3 trục mượt -> lý tưởng cho **Vlog đi chơi, Review địa điểm Đồng Nai, bắt trend di chuyển nhanh** và quay góc rộng **Live Session**.
- **Micro thu âm:** **DJI Mic Mini 3**
  - *Thế mạnh:* Thu giọng nói sạch, gọn, không dây, bắt thoại tốt ngoài trời cho **Review & Content hài**.
  - *Lưu ý kỹ thuật cho Live Session:* Micro cài áo tối ưu cho thoại hơn là cân bằng cùng lúc nhiều nhạc cụ. Khi quay Live Session cần test vị trí đặt mic hợp lý (hoặc kết hợp thu nguồn riêng nếu sau này có thêm soundcard/recorder) để tiếng nhạc cụ không lấn vocal.

---

## 2. Mô hình làm việc 2 Máy tính (Đồng bộ qua Git)

Repo `RANBAND_MANAGER` được thiết kế để Lead Quang Anh làm việc linh hoạt giữa **2 máy tính**:

| Máy | Vai trò trong quy trình | Công việc chính |
| :--- | :--- | :--- |
| **Máy công ty (Work PC)** | **Trung tâm lập kế hoạch & chuẩn bị** | Cập nhật ngữ cảnh (`context/`), brainstorm ý tưởng, viết kịch bản (`content/`), viết trước code template Remotion / script Python rồi `git push`. **Không lưu footage raw nặng.** |
| **Laptop cá nhân: ASUS ROG Strix G16** *(CPU i5-13450HX, GPU NVIDIA RTX 4050)* | **Xưởng sản xuất & Hậu kỳ chính** | `git pull` source mới nhất về máy -> chép footage từ DJI Pocket 4 vào `video-studio/raw/` (được `.gitignore` chặn, không đẩy lên Git) -> chạy **FFmpeg NVENC + Whisper GPU + Remotion render + DaVinci Resolve Free**. |

> **Lợi thế của ROG Strix G16 (i5-13450HX + RTX 4050):** Dư sức dựng footage 4K từ DJI Pocket 4, dùng **NVENC** xuất/chuyển đổi video cực nhanh, render **Remotion** mượt và chạy **Whisper cục bộ miễn phí** bóc phụ đề tiếng Việt với tốc độ cao.

---

## 3. Bộ công cụ Edit Video đã chốt (Hybrid AI + Edit)

Rắn Band chọn **mô hình lai** để vừa tận dụng tối đa khả năng can thiệp & lập trình animation của AI Agent, vừa không tốn phí thuê bao như CapCut Pro:

1. **Tiền xử lý tự động (`Python + FFmpeg + Whisper GPU` — chạy trên ROG Strix G16):**
   - Tự động cắt bỏ khoảng lặng thừa cho Vlog / Review (auto jump-cut).
   - Bóc phụ đề tiếng Việt tự động thành file `.srt` / `.json` bằng **Whisper trên RTX 4050** (miễn phí 100%).
   - Chuyển đổi định dạng footage DJI Pocket 4 (nếu quay 10-bit H.265 để DaVinci bản Free đọc mượt không lỗi màu) bằng NVENC.
   - Cắt nhanh khung dọc `9:16` (TikTok / Reels) từ video ngang `16:9` (Live Session).
2. **Xưởng Animation lập trình bằng AI (`Remotion` — React/TypeScript):**
   - Code template lưu trực tiếp trong Git repo (có thể viết & chỉnh trên cả máy công ty lẫn laptop cá nhân).
   - AI Agent lập trình mọi animation thương hiệu:
     - Intro / Outro logo Rắn Band.
     - Phụ đề nhảy theo từng chữ kiểu TikTok năng động (từ timestamp của Whisper).
     - Lower-third giới thiệu tên + biệt danh + vai trò từng người trong 12 thành viên.
     - Thẻ đánh giá / chấm điểm địa điểm cho series **Review Đồng Nai**.
     - Lời bài hát (lyrics) chạy mượt cho **Live Session**.
   - Xuất thành video hoàn chỉnh **hoặc** lớp overlay nền trong suốt thả vào DaVinci Resolve.
3. **Phần mềm dựng hoàn thiện (`DaVinci Resolve — Bản Free` — cài trên ROG Strix G16):**
   - Miễn phí hoàn toàn, không dính watermark.
   - Nhận timeline dựng sẵn từ AI (định dạng chuẩn `.fcpxml` / `.edl` hoặc kéo footage + overlay Remotion vào).
   - Chỉnh màu đẹp và dùng trang **Fairlight** để xử lý/mix âm thanh sạch cho **Live Session**.

---

## 4. Checklist chuẩn bị môi trường trên Laptop ROG Strix G16

*(Khi Lead pull repo này về ROG Strix G16, kiểm tra và cài đủ 4 thành phần dưới đây — chi tiết lệnh cài đặt xem trong `video-studio/README.md`):*

- [ ] **Git** (để đồng bộ `RANBAND_MANAGER`)
- [ ] **Node.js 20+ (LTS)** (chạy Remotion Studio & render animation)
- [ ] **Python 3.11 hoặc 3.12 + FFmpeg** (chạy script cắt thô, NVENC, Whisper CUDA trên RTX 4050)
- [ ] **DaVinci Resolve (Bản Free)** (dựng timeline, chỉnh màu, mix audio Fairlight)
