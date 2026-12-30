# Ý tưởng Sơ bộ: Website Công khai & Cổng Quản lý Nội bộ (Web + Portal)

> **Trạng thái:** **Tài liệu ý tưởng gốc (Draft Vision — Lưu lịch sử)** — Website & Cổng nội bộ đã được thiết kế chi tiết tại [`context/web-design-plan.md`](web-design-plan.md), triển khai mã nguồn tại [`web/`](../web/README.md) và chạy live tại **https://ranband-manager.vercel.app**. Tài liệu này được giữ lại để bảo tồn bối cảnh quyết định kiến trúc ban đầu.

---

## 1. Kiến trúc Công nghệ dự kiến (Miễn phí 100% — An toàn — Dễ mở rộng)

- **Framework:** **Next.js** (React + TypeScript — chung hệ sinh thái với **Remotion** trong `video-studio/`).
- **Hosting:** **Vercel (Gói Free)** — deploy tự động từ Git, CDN siêu nhanh.
- **Database & Xác thực:** **Supabase (Gói Free)** — lưu trữ dữ liệu Project, Deadline, Tài liệu, Comment và quản lý phân quyền tài khoản cho 13 thành viên hoàn toàn miễn phí.
- **Tại sao KHÔNG làm Web tĩnh thuần (hoặc Rust static/WASM)?**
  - Website cần có tính năng **Comment** và **Chỉnh sửa dữ liệu dùng chung** giữa 13 thành viên nên bắt buộc phải có Database & API phía server.
  - Web tĩnh sau khi build chỉ còn HTML/CSS/JS trên CDN, dùng Rust không giúp trang mở nhanh hơn (thậm chí Rust WASM còn nặng bundle tải ban đầu hơn).

---

## 2. Mô hình "2 trong 1" trên cùng một Website

### Khu vực 1: Trang Công khai cho Khán giả (`/`) — Gắn Bio TikTok & Fanpage
Mục tiêu: Gây ấn tượng chuyên nghiệp, vui vẻ, giúp người xem từ TikTok/Facebook nhớ mặt 13 thành viên và khám phá các nội dung của Rắn Band.

- **Hero + "Công tắc 2 nhân cách" (ý tưởng cũ đã bỏ, trang hiện tại dùng một chế độ):** Nút gạt chuyển đổi vui giữa **Chế độ Nghệ sĩ** (nghiêm túc chơi nhạc) ↔ **Chế độ Bất ổn** (ảnh dìm/hậu trường + câu bóc phốt hài hước).
- **Thẻ bài 13 thành viên ver4:** Hiển thị biệt danh, nhạc cụ/vocal, thuộc Ban nào, câu nói cửa miệng *(cập nhật từ `context/roster-and-teams.md` khi có dữ liệu)*.
- **Góc Live Session & Kho Review Đồng Nai:** Danh sách video nổi bật + danh bạ địa điểm đã review tại Đồng Nai kèm điểm chấm kiểu Rắn Band.
- **Hộp thư tương tác:** Nút gửi yêu cầu bài hát Live Session hoặc chỉ chỗ ăn chơi ở Đồng Nai (có thể dẫn qua Google Form hoặc lưu trực tiếp vào Supabase).
- **Góc Hành trình ver1 → ver4 & Tầm nhìn Thiện nguyện:** Kể câu chuyện nhóm và để sẵn không gian cho nhật ký thiện nguyện minh bạch ở giai đoạn dài hạn.

---

### Khu vực 2: Cổng Quản lý Nội bộ 13 Thành viên (`/portal`)
Mục tiêu: Nơi để các thành viên truy cập theo **Ban**, theo dõi **Deadline**, đọc **Tài liệu** từng Project và **Comment** góp ý tập trung thay vì bị trôi tin nhắn trong nhóm chat.

#### Quy tắc Tài khoản & Bảo mật (BẮT BUỘC)
- **Không có tính năng tự đăng ký:** Chỉ có cố định **13 tài khoản** do Lead **Quang Anh** cấp sẵn và gán sẵn Ban tương ứng.
- **CẢNH BÁO BẢO MẬT QUAN TRỌNG:** Do repository `RANBAND_MANAGER` đang để chế độ **Public trên GitHub**, **TUYỆT ĐỐI KHÔNG hardcode mật khẩu dạng văn bản thô vào mã nguồn Git hoặc code Frontend**.
  - Mật khẩu phải được lưu dưới dạng **hash an toàn trong Database (Supabase)** hoặc xác thực qua **Server / Biến môi trường Vercel (Environment Variables)**.
  - Mọi kiểm tra quyền sửa/xóa phải được thực thi ở **Server / Database (Row Level Security)**, không chỉ ẩn nút trên giao diện.

#### Ma trận Phân quyền (RBAC theo Ban)

| Vai trò | Xem Project, Deadline & Tài liệu của mọi Ban | Để lại Comment góp ý trên Project | Tạo / Sửa / Cập nhật Deadline & Tài liệu | Quản lý tài khoản & Cấu hình Ban |
| :--- | :---: | :---: | :---: | :---: |
| **Lead (Quang Anh — Admin)** | Có | Có | **Toàn bộ các Ban** | **Có** |
| **Thành viên thuộc ĐÚNG Ban phụ trách Project** *(VD: Ban Truyền thông với Project Truyền thông)* | Có | Có | **Có** *(chỉ trong phạm vi Ban mình)* | Không |
| **Thành viên thuộc Ban KHÁC** | **Có** *(xem chéo để nắm tiến độ chung)* | **Có** *(được góp ý/thảo luận)* | **Không** | Không |

#### Ví dụ luồng hoạt động thực tế
- *Project:* **"Truyền thông Giới thiệu Band (ver4)"** — thuộc **Ban Truyền thông**.
- **Cả 13 thành viên** đăng nhập vào `/portal` đều nhìn thấy Project này, xem được Deadline từng đầu việc, đọc kịch bản/tài liệu đính kèm và để lại **Comment** góp ý.
- **Chỉ các thành viên trong Ban Truyền thông** (và Lead Quang Anh) mới được phép chỉnh sửa nội dung, cập nhật Deadline, thêm tài liệu hoặc đánh dấu hoàn thành.

---

## 3. Trạng thái hiện thực hóa từ bản ý tưởng ban đầu
- [x] Chốt danh sách **13 thành viên & tên các Ban chính thức** (`context/roster-and-teams.md`) và cấp đủ 13 tài khoản MSTV (`RB0001`–`RB0013`) trên Supabase.
- [x] Chốt giao diện **Poster Indie / Zine** đồng bộ cho cả `/` và `/portal` trong `web/`, deploy live trên Vercel Free.
- [ ] Chốt **Logo & bảng màu thương hiệu chính thức** (`context/brand-assets.md` + `assets/brand/`) để thay thế bảng màu tạm hiện tại.
