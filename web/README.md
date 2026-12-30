# Rắn Band Web & Cổng Nội bộ (`web/`)

Ứng dụng Next.js 16 (App Router + TypeScript + Tailwind CSS v4 + Supabase SSR & RLS) cho **Rắn Band (ver4) — Đồng Nai**.

- **`/` (Trang Công khai):** Phong cách **Poster Indie / Zine** gắn Bio Fanpage/TikTok, video Intro Ver.04 (16:9 Full HD), đội hình 4 thẻ Kim Cương (Leader + 3 Trưởng Ban, 13 thành viên ver4), sân khấu hoạt ảnh riêng theo Ban, tab Live Session / Review Đồng Nai, hộp thoại gửi đề xuất và tầm nhìn Thiện nguyện.
- **`/portal` (Cổng Quản lý Nội bộ):** Đồng bộ cùng ngôn ngữ **Poster Indie / Zine** (giấy kem chấm bi `#fffdf7`, cam cháy `#ff5722`, vàng sticker `#facc15`, viền mực đen `2px`) nhưng giữ bên trong danh sách việc và tài liệu Markdown gọn thoáng, tối ưu thao tác trên điện thoại.
  - Đăng nhập bằng **Mã số thành viên (MSTV: `RB0001`–`RB0013`)**; tài khoản Lead `RB0001` gộp chung với `quanganh` (tắt đăng ký tự do).
  - Bắt buộc tự đổi mật khẩu riêng (**tối thiểu 8 ký tự**) tại `/portal/change-password` ngay khi đăng nhập lần đầu hoặc sau khi Lead đặt lại mật khẩu; mọi thành viên có thể tự đổi mật khẩu bất kỳ lúc nào.
  - Mọi thành viên xem được Deadline, Tài liệu và Comment góp ý chéo (hỗ trợ nhắc tên `@RB0001` hoặc `@username`); **chỉ thành viên đúng Ban phụ trách và Lead** mới có quyền chỉnh sửa (bảo vệ 2 lớp UI + PostgreSQL RLS).

### Hồ sơ công khai của tôi

Trong Portal, chọn **Hồ sơ công khai** (điện thoại vào **Thêm**) hoặc mở `/portal/settings/profile`. Bạn có thể sửa biệt danh, giới thiệu, nghề nghiệp, học vấn, câu nói yêu thích, tối đa 6 hashtag và 10 dấu mốc. Tên chính thức, vai trò trong từng Ban, ảnh và thông tin liên hệ vẫn lấy từ cấu hình do Lead quản lý.

1. Chọn Ban cần xem trước nếu bạn tham gia nhiều Ban. Một lần đăng cập nhật phần cá nhân trên mọi thẻ của bạn.
2. Nhấn **Xem trước** để kiểm tra trong popup. Bản nháp chỉ nằm trên trang đang mở. Chọn **Sửa tiếp** hoặc kéo xuống cuối popup và chọn **Công khai**. Nội dung sẽ hiển thị cho mọi khách xem trang mà không cần Lead duyệt.
3. Chọn **Gỡ bản cá nhân** để khôi phục từng thẻ gốc. Nếu trang báo có bản mới từ thiết bị khác, sao chép phần đang sửa trước khi tải lại.

### Bảng công việc của dự án

Trang `/portal/projects/[id]` mở **Bảng Kanban** theo mặc định. Bốn cột **Cần làm → Đang làm → Chờ duyệt → Hoàn thành** dùng chung dữ liệu với **Danh sách** (`?layout=list`). Bấm vào thẻ để xem chi tiết, đổi cột, sửa mô tả (tối đa 2.000 ký tự), giao việc hoặc đặt lịch theo giờ Việt Nam. Hai tab **Tài liệu** (`?tab=docs`) và **Thảo luận** (`?tab=discussion`) có đường dẫn riêng.

- Kéo bằng tay nắm trên thẻ, hoặc dùng phím cách và các phím mũi tên. Vị trí mới hiển thị ngay và tự khôi phục nếu lưu thất bại. Trên điện thoại, vuốt ngang giữa các cột hoặc chạm vào thẻ rồi chọn cột mới.
- Nhấn nút **+** ngay đầu mỗi cột để thêm thẻ nhanh (nhập tiêu đề rồi nhấn Enter để thêm liên tiếp; Escape đóng ô nhập). Bộ lọc theo tiêu đề, người phụ trách, loại việc và **Việc của tôi** (gom gọn vào hộp thoại **Lọc** trên điện thoại) được giữ khi đổi chế độ xem hoặc chuyển tab. Khi lọc, thẻ chuyển sang cột khác sẽ nằm cuối cột đó, kể cả sau các thẻ đang ẩn.
- Thành viên Ban khác có thể xem thẻ và góp ý trong Thảo luận. Muốn chỉnh sửa công việc của dự án đã đóng, hãy mở lại dự án trước.

### Điều hướng và tìm nhanh

- **Tổng quan**, **Việc của tôi**, **Dự án** và **Lịch hoạt động** dùng chung dữ liệu. Đổi góc nhìn, lọc và chuyển tab trong dự án diễn ra ngay trên trình duyệt. Nút Quay lại và Tiến vẫn hoạt động. Kho tài liệu, Thông báo và phiên bản cũ của tài liệu được tải khi mở. **Lịch hoạt động** mặc định ưu tiên lịch sắp tới & quá hạn (có công tắc xem riêng lịch đã hoàn thành), còn **Tổng quan / Dự án / Trang Ban** tự gom gọn dự án đã đóng vào mục lưu trữ.
- Nhấn **Ctrl+K** (Mac dùng **Cmd+K**) hoặc chọn **Tìm nhanh** trong thanh bên hay menu **Thêm** trên điện thoại. Gõ không dấu để tìm Ban, dự án, mã đợt, người phụ trách hoặc toàn bộ việc đang mở (tối đa 1.000 thẻ cập nhật gần nhất). Dùng ↑ ↓ và Enter để mở kết quả, kể cả **Trang công khai**. Nhấn Escape hoặc chạm vùng tối để đóng. Nút làm mới lấy lại dữ liệu tìm kiếm ngay.
- Trên bảng Kanban, nhấn **/** để tìm thẻ khi đang ở ngoài ô nhập và hộp thoại.

### Đồng bộ khi họp nhóm

Khi trang dự án đang hiển thị, Portal kiểm tra thay đổi mỗi 15 giây và khi quay lại cửa sổ. Nếu đang kéo thẻ, lưu, mở hộp thoại, thêm nhanh hoặc viết góp ý, bạn sẽ thấy **Nhóm vừa có cập nhật mới**. Lưu hoặc đóng phần đang sửa rồi chọn **Tải lại**. Khi bạn rảnh, Portal tự cập nhật.

Hai API tìm kiếm và đồng bộ kiểm tra phiên trên máy chủ, giữ cookie `httpOnly` và trả `Cache-Control: private, no-store`. Router Cache dùng `staleTimes` 30 giây cho trang động và 180 giây cho trang tĩnh. Thao tác ghi thành công làm mới cache Portal.

### Thêm Portal vào màn hình chính

Mở `/portal` qua HTTPS. Trên iPhone, vào Safari → **Chia sẻ** → **Thêm vào Màn hình chính**. Trên Android, mở menu Chrome → **Thêm vào màn hình chính** hoặc **Cài đặt ứng dụng** nếu có. Biểu tượng Rắn Band mở thẳng Cổng nội bộ. Bạn vẫn cần kết nối mạng và phiên đăng nhập hợp lệ.

## 1. Chạy cục bộ (Local Development)

```powershell
cd web
npm install
npm run dev
```

Mở `http://localhost:3000`:
- Trang `/` chạy ngay lập tức không cần Supabase.
- Trang `/portal` sẽ hiển thị hướng dẫn 3 bước cấu hình nếu bạn chưa tạo `.env.local`.

## 2. Cấu hình và nâng cấp Portal

Dùng Node.js 22.14+ và chạy lệnh trong `web/`. Tắt đăng ký công khai ở phần Auth của Supabase và cấu hình môi trường theo `.env.example`. Chỉ đặt `SUPABASE_SERVICE_ROLE_KEY` ở máy chủ (Vercel Environment Variables hoặc `.env.local` cục bộ, tuyệt đối không commit lên Git). Khi thử cục bộ, dùng project Supabase thử nghiệm riêng.

### Migration và lịch sử triển khai (001 → 006)

> **Chạy đủ 001–005 cho đầy đủ tính năng quy mô 6+ tháng & badge thông báo chưa đọc.** Mã ứng dụng tương thích ngược với DB ở mức 001–004 (tạm ẩn badge chưa đọc cho tới khi chạy 005).

1. **Migration 001:** `supabase/migrations/20261228045821_init_schema_and_rls.sql` — Lược đồ lõi 3NF, index & RLS phân quyền theo Ban.
2. **Migration 002:** `supabase/migrations/20261228163343_portal_workflows.sql` — Mã đợt `work_code`, phân loại lịch `kind`, lịch sử tài liệu `doc_revisions`, nhật ký thông báo `portal_activity`, trả lời bình luận và RPC phân Ban.
3. **Migration 003:** `supabase/migrations/20261229100000_member_codes_and_passwords.sql` — Cột `profiles.member_code` (`RB0001`–`RB9999`, `UNIQUE NOT NULL`), cột `profiles.must_change_password`, hàm `private.next_member_code()`, chặn RLS khi chưa đổi mật khẩu lần đầu, hỗ trợ nhắc tên `@RB0001` và nâng cấp RPC `save_portal_member` (9 tham số).
4. **Migration 004:** [20261229150000_task_kanban_columns.sql](supabase/migrations/20261229150000_task_kanban_columns.sql) — Bổ sung `status`, `description`, chuyển `sort_order` sang `integer`, đồng bộ hai chiều với `is_done` và thêm RPC `move_project_task` chạy theo quyền người gọi.
5. **Migration 005:** [20261230000000_portal_scale_and_notifications.sql](supabase/migrations/20261230000000_portal_scale_and_notifications.sql) — Bổ sung chỉ mục `GIN` `idx_portal_activity_recipients` chống rơi thông báo cá nhân, cột `profiles.activity_read_at`, RPC `public.mark_activity_read()` và mở rộng `private.record_activity()` gửi thông báo tài liệu tới thành viên cùng Ban.

6. **Migration 006** — [Hồ sơ công khai](supabase/migrations/20261230014021_member_showcases.sql) liên kết tài khoản đã có bằng cả MSTV và họ tên, sau đó dùng UUID cố định. Bảng `member_showcases` chỉ chứa liên kết và phần cá nhân đã đăng. Với môi trường mới, sau khi tạo tài khoản cần chạy lại bước liên kết của 006 và kiểm tra từng trường hợp chưa khớp. Không tự nối theo tên gần giống.

Đối chiếu lịch sử trên Supabase trước khi nâng cấp. Phiên bản 003 và 004 trên production đang khác dấu thời gian của file trong Git. Không chạy lại hai migration này chỉ vì chênh lệch tên file.

Từ thư mục `web/`, dùng Supabase CLI 3.8.0 để kiểm tra project trước khi nâng cấp. Đặt `SUPABASE_PROJECT_REF` trong môi trường PowerShell với mã project đích:

```powershell
if (!$env:SUPABASE_PROJECT_REF) { throw 'Thiếu mã project' }
npx.cmd --yes supabase@3.8.0 migration list --remote=$env:SUPABASE_PROJECT_REF
npx.cmd --yes supabase@3.8.0 db push --remote=$env:SUPABASE_PROJECT_REF --skip-vault --dry-run
npx.cmd --yes supabase@3.8.0 db query --remote=$env:SUPABASE_PROJECT_REF --read-only --file supabase/verify_portal.sql
```

### Database đã có 001, 002 hoặc 003

1. Kiểm tra sao lưu và xác nhận đúng project đích. Chạy `db push --dry-run` để xem các migration chưa chạy (nếu đã có 001–003 thì chỉ còn `004`), sau đó chạy lại bỏ `--dry-run`. Không chạy lại `001` hay nạp `seed.sql` lên production.
2. Migration `003` sẽ tự động backfill `member_code` cho dữ liệu sẵn có (Lead nhận `RB0001`, các thành viên khác nhận nối tiếp `RB0002`, `RB0003`...) và đặt `must_change_password = false` cho các tài khoản cũ để không gián đoạn phiên làm việc hiện tại.
3. Chọn lúc ít người thao tác vì 004 khóa bảng `project_tasks` trong giao dịch. Việc đã xong vào `done`, các việc còn lại vào `todo`. Mỗi cột được đánh số cách nhau 1024 theo thứ tự cũ, hạn rồi ID. Chạy lại 004 giữ nguyên tiến độ và thứ tự đã chỉnh.
4. Sau khi nâng cấp, kiểm tra `verify_portal.sql` (đủ 8 chỉ số `true`), sau đó đăng nhập `/portal/login` bằng `RB0001` (hoặc `quanganh`) để xác nhận trang Quản trị hiển thị đủ MSTV và chức năng cấp/đặt lại mật khẩu hoạt động bình thường.

### Database mới

1. Chạy lần lượt 4 migration trong `supabase/migrations/`:
   - `20261228045821_init_schema_and_rls.sql`
   - `20261228163343_portal_workflows.sql`
   - `20261229100000_member_codes_and_passwords.sql`
   - `20261229150000_task_kanban_columns.sql`

   *(Chỉ chạy `supabase/seed.sql` ở môi trường thử nghiệm nếu cần dữ liệu ví dụ).*
2. Tạo `.env.local` từ `.env.example`. Đặt `LEAD_INIT_PASSWORD` (tối thiểu 8 ký tự) trong môi trường tiến trình hoặc file cục bộ bị Git bỏ qua, chạy `npm run seed:members` để khởi tạo duy nhất tài khoản Lead (`RB0001` / `quanganh`), rồi gỡ `LEAD_INIT_PASSWORD`.
3. Đăng nhập `/portal/login` bằng `RB0001`. Trong mục **Quản trị (`/portal/admin`)**, tạo 3 Ban (`truyen-thong`, `am-nhac`, `hau-can`) nếu chưa có, rồi cấp tài khoản MSTV (`RB0002`–`RB0013`) kèm mật khẩu tạm ngẫu nhiên riêng cho từng thành viên (hệ thống sẽ tự yêu cầu họ đổi mật khẩu mới ở lần đăng nhập đầu tiên).

### Kiểm thử

- Chạy [verify_portal.sql](supabase/verify_portal.sql) sau khi nâng cấp. Truy vấn chỉ đọc, trả về **9 giá trị đúng/sai**: `protected_tables`, `workflow_columns` (8 cột của 002–005), `workflow_triggers` (7 trigger), `member_rpc_ready` (chữ ký 9 tham số), `member_codes_ready` (`private.next_member_code()` + toàn bộ MSTV hợp lệ), `teams_ready` (3 Ban), `active_lead` (Lead `RB0001` đang hoạt động), `kanban_rpc_ready` (RPC di chuyển thẻ) và `activity_ready` (chỉ mục `GIN` `idx_portal_activity_recipients` + RPC `public.mark_activity_read()`).
- Sau khi deploy, mở `/api/health`: `auth` và `database` kiểm tra kết nối cơ bản; `workflows` kiểm tra API từ chối đọc ẩn danh bảng `portal_activity`. Kết quả này là tín hiệu kiểm tra nhanh; dùng thêm `verify_portal.sql` để xác nhận đủ migration 001–005.
- `npm test` chạy các bộ kiểm thử Portal, seed, health, điều hướng, tìm kiếm và đồng bộ. `npm run lint`, `npm run typecheck` và `npm run build` kiểm tra mã và bản production.
- Dùng PowerShell với Docker, chạy `./tests/postgres.ps1` để tạo PostgreSQL 16 tạm biệt lập, kiểm thử lần lượt `001 → seed → 002 → 003 → 004 → 005`, RLS chặn ghi khi chưa đổi mật khẩu lần đầu, nhắc tên `@RB000x`, thông báo sửa tài liệu theo Ban, `mark_activity_read()`, các ca chuyển cột/cân lại thứ tự Kanban và xác nhận đủ 9 chỉ số `verify_portal.sql`. **Không chạy trực tiếp `tests/portal.sql` trên database dùng chung.**
- Thông báo trong Portal tách riêng truy vấn 100 thông báo gần nhất dành cho từng cá nhân (không bị log Ban khác đẩy trôi) và 100 thay đổi gần nhất toàn nhóm, kèm badge đếm số mục chưa đọc (chưa có email hay thông báo đẩy).

Kiểm tra riêng 006 bằng `tests/showcase.sql` ngay sau `tests/portal.sql` trong cùng database thử nghiệm biệt lập. Script này sửa tài khoản thử, tuyệt đối không chạy trên production. Trên production chỉ kiểm tra số liên kết và số hồ sơ đã đăng với `select count(*) as linked, count(content) as published from public.member_showcases;` bằng tài khoản quản trị. Các thẻ gốc vẫn hiển thị khi chưa có bản cá nhân.

## 3. Khi có Logo, Màu sắc & Hồ sơ chi tiết 13 Thành viên

Chỉ cần cập nhật tập trung 2 file:
- `src/config/band-data.ts` — Logo, hồ sơ/tiểu sử/ảnh tách nền 13 thành viên, link Fanpage/TikTok, Live Session, địa điểm Review Đồng Nai.
- `src/styles/theme-tokens.css` — Bảng màu thương hiệu (`--brand-*`) để tự động đồng bộ cả Trang Công khai (`/`) lẫn Cổng Nội bộ (`/portal`).

## 4. Deploy miễn phí lên Vercel

- Import repository `DauDinhQuangAnh/RANBAND_MANAGER` trên Vercel.
- Chọn **Root Directory:** `web`.
- Thêm 4 biến môi trường từ `.env.example` vào *Project Settings → Environment Variables* của Vercel (tuyệt đối không đẩy `.env.local` lên GitHub Public).
