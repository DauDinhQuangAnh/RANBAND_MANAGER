# Thư mục Tài nguyên Thương hiệu (`assets/`)

Thư mục này lưu các tài nguyên **nhẹ** của Rắn Band (logo, font chữ, đồ họa vector, jingle ngắn) để đồng bộ qua Git giữa máy công ty và laptop ROG Strix G16, đồng thời để **Remotion** tự động nhúng vào animation.

> **Cảnh báo:** Không bỏ file video raw (`.mp4`, `.mov`) hay file âm thanh nặng vào đây — hãy bỏ video thô vào `video-studio/raw/`.

## Cấu trúc

- `assets/brand/` — Nơi đặt **Logo chính (PNG nền trong suốt, SVG)**, logo trắng, avatar, cover và font chữ thương hiệu khi Lead Quang Anh cung cấp.
- `assets/audio/` — Nơi đặt jingle intro/outro ngắn hoặc hiệu ứng âm thanh đặc trưng của Rắn Band (dung lượng nhỏ).

Sau khi thêm file logo hoặc tài nguyên vào đây, cập nhật tương ứng trong [`context/brand-assets.md`](../context/brand-assets.md) để AI Agent nắm rõ tên file và mã màu sử dụng.
