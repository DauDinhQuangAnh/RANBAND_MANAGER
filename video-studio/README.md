# Video Studio — Xưởng Hậu kỳ & Animation cùng AI (`RANBAND_MANAGER`)

Thư mục này là trung tâm xử lý hậu kỳ video cho **Rắn Band (ver4)** theo mô hình **Hybrid AI + Edit**:
- **Tiền xử lý & Bóc phụ đề:** Python + FFmpeg (NVENC) + Whisper (GPU RTX 4050)
- **Animation lập trình bằng AI:** **Remotion** (React/TypeScript)
- **Dựng hoàn thiện, Chỉnh màu & Mix âm thanh:** **DaVinci Resolve (Bản Free)**

> **Lưu ý mô hình 2 máy:**  
> - Trên **máy công ty**: Chỉ tạo/chỉnh code template Remotion và script Python trong Git.  
> - Trên **laptop cá nhân (ASUS ROG Strix G16 — i5-13450HX, RTX 4050)**: `git pull` repo này về để chạy xử lý footage nặng, render Remotion và dựng trên DaVinci Resolve.  
> - Các thư mục `raw/`, `renders/`, `cache/`, `exports/` đều đã bị chặn trong `.gitignore` để giữ repo nhẹ tuyệt đối.

---

## 1. Luồng xử lý Video chuẩn (Pipeline)

```text
[DJI Pocket 4 + Mic Mini 3]
        │  (Chép file vào video-studio/raw/<ma-video>/)
        ▼
[1. Tiền xử lý AI — Python + FFmpeg + Whisper trên RTX 4050]
   ├── (Nếu cần) Convert 10-bit H.265 -> định dạng mượt cho DaVinci Free bằng NVENC
   ├── Auto jump-cut (cắt khoảng lặng thừa cho Vlog / Review)
   └── Bóc phụ đề tiếng Việt chuẩn timestamp (.srt + .json cho Remotion)
        │
        ▼
[2. Xưởng Animation AI — Remotion]
   ├── Intro / Outro Logo Rắn Band (tự đọc từ assets/brand/)
   ├── Phụ đề nhảy từng từ kiểu TikTok hài (từ file .json của Whisper)
   ├── Lower-third tên + vai trò 12 thành viên
   ├── Thẻ chấm điểm địa điểm Review Đồng Nai
   └── Lyrics chạy mượt cho Live Session
   (Xuất thành clip hoàn chỉnh HOẶC overlay nền trong suốt vào video-studio/renders/)
        │
        ▼
[3. Hoàn thiện — DaVinci Resolve (Bản Free)]
   ├── Import timeline .fcpxml (do AI dựng sẵn) hoặc kéo footage + overlay Remotion
   ├── Nghe nhịp cắt tinh chỉnh, thêm nhạc trend / SFX
   ├── Chỉnh màu nhanh & Mix âm thanh Live Session bằng Fairlight
   └── Xuất bản 9:16 (TikTok / FB Reels) hoặc 16:9 (Full Live Session)
```

---

## 2. Hướng dẫn cài đặt môi trường 1 lần trên Laptop ROG Strix G16

Mở **PowerShell** trên laptop ROG Strix G16 và cài đủ các công cụ sau:

### Bước 1: Cài Git, Node.js LTS, Python 3.12 và FFmpeg (qua `winget`)
```powershell
winget install --id Git.Git -e
winget install --id OpenJS.NodeJS.LTS -e
winget install --id Python.Python.3.12 -e
winget install --id Gyan.FFmpeg -e
```
*(Sau khi cài xong, đóng mở lại PowerShell rồi kiểm tra `node -v`, `python --version`, `ffmpeg -version`).*

### Bước 2: Tải & cài DaVinci Resolve (Bản Free)
- Tải trực tiếp từ trang chủ Blackmagic Design: https://www.blackmagicdesign.com/products/davinciresolve
- Chọn bản **DaVinci Resolve (Free)** cho Windows (không cần mua bản Studio trả phí).

### Bước 3: Khởi tạo môi trường AI hậu kỳ (Khi Lead sẵn sàng bắt tay làm video đầu tiên)
Khi bạn bảo AI *"khởi tạo project Remotion và script FFmpeg/Whisper"*, AI sẽ tự động dựng sẵn:
- `video-studio/remotion/` — Project Remotion chứa sẵn các template animation mang nhận diện Rắn Band (sau khi nhận logo/màu từ `assets/brand/`).
- `video-studio/scripts/` — Các script Python/FFmpeg:
  - `transcribe_vi.py`: Chạy `faster-whisper` trên GPU RTX 4050 để bóc phụ đề tiếng Việt.
  - `auto_cut.py`: Tự động cắt đoạn im lặng và xuất timeline `.fcpxml` mở thẳng trong DaVinci Resolve.
  - `convert_pocket4.py`: Chuyển đổi nhanh footage 10-bit Pocket 4 bằng NVENC (nếu cần).
