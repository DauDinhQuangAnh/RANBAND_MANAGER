# Bản Thiết kế Chi tiết: Website & Cổng Quản lý Nội bộ — Rắn Band (ver4)

> **Trạng thái:** Đã triển khai live trên Production ([ranband-manager.vercel.app](https://ranband-manager.vercel.app)) — cập nhật đồng bộ ngày `2026-12-29` (đủ Migration 001–004, MSTV `RB0001`–`RB0013` và giao diện Poster Indie thống nhất).
> **Thư mục mã nguồn:** `web/` (Next.js 16 App Router + TypeScript + Tailwind CSS v4 + Supabase Auth & PostgreSQL RLS, triển khai trên Vercel Free).

---

## 1. Quy chuẩn Thiết kế & Bảo mật hiện hành

- Portal dùng hộp thoại xác nhận đồng bộ với giao diện Poster Indie khi xóa dữ liệu, tạm khóa tài khoản hoặc bỏ thay đổi chưa lưu. Mặc định chọn **Hủy** hoặc **Sửa tiếp**. Nhấn Escape hoặc bấm vùng tối để quay lại mà vẫn giữ nội dung đang sửa.

- **Giao diện thống nhất Poster Indie / Zine cho cả `/` và `/portal`:**
  - **Thông điệp đầu trang** — Nhãn “ĐỒNG NAI • MUSIC & CREATIVE” đi cùng hai dòng tiêu đề “Kết nối bằng âm nhạc.” và “Lan tỏa bằng sáng tạo.”
  - **Trang Công khai (`/`):** Nền giấy kem chấm bi (`#fffdf7`), cam cháy (`#ff5722`), vàng sticker (`#facc15`), mực đen (`#18181b`), viền `2px` & bóng cứng Neo-Brutalist. Gồm ảnh bìa Intro Ver.04 ở đầu trang (chỉ tải và phát video khi mở popup, dừng khi đóng), đội hình 4 thẻ Kim Cương (Leader + 3 Trưởng Ban, sân khấu hoạt ảnh riêng từng Ban), popup Ban & hồ sơ chi tiết cho cả 13 thành viên, tab Live Session / Review Đồng Nai, hộp thư đề xuất và khu vực Thiện nguyện.
  - **Cổng Nội bộ (`/portal`):** Đồng bộ cùng bảng màu Poster Indie (giấy kem chấm bi, logo cam `Rắn Band`, nút CTA cam cháy, tab chọn vàng sticker, viền `2px`, bóng cứng gọn `3px` và màu 3 Ban Hồng `#fb7185` – Xanh trời `#38bdf8` – Xanh bạc hà `#34d399`), nhưng giữ bên trong danh sách việc và tài liệu Markdown nền trắng sạch, đường phân cách dịu mắt để làm việc lâu và dùng trên điện thoại thật thoải mái.
- **Tách riêng Cấu hình Thương hiệu để thay nhanh khi có dữ liệu chính thức:**
  - `web/src/config/band-data.ts`: Logo, hồ sơ 13 thành viên ver4, danh sách Live Session, địa điểm Review Đồng Nai và link Fanpage/TikTok.
  - `web/src/styles/theme-tokens.css`: Bộ biến màu `--brand-*` & `--portal-*` dùng chung toàn hệ thống.
- **Tài khoản MSTV & Bảo mật (Repo Public-Safe):**
  - Tắt Public Signup trên Supabase Auth; cấp cố định 13 tài khoản theo **Mã số thành viên (`RB0001`–`RB0013`)** (`RB0001` gộp chung với tài khoản Lead `quanganh`, 12 thành viên còn lại xếp A→Z theo Tên).
  - **KHÔNG** hardcode mật khẩu trong mã nguồn Git. Mật khẩu tối thiểu **8 ký tự**, băm bcrypt trên Supabase Auth, phiên lưu HttpOnly Cookie (`@supabase/ssr`).
  - **Cơ chế đổi mật khẩu bắt buộc lần đầu (`/portal/change-password`):** Thành viên đăng nhập lần đầu bằng mật khẩu tạm (hoặc sau khi Lead đặt lại mật khẩu) bắt buộc phải tự đặt mật khẩu riêng; hệ thống chặn truy cập/chỉnh sửa ở cả 3 lớp (**Layout redirect + Server Action + PostgreSQL RLS**) cho tới khi hoàn tất. Thành viên cũng có nút tự đổi mật khẩu ngay góc tài khoản.
  - **Phân quyền 2 lớp (UI + PostgreSQL RLS):**
    - Mọi thành viên đang hoạt động (`is_active = true`): xem toàn bộ Project, Tasks, Docs và gửi Comment góp ý.
    - Chỉ thành viên thuộc **đúng Ban phụ trách Project** (`team_members`) hoặc **Lead (`system_role = 'lead'`)** (và đã hoàn tất đổi mật khẩu lần đầu) mới được Tạo/Sửa/Xóa Project, Tasks và Docs.
    - Chỉ **Lead** truy cập `/portal/admin` để quản trị Ban, cấp tài khoản MSTV mới, phân Ban, đặt lại mật khẩu và duyệt thư khán giả.

## 2. Lược đồ Database (Supabase PostgreSQL — 3NF)

Cấu trúc dữ liệu và phân quyền nằm trong 4 migration chạy theo thứ tự:
- [Migration 001](../web/supabase/migrations/20261228045821_init_schema_and_rls.sql) — Lược đồ lõi & RLS.
- [Migration 002](../web/supabase/migrations/20261228163343_portal_workflows.sql) — Workflow lịch, lịch sử tài liệu, thông báo & RPC phân Ban.
- [Migration 003](../web/supabase/migrations/20261229100000_member_codes_and_passwords.sql) — MSTV (`RB0001`–`RB9999`), `must_change_password`, chặn RLS khi chưa đổi mật khẩu, nhắc tên `@RB000x` & RPC 9 tham số.
- [Migration 004](../web/supabase/migrations/20261229150000_task_kanban_columns.sql) — Cột tiến độ, mô tả, thứ tự thẻ và RPC di chuyển trong một giao dịch (`move_project_task`).

10 bảng chính trong schema `public`:
1. `teams` — Danh sách các Ban (`id`, `slug`, `name`, `description`, `badge_color`).
2. `profiles` — Hồ sơ 13 thành viên gắn 1-1 với `auth.users` (`id`, `username`, `member_code`, `display_name`, `nickname`, `instrument_role`, `system_role`, `is_active`, `must_change_password`).
3. `team_members` — Bảng N-N cho phép 1 thành viên tham gia 1 hoặc nhiều Ban (`team_id`, `user_id`, `team_role`).
4. `projects` — Dự án theo Ban (`id`, `team_id`, `title`, `summary`, `status`, `deadline`, `created_by`, `version`, `work_code`, `updated_at`).
5. `project_tasks` — Thẻ Kanban (`status`, `description`, `sort_order`, `is_done`) và lịch hoạt động (`kind`: việc, họp, tập nhạc, quay, đăng bài).
6. `project_docs` — Tài liệu dạng Markdown hoặc đường link ngoài (Drive, Canva, kịch bản repo).
7. `project_comments` — Luồng bình luận góp ý mở cho cả 13 thành viên (hỗ trợ trả lời `reply_to`).
8. `public_suggestions` — Hộp thư khán giả từ `/` gửi yêu cầu bài hát / đề xuất địa điểm review ở Đồng Nai.
9. `doc_revisions` — Lưu phiên bản trước mỗi lần chỉnh sửa tài liệu.
10. `portal_activity` — Ghi nhật ký hoạt động và người nhận thông báo (giao việc, trả lời, nhắc `@RB000x` hoặc `@username`).

## 3. Lộ trình 4 Mốc Triển khai
- [x] **Mốc 1:** Khởi tạo `web/` (Next.js + Tailwind) & hoàn thiện Trang Công khai (`/`).
- [x] **Mốc 2:** SQL Migration (001–003) + RLS Policies + tầng kết nối Supabase Auth/SSR.
- [x] **Mốc 3:** Hoàn thiện Cổng Quản lý Nội bộ (`/portal`: Đăng nhập MSTV, Đổi mật khẩu bắt buộc lần đầu, Dashboard Deadline, Trang từng Ban, Chi tiết Project, Quản trị Lead) và đồng bộ giao diện Poster Indie.
- [ ] **Mốc 4 (Đang hoàn thiện dữ liệu thật):** Đã ghép **11/13 ảnh tách nền** và cấp đủ **13 tài khoản thật `RB0001`–`RB0013`** trên Production; còn chờ 2 ảnh cuối (`Tiêu Tân`, `Lê Phước Lộc`), tiểu sử chi tiết thành viên, Logo chính thức và link Fanpage/TikTok.

## 4. Hiện trạng triển khai Portal trên Production

Ngày 29/12/2026, [Portal trên Vercel](https://ranband-manager.vercel.app/portal/login) đã chạy đủ **migration 001–004** trên Supabase (đạt 8/8 kiểm tra trong `verify_portal.sql`) với đầy đủ **13 tài khoản thật (`RB0001`–`RB0013`)** và giao diện Poster Indie đồng bộ với Trang Công khai.

- **Phối hợp giữa các Ban.** Mỗi dự án thuộc một Ban. Dùng cùng mã đợt (ví dụ `LS-01`) để tổng hợp tiến độ các dự án của nhiều Ban. Thành viên đang hoạt động xem và góp ý chéo. Lead và thành viên Ban phụ trách sửa nội dung. Chức danh Trưởng Ban không cấp quyền Lead.
- **Công việc và lịch.** Tổng quan hiển thị cả hạn dự án và hạn đầu việc. Có mục Việc của tôi và lịch họp, tập nhạc, quay, đăng bài theo giờ Việt Nam. Người nhận phải có quyền cập nhật dự án. Việc chưa giao hoặc người nhận mất quyền được đánh dấu để phân công lại. Cần hoàn thành các việc còn mở trước khi đóng dự án.
- **Tài liệu và thảo luận.** Hỗ trợ Markdown, bảng, liên kết, phiên bản cũ khi chỉnh sửa, trả lời và nhắc tên bằng `@RB0001`..`@RB0013` hoặc `@username`. Thông báo nằm trong Portal, cập nhật khi tải lại.
- **Quản trị & Mật khẩu.** Lead cấp tài khoản MSTV mới (tự gợi ý mã tiếp theo + tạo mật khẩu tạm ngẫu nhiên), theo dõi nhãn `Chờ đổi MK lần đầu`, phân nhiều Ban, bổ nhiệm Trưởng Ban, đặt lại mật khẩu, khóa tài khoản và duyệt thư. Hướng dẫn nâng cấp và kiểm thử chi tiết tại [web/README.md](../web/README.md).

## 5. Bảng Kanban trong mã nguồn (migration 004)

- Trang `/portal/projects/[id]` có ba tab **Bảng công việc**, **Tài liệu** và **Thảo luận**, mỗi tab kèm số lượng. Bảng dùng toàn bộ vùng chính, rộng tối đa 1480 px. Chuyển giữa `?layout=board` (mặc định) và `?layout=list` vẫn giữ bộ lọc.
- **Cần làm** (`todo`) → **Đang làm** (`in_progress`) → **Chờ duyệt** (`review`) → **Hoàn thành** (`done`). Thẻ có mô tả, người phụ trách, loại việc và hạn theo giờ Việt Nam. Nút thêm nhanh đặt ở chân từng cột. Trên điện thoại có thể vuốt ngang hoặc đổi cột ngay trong chi tiết thẻ.
- Khi kéo, giao diện cập nhật trước và khôi phục nếu có lỗi. RPC `move_project_task` kiểm tra quyền, khóa dự án rồi tính vị trí trong cột đích. Khi hết khoảng trống giữa hai thẻ, RPC đánh lại thứ tự trong cột. Việc chỉ đổi thứ tự không tạo thông báo. Khi đang lọc, kéo sang cột khác sẽ đưa thẻ xuống cuối, sau cả những thẻ bị ẩn.
- Dashboard hiển thị tiến độ của thẻ chưa xong. Nút hoàn thành vẫn ghi `is_done`. Trigger đồng bộ sang `done` khi đánh dấu xong và `in_progress` khi mở lại. Dự án đã đóng khóa thao tác trên bảng. Thành viên Ban khác vẫn xem và góp ý được.

## 6. Ưu tiên sử dụng trên điện thoại

Portal giữ nguyên trải nghiệm tối giản, dễ thao tác một tay trên điện thoại: đưa công việc và hạn lên đầu, thanh điều hướng 5 tab cố định dưới đáy, bottom-sheet có nút lưu dính đáy, vùng chạm tối thiểu 44px, tách nút xóa khỏi nút hoàn thành kèm thanh hoàn tác nhanh và kiểm tra hiển thị ổn định từ màn hình hẹp 320px–390px.
