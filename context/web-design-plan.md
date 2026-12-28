# Bản Thiết kế Chi tiết: Website & Cổng Quản lý Nội bộ — Rắn Band (ver4)

> **Trạng thái:** Đã được Lead **Quang Anh** phê duyệt ngày `2026-12-28` (MVP v1).  
> **Thư mục mã nguồn:** `web/` (Next.js App Router + Tailwind CSS + Supabase Auth & PostgreSQL RLS, triển khai trên Vercel Free).

---

## 1. Tóm tắt Quy chuẩn Thiết kế đã Chốt

- **Mô hình 2 trong 1 (Dual-Tone UI):**
  - **Trang Công khai (`/`):** Phong cách **Indie / Poster vui nhộn** (nền giấy sáng kem, viền đậm rõ nét, nhãn dán năng động, font tiếng Việt cá tính). Điểm nhấn: **Công tắc 2 nhân cách (`Chế độ Nghệ sĩ` ↔ `Chế độ Bất ổn`)**, Bố cục 4 thẻ Leader & Trưởng Ban (13 thành viên ver4), Tab Live Session & Review Đồng Nai, Hộp thư đề xuất khán giả và Tầm nhìn Thiện nguyện.
  - **Cổng Nội bộ (`/portal`):** Phong cách **Workspace tối giản** (sạch sẽ kiểu Notion/Linear) để 13 thành viên tập trung vào **Deadline, Tài liệu (Markdown + link ngoài) và Comment thảo luận chéo giữa các Ban**.
- **Tách riêng Cấu hình Thương hiệu để thay nhanh khi có dữ liệu thật:**
  - `web/src/config/band-data.ts`: Nơi cập nhật Logo, 13 thành viên ver4, danh sách Live Session, địa điểm Review Đồng Nai và link Fanpage/TikTok.
  - `web/src/styles/theme-tokens.css`: Nơi đổi bộ mã màu HEX theo Logo Rắn Band.
- **Tài khoản & Bảo mật (Repo Public-Safe):**
  - Tắt Public Signup trên Supabase Auth; Lead cấp sẵn 13 tài khoản dạng `username` (map nội bộ sang `username@ranband.local`).
  - **KHÔNG** hardcode mật khẩu trong mã nguồn Git. Mật khẩu được Supabase băm bcrypt, phiên lưu bằng HttpOnly Cookie (`@supabase/ssr`).
  - **Phân quyền 2 lớp (UI + PostgreSQL RLS):**
    - Mọi thành viên đang hoạt động (`is_active = true`): xem toàn bộ Project, Tasks, Docs và gửi Comment góp ý.
    - Chỉ thành viên thuộc **đúng Ban phụ trách Project** (bảng `team_members`) hoặc **Lead (`system_role = 'lead'`)** mới được Tạo/Sửa/Xóa Project, Tasks và Docs.
    - Chỉ **Lead** truy cập `/portal/admin` để quản trị các Ban, tài khoản và đặt lại mật khẩu.

## 2. Lược đồ Database (Supabase PostgreSQL — 3NF)

Cấu trúc dữ liệu và phân quyền nằm trong [migration 001](../web/supabase/migrations/20261228045821_init_schema_and_rls.sql) và [migration 002](../web/supabase/migrations/20261228163343_portal_workflows.sql).
1. `teams` — Danh sách các Ban (`id`, `slug`, `name`, `description`, `badge_color`).
2. `profiles` — Hồ sơ 13 thành viên gắn 1-1 với `auth.users` (`id`, `username`, `display_name`, `nickname`, `instrument_role`, `system_role`, `is_active`).
3. `team_members` — Bảng N-N cho phép 1 thành viên tham gia 1 hoặc nhiều Ban (`team_id`, `user_id`, `team_role`).
4. `projects` — Dự án theo Ban (`id`, `team_id`, `title`, `summary`, `status`, `deadline`, `created_by`, `version`, `updated_at`).
5. `project_tasks` — Checklist đầu việc & deadline nhỏ bên trong Project.
6. `project_docs` — Tài liệu dạng ghi chú Markdown hoặc đường link ngoài (Drive, Canva, kịch bản repo).
7. `project_comments` — Luồng bình luận góp ý mở cho cả 13 thành viên.
8. `public_suggestions` — Hộp thư khán giả từ `/` gửi yêu cầu bài hát / đề xuất địa điểm review ở Đồng Nai.
9. `doc_revisions` — Lưu phiên bản trước mỗi lần chỉnh sửa tài liệu.
10. `portal_activity` — Ghi nhật ký hoạt động và người nhận thông báo.

## 3. Lộ trình 4 Mốc Triển khai
- **Mốc 1:** Khởi tạo `web/` (Next.js + Tailwind) & hoàn thiện Trang Công khai (`/`).
- **Mốc 2:** SQL Migration + RLS Policies + tầng kết nối Supabase Auth/SSR.
- **Mốc 3:** Hoàn thiện Cổng Quản lý Nội bộ (`/portal`: Login, Dashboard Deadline, Trang từng Ban, Chi tiết Project, Admin của Lead).
- **Mốc 4:** Ghép dữ liệu thật (Logo + 13 thành viên + Các Ban) & Deploy lên Vercel Free.

## 4. Hiện trạng triển khai Portal trong mã nguồn

Ngày 29/12/2026, [Portal trên Vercel](https://ranband-manager.vercel.app/portal/login) đã chạy với migration 002 trên Supabase. Đã kiểm tra luồng thành viên và quản trị bằng tài khoản tạm trên production.

- **Phối hợp giữa các Ban.** Mỗi dự án thuộc một Ban. Dùng cùng mã đợt (ví dụ `LS-01`) để tổng hợp tiến độ các dự án của nhiều Ban. Thành viên đang hoạt động xem và góp ý chéo. Lead và thành viên Ban phụ trách sửa nội dung. Chức danh Trưởng Ban không cấp quyền Lead.
- **Công việc và lịch.** Tổng quan hiển thị cả hạn dự án và hạn đầu việc. Có mục Việc của tôi và lịch họp, tập nhạc, quay, đăng bài theo giờ Việt Nam. Người nhận phải có quyền cập nhật dự án. Việc chưa giao hoặc người nhận mất quyền được đánh dấu để phân công lại. Cần hoàn thành các việc còn mở trước khi đóng dự án.
- **Tài liệu và thảo luận.** Hỗ trợ Markdown, bảng, liên kết, phiên bản cũ khi chỉnh sửa, trả lời và nhắc tên bằng @username. Thông báo nằm trong Portal, cập nhật khi tải lại.
- **Quản trị.** Lead sửa hồ sơ, gán nhiều Ban, bổ nhiệm Trưởng Ban, đặt lại mật khẩu, khóa tài khoản và duyệt thư. Hướng dẫn nâng cấp và kiểm thử tại [web/README.md](../web/README.md). Database có sẵn cần migration 002 trước khi chạy bản web này.

## 5. Ưu tiên sử dụng trên điện thoại

Lead yêu cầu Portal đơn giản, dễ thao tác trên điện thoại. Đặt công việc và hạn lên trước, thu gọn bộ lọc, hạn chế nút trên mỗi dòng. Giữ các mục chính trong tầm ngón tay, tách thao tác xóa khỏi nút hoàn thành và cho phép hoàn tác nhanh. Kiểm tra cả màn hình hẹp 320 px, biểu mẫu nhập liệu và điều hướng bằng cảm ứng trước khi phát hành.
