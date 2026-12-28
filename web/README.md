# Rắn Band Web & Cổng Nội bộ (`web/`)

Ứng dụng Next.js 16 (App Router + TypeScript + Tailwind CSS v4 + Supabase SSR & RLS) cho **Rắn Band (ver4) — Đồng Nai**.

- **`/` (Trang Công khai):** Phong cách Poster Indie vui nhộn gắn Bio Fanpage/TikTok, có công tắc *Chế độ Nghệ sĩ ↔ Chế độ Bất ổn*, bố cục 4 thẻ Leader & Trưởng Ban (13 thành viên ver4), tab Live Session / Review Đồng Nai, hộp thoại gửi đề xuất và tầm nhìn Thiện nguyện.
- **`/portal` (Cổng Quản lý Nội bộ):** Phong cách Workspace tối giản cho 13 thành viên (Lead cấp sẵn tài khoản, tắt đăng ký tự do). Mọi thành viên xem được Deadline, Tài liệu và Comment góp ý chéo; **chỉ thành viên đúng Ban phụ trách và Lead** mới có quyền chỉnh sửa (bảo vệ 2 lớp UI + PostgreSQL RLS).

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

Dùng Node.js 22.14+ và chạy lệnh trong `web/`. Tắt đăng ký công khai ở phần Auth của Supabase và cấu hình môi trường theo `.env.example`. Chỉ đặt service role ở máy chủ. Khi thử cục bộ, dùng project Supabase thử nghiệm riêng.

### Migration và lịch sử triển khai

Phiên bản 001 tương ứng với `20261228045821_init_schema_and_rls.sql`. Phiên bản 002 tương ứng với `20261228163343_portal_workflows.sql`. Production Rắn Band đã nhận cả hai migration qua Supabase. Giữ nguyên mã phiên bản trên Git để CLI nhận ra các thay đổi đã chạy.

Từ thư mục `web/`, dùng Supabase CLI 3.8.0 để kiểm tra project trước khi nâng cấp. Đặt `SUPABASE_PROJECT_REF` trong môi trường PowerShell với mã project đích.

```powershell
if (!$env:SUPABASE_PROJECT_REF) { throw 'Thiếu mã project' }
npx.cmd --yes supabase@3.8.0 migration list --remote=$env:SUPABASE_PROJECT_REF
npx.cmd --yes supabase@3.8.0 db push --remote=$env:SUPABASE_PROJECT_REF --skip-vault --dry-run
npx.cmd --yes supabase@3.8.0 db query --remote=$env:SUPABASE_PROJECT_REF --read-only --file supabase/verify_portal.sql
```

### Database khác đã có migration 001

Portal có thể chạy với 001 để thử giao diện và các thao tác cơ bản. Khi chưa có 002, Portal ẩn mã đợt, phân loại lịch, thông báo, lịch sử tài liệu, trả lời bình luận và sửa hồ sơ/phân Ban. Các kiểm tra khi ghi ở mức database trong 002 chưa có hiệu lực. Tạo tài khoản và đặt lại mật khẩu cần cấu hình khóa quản trị trên máy chủ.

1. Kiểm tra sao lưu và xác nhận đúng project. Khi bản chạy thử chỉ liệt kê [migration 002](supabase/migrations/20261228163343_portal_workflows.sql), chạy lại lệnh `db push` bỏ `--dry-run` để nâng cấp và ghi lịch sử. Nếu phiên bản 001 chưa khớp, đối chiếu lịch sử trước. Không chạy lại 001 hoặc nạp dữ liệu mẫu. Tải lại Portal sau khi nâng cấp.
2. Đưa bản web mới lên môi trường thử, kiểm tra đăng nhập, danh sách Ban, sửa việc và tài liệu, quyền xem chéo và đăng xuất. Kiểm tra các tài khoản mẫu cũ và thay mật khẩu từng tài khoản cần giữ nếu từng dùng script cũ với mật khẩu chung. Migration không đổi thông tin đăng nhập.
3. Kiểm tra mục **Cần phân công** và các dự án cũ đã đóng khi còn việc mở. Lead hoặc Ban phụ trách có thể mở lại dự án, sửa việc và chọn lại người nhận. Các tài liệu cũ chưa có nội dung được giữ lại và phải bổ sung khi sửa. Lịch sử phiên bản bắt đầu từ lần sửa đầu tiên sau nâng cấp.
4. Nếu cần lùi bản web, giữ dữ liệu và các bảng mới. Quy tắc kiểm tra ở database vẫn áp dụng với bản cũ. Kiểm tra lỗi ghi trước khi cho phép sửa tiếp.

### Database mới

1. Chạy `supabase/migrations/20261228045821_init_schema_and_rls.sql` rồi `supabase/migrations/20261228163343_portal_workflows.sql`. Chỉ dùng `supabase/seed.sql` ở môi trường thử nếu cần ví dụ.
2. Tạo `.env.local` từ `.env.example`. Đặt `LEAD_INIT_PASSWORD` riêng trong môi trường tiến trình hoặc file cục bộ đã được Git bỏ qua. Sau khi chạy `npm run seed:members`, gỡ biến khởi tạo. Lệnh chỉ tạo tài khoản Lead và giữ nguyên hồ sơ sẵn có.
3. Đăng nhập `/portal/login`. Trong Quản trị, tạo các Ban với mã `truyen-thong`, `am-nhac`, `hau-can` nếu chưa có. Cấp tài khoản và mật khẩu riêng cho từng người. Gán nhiều Ban và chức danh Trưởng Ban theo danh sách đã chốt.

### Kiểm thử

- Chạy [verify_portal.sql](supabase/verify_portal.sql) sau khi nâng cấp. Truy vấn chỉ đọc, trả về 6 giá trị đúng/sai cho RLS và quyền đọc, cột, trigger, hàm phân Ban, ba Ban và Lead đang hoạt động. Nếu thiếu mục nào, đối chiếu lại project và từng migration trước khi sửa. Không chạy seed trên production.
- Sau khi deploy, mở `/api/health`. Hai chỉ số `auth` và `database` kiểm tra kết nối cơ bản. `workflows` kiểm tra API có phản hồi từ chối đọc ẩn danh bảng hoạt động của 002. Kết quả này chỉ là tín hiệu kiểm tra nhanh, cần kiểm tra tiếp bằng SQL và tài khoản thành viên.

- `npm test` chạy kiểm thử nghiệp vụ. `npm run lint`, `npm run typecheck` và `npm run build` kiểm tra mã và bản production.
- Dùng PowerShell với Docker, chạy `./tests/postgres.ps1` để tạo PostgreSQL 16 tạm biệt lập, thử migration với dữ liệu có sẵn và kiểm tra quyền. Script tự dừng container khi kết thúc. **Không chạy trực tiếp `tests/portal.sql` trên database dùng chung.**
- Thông báo trong Portal hiển thị hoạt động liên quan trong 100 thay đổi gần nhất của nhóm và các việc gần hạn. Tải lại để cập nhật. Chưa có email hay thông báo đẩy.

## 3. Khi có Logo, Màu sắc & Hồ sơ chi tiết 13 Thành viên

Chỉ cần cập nhật đúng 2 file:
- `src/config/band-data.ts` — Tên, biệt danh, vai trò 13 thành viên, link Fanpage/TikTok, Live Session, địa điểm Review Đồng Nai.
- `src/styles/theme-tokens.css` — Bảng màu HEX theo Logo thương hiệu.

## 4. Deploy miễn phí lên Vercel

- Import repository `DauDinhQuangAnh/RANBAND_MANAGER` trên Vercel.
- Chọn **Root Directory:** `web`.
- Thêm 4 biến môi trường từ `.env.example` vào *Project Settings → Environment Variables* của Vercel (tuyệt đối không đẩy `.env.local` lên GitHub Public).
