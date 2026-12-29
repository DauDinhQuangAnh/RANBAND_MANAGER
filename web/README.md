# Rắn Band Web & Cổng Nội bộ (`web/`)

Ứng dụng Next.js 16 (App Router + TypeScript + Tailwind CSS v4 + Supabase SSR & RLS) cho **Rắn Band (ver4) — Đồng Nai**.

- **`/` (Trang Công khai):** Phong cách **Poster Indie / Zine** gắn Bio Fanpage/TikTok, có công tắc *Chế độ Nghệ sĩ ↔ Chế độ Bất ổn*, đội hình 4 thẻ Kim Cương (Leader + 3 Trưởng Ban, 13 thành viên ver4), sân khấu hoạt ảnh riêng theo Ban, tab Live Session / Review Đồng Nai, hộp thoại gửi đề xuất và tầm nhìn Thiện nguyện.
- **`/portal` (Cổng Quản lý Nội bộ):** Đồng bộ cùng ngôn ngữ **Poster Indie / Zine** (giấy kem chấm bi `#fffdf7`, cam cháy `#ff5722`, vàng sticker `#facc15`, viền mực đen `2px`) nhưng giữ bên trong danh sách việc và tài liệu Markdown gọn thoáng, tối ưu thao tác trên điện thoại.
  - Đăng nhập bằng **Mã số thành viên (MSTV: `RB0001`–`RB0013`)**; tài khoản Lead `RB0001` gộp chung với `quanganh` (tắt đăng ký tự do).
  - Bắt buộc tự đổi mật khẩu riêng (**tối thiểu 8 ký tự**) tại `/portal/change-password` ngay khi đăng nhập lần đầu hoặc sau khi Lead đặt lại mật khẩu; mọi thành viên có thể tự đổi mật khẩu bất kỳ lúc nào.
  - Mọi thành viên xem được Deadline, Tài liệu và Comment góp ý chéo (hỗ trợ nhắc tên `@RB0001` hoặc `@username`); **chỉ thành viên đúng Ban phụ trách và Lead** mới có quyền chỉnh sửa (bảo vệ 2 lớp UI + PostgreSQL RLS).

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

### Migration và lịch sử triển khai (BẮT BUỘC đủ 001 → 002 → 003)

> **Quan trọng:** Mã nguồn hiện tại truy vấn trực tiếp `profiles.member_code` và `profiles.must_change_password` nên **database bắt buộc phải chạy đủ cả 3 migration 001, 002 và 003**.

1. **Migration 001:** `supabase/migrations/20261228045821_init_schema_and_rls.sql` — Lược đồ lõi 3NF, index & RLS phân quyền theo Ban.
2. **Migration 002:** `supabase/migrations/20261228163343_portal_workflows.sql` — Mã đợt `work_code`, phân loại lịch `kind`, lịch sử tài liệu `doc_revisions`, nhật ký thông báo `portal_activity`, trả lời bình luận và RPC phân Ban.
3. **Migration 003:** `supabase/migrations/20261229100000_member_codes_and_passwords.sql` — Cột `profiles.member_code` (`RB0001`–`RB9999`, `UNIQUE NOT NULL`), cột `profiles.must_change_password`, hàm `private.next_member_code()`, chặn RLS khi chưa đổi mật khẩu lần đầu, hỗ trợ nhắc tên `@RB0001` và nâng cấp RPC `save_portal_member` (9 tham số).

Production Rắn Band đã áp dụng đầy đủ cả 3 migration trên Supabase. Giữ nguyên mã phiên bản trên Git để CLI nhận diện chính xác lịch sử.

Từ thư mục `web/`, dùng Supabase CLI 3.8.0 để kiểm tra project trước khi nâng cấp. Đặt `SUPABASE_PROJECT_REF` trong môi trường PowerShell với mã project đích:

```powershell
if (!$env:SUPABASE_PROJECT_REF) { throw 'Thiếu mã project' }
npx.cmd --yes supabase@3.8.0 migration list --remote=$env:SUPABASE_PROJECT_REF
npx.cmd --yes supabase@3.8.0 db push --remote=$env:SUPABASE_PROJECT_REF --skip-vault --dry-run
npx.cmd --yes supabase@3.8.0 db query --remote=$env:SUPABASE_PROJECT_REF --read-only --file supabase/verify_portal.sql
```

### Database đã có sẵn 001 hoặc 002

1. Kiểm tra sao lưu và xác nhận đúng project đích. Chạy `db push --dry-run` để xem các migration chưa chạy (`002` và/hoặc `003`), sau đó chạy lại bỏ `--dry-run`. Không chạy lại `001` hay nạp `seed.sql` lên production.
2. Migration `003` sẽ tự động backfill `member_code` cho dữ liệu sẵn có (Lead nhận `RB0001`, các thành viên khác nhận nối tiếp `RB0002`, `RB0003`...) và đặt `must_change_password = false` cho các tài khoản cũ để không gián đoạn phiên làm việc hiện tại.
3. Sau khi nâng cấp, kiểm tra `verify_portal.sql` (đủ 7 chỉ số `true`), sau đó đăng nhập `/portal/login` bằng `RB0001` (hoặc `quanganh`) để xác nhận trang Quản trị hiển thị đủ MSTV và chức năng cấp/đặt lại mật khẩu hoạt động bình thường.

### Database mới

1. Chạy lần lượt 3 migration trong `supabase/migrations/`:
   - `20261228045821_init_schema_and_rls.sql`
   - `20261228163343_portal_workflows.sql`
   - `20261229100000_member_codes_and_passwords.sql`
   *(Chỉ chạy `supabase/seed.sql` ở môi trường thử nghiệm nếu cần dữ liệu ví dụ).*
2. Tạo `.env.local` từ `.env.example`. Đặt `LEAD_INIT_PASSWORD` (tối thiểu 8 ký tự) trong môi trường tiến trình hoặc file cục bộ bị Git bỏ qua, chạy `npm run seed:members` để khởi tạo duy nhất tài khoản Lead (`RB0001` / `quanganh`), rồi gỡ `LEAD_INIT_PASSWORD`.
3. Đăng nhập `/portal/login` bằng `RB0001`. Trong mục **Quản trị (`/portal/admin`)**, tạo 3 Ban (`truyen-thong`, `am-nhac`, `hau-can`) nếu chưa có, rồi cấp tài khoản MSTV (`RB0002`–`RB0013`) kèm mật khẩu tạm ngẫu nhiên riêng cho từng thành viên (hệ thống sẽ tự yêu cầu họ đổi mật khẩu mới ở lần đăng nhập đầu tiên).

### Kiểm thử

- Chạy [verify_portal.sql](supabase/verify_portal.sql) sau khi nâng cấp. Truy vấn chỉ đọc, trả về **7 giá trị đúng/sai**: `protected_tables`, `workflow_columns` (5 cột của 002+003), `workflow_triggers` (7 trigger), `member_rpc_ready` (chữ ký 9 tham số), `member_codes_ready` (`private.next_member_code()` + toàn bộ MSTV hợp lệ), `teams_ready` (3 Ban) và `active_lead` (Lead `RB0001` đang hoạt động).
- Sau khi deploy, mở `/api/health`: `auth` và `database` kiểm tra kết nối cơ bản; `workflows` kiểm tra API từ chối đọc ẩn danh bảng `portal_activity`. Kết quả này là tín hiệu kiểm tra nhanh; dùng thêm `verify_portal.sql` để xác nhận đủ migration 001–003.
- `npm test` chạy unit test (`portal.test.ts`, `seed.test.ts`, `health.test.ts`). `npm run lint`, `npm run typecheck` và `npm run build` kiểm tra mã và bản production.
- Dùng PowerShell với Docker, chạy `./tests/postgres.ps1` để tạo PostgreSQL 16 tạm biệt lập, kiểm thử lần lượt `001 → seed → 002 → 003`, RLS chặn ghi khi chưa đổi mật khẩu lần đầu, nhắc tên `@RB000x` và xác nhận đủ 7 chỉ số `verify_portal.sql`. **Không chạy trực tiếp `tests/portal.sql` trên database dùng chung.**
- Thông báo trong Portal hiển thị hoạt động liên quan trong 100 thay đổi gần nhất của nhóm và các việc gần hạn (tải lại để cập nhật; chưa có email hay thông báo đẩy).

## 3. Khi có Logo, Màu sắc & Hồ sơ chi tiết 13 Thành viên

Chỉ cần cập nhật tập trung 2 file:
- `src/config/band-data.ts` — Logo, hồ sơ/tiểu sử/ảnh tách nền 13 thành viên, link Fanpage/TikTok, Live Session, địa điểm Review Đồng Nai.
- `src/styles/theme-tokens.css` — Bảng màu thương hiệu (`--brand-*`) để tự động đồng bộ cả Trang Công khai (`/`) lẫn Cổng Nội bộ (`/portal`).

## 4. Deploy miễn phí lên Vercel

- Import repository `DauDinhQuangAnh/RANBAND_MANAGER` trên Vercel.
- Chọn **Root Directory:** `web`.
- Thêm 4 biến môi trường từ `.env.example` vào *Project Settings → Environment Variables* của Vercel (tuyệt đối không đẩy `.env.local` lên GitHub Public).
