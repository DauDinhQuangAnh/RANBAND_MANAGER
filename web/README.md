# Rắn Band Web & Cổng Nội bộ (`web/`)

Ứng dụng Next.js 16 (App Router + TypeScript + Tailwind CSS v4 + Supabase SSR & RLS) cho **Rắn Band (ver4) — Đồng Nai**.

- **`/` (Trang Công khai):** Phong cách Poster Indie vui nhộn gắn Bio Fanpage/TikTok, có công tắc *Chế độ Nghệ sĩ ↔ Chế độ Bất ổn*, 12 thẻ thành viên ver4, tab Live Session / Review Đồng Nai, hộp thoại gửi đề xuất và tầm nhìn Thiện nguyện.
- **`/portal` (Cổng Quản lý Nội bộ):** Phong cách Workspace tối giản cho 12 thành viên (Lead cấp sẵn tài khoản, tắt đăng ký tự do). Mọi thành viên xem được Deadline, Tài liệu và Comment góp ý chéo; **chỉ thành viên đúng Ban phụ trách và Lead** mới có quyền chỉnh sửa (bảo vệ 2 lớp UI + PostgreSQL RLS).

## 1. Chạy cục bộ (Local Development)

```powershell
cd web
npm install
npm run dev
```

Mở `http://localhost:3000`:
- Trang `/` chạy ngay lập tức không cần Supabase.
- Trang `/portal` sẽ hiển thị hướng dẫn 3 bước cấu hình nếu bạn chưa tạo `.env.local`.

## 2. Kết nối Supabase Free & Khởi tạo Tài khoản Lead

1. Tạo project miễn phí trên [Supabase](https://supabase.com) và **tắt Public Signup** tại *Authentication → Providers → Email* (hoặc tắt *Allow new users to sign up*).
2. Chạy lần lượt 2 file SQL trong *SQL Editor* (hoặc qua Supabase MCP):
   - `supabase/migrations/001_init_schema_and_rls.sql`
   - `supabase/seed.sql` *(tạo sẵn Ban mẫu và Project mẫu "Project Truyền thông Giới thiệu Band (ver4)")*
3. Sao chép `.env.example` thành `.env.local` (file này đã bị chặn bởi `.gitignore`) và điền các key từ *Project Settings → API*.
4. Tạo tài khoản Lead `quanganh` (không commit mật khẩu vào Git):
   ```powershell
   $env:LEAD_INIT_PASSWORD="MatKhauManhCuaBan123!"
   npm run seed:members
   ```
5. Đăng nhập `/portal/login` bằng username `quanganh`, sau đó vào `/portal/admin` để tạo 11 tài khoản thành viên còn lại và gán vào từng Ban.

## 3. Khi có Logo, Màu sắc & Danh sách 12 Thành viên thật

Chỉ cần cập nhật đúng 2 file:
- `src/config/band-data.ts` — Tên, biệt danh, vai trò 12 thành viên, link Fanpage/TikTok, Live Session, địa điểm Review Đồng Nai.
- `src/styles/theme-tokens.css` — Bảng màu HEX theo Logo thương hiệu.

## 4. Deploy miễn phí lên Vercel

- Import repository `DauDinhQuangAnh/RANBAND_MANAGER` trên Vercel.
- Chọn **Root Directory:** `web`.
- Thêm 4 biến môi trường từ `.env.example` vào *Project Settings → Environment Variables* của Vercel (tuyệt đối không đẩy `.env.local` lên GitHub Public).
