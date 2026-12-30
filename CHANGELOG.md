# Lịch sử Thay đổi (Changelog) — `RANBAND_MANAGER`

> Ghi chép các mốc triển khai & nâng cấp của kho quản lý và Website + Cổng nội bộ **Rắn Band (ver4)**.  
> Trang web live: **https://ranband-manager.vercel.app**

---

## [2026-12-30] — Cập nhật Video Intro Ver.04 bản mới (có Logo chính thức) & dọn file video cũ

- Nén tối ưu bản **Intro Ver.04 (16:9 Full HD)** mới (`1920×1080`, `01:40`, `yuv420p + faststart`, giảm 73% từ `99.1 MB` xuống `26.4 MB`) và cập nhật lên Supabase Storage `public-media/ranband-v4-16x9-v2.mp4` kèm ảnh poster mới có logo Rắn Band ([ranband-v4-poster-v2.webp](web/public/images/ranband-v4-poster-v2.webp), `37 KB`).
- Cập nhật [band-data.ts](web/src/config/band-data.ts), xóa ảnh poster cũ (`ranband-v4-poster.webp`), xóa video cũ trên Supabase Storage (`ranband-v4-16x9.mp4`) và dọn file tạm cục bộ để không chiếm dung lượng thừa.

## [2026-12-30] — Gắn Logo chính thức Rắn Band lên Website, Cổng nội bộ & PWA

- Tách nền phẳng màu sạch viền từ bản độ phân giải cao (`2048×2048`, đã xử lý bỏ watermark góc) và lưu trọn bộ **Logo chính thức Rắn Band** (ngọn lửa cam cháy `#DF441C` ôm cần đàn guitar + hình rắn + chữ *Rắn Band*) vào `assets/brand/` (`logo-main.png`, `logo-mark.png`, `logo-white.png`, `avatar.png`) cùng bản tối ưu WebP tại `web/public/images/brand/` (`ranband-icon.webp`, `ranband-mark.webp`, `ranband-logo.webp`).
- Thay thế biểu tượng nốt nhạc tạm bằng logo chính thức trên Header & Footer Trang Công khai ([PublicBandShowcase.tsx](web/src/components/public/PublicBandShowcase.tsx)), Sidebar Cổng nội bộ ([PortalShell.tsx](web/src/components/portal/PortalShell.tsx)), thẻ Đăng nhập ([LoginForm.tsx](web/src/components/portal/LoginForm.tsx)) qua cấu hình tập trung [band-data.ts](web/src/config/band-data.ts).
- Cập nhật đồng bộ Favicon (`favicon.ico`, `src/app/icon.png`) và bộ icon cài đặt PWA (`icon-192.png`, `icon-512.png`, `apple-icon.png`), đồng thời đồng bộ tài liệu nhận diện ([brand-assets.md](context/brand-assets.md), [band-profile.md](context/band-profile.md), [context/README.md](context/README.md)).

## [2026-12-30] — Gắn link Fanpage Facebook & TikTok Rắn Band chính thức

- Gắn link **Fanpage Facebook** (`https://www.facebook.com/share/1GwGS7AtQo/`) và **TikTok Rắn Band** (`https://www.tiktok.com/@ranbandver4`) vào hai nút kênh trên Trang Công khai ([band-data.ts](web/src/config/band-data.ts)) và đồng bộ vào tài liệu ngữ cảnh ([page-management.md](channels/page-management.md), [band-profile.md](context/band-profile.md), [context/README.md](context/README.md)).

## [2026-12-30] — Dọn mã nguồn website và Portal

- Tách trang chủ, minh họa từng Ban, Dashboard, Kanban, CSS và Server Actions theo chức năng. Bỏ cấu hình chế độ cũ và Supabase client không dùng.
- Chuyển hồ sơ gốc sang `members.ts`. Giữ nguyên định dạng hồ sơ đã đăng và quyền quản lý của Lead.
- Đồng bộ hướng dẫn 001–006, thêm kiểm thử SQL hồ sơ vào quy trình Docker và bổ sung `showcase_ready` vào truy vấn kiểm tra chỉ đọc.

## [2026-12-30] — Thành viên tự cập nhật hồ sơ công khai

- Liên kết 13 tài khoản với 19 thẻ thành viên qua migration 006. Mỗi người quản lý một phần giới thiệu dùng chung giữa các Ban, giữ nguyên tên, vai trò và ảnh do Lead quản lý.
- Mở `/portal/settings/profile` để chỉnh sửa, xem trước trong popup và tự công khai. Thành viên có thể gỡ bản cá nhân để dùng lại hồ sơ gốc.

## [2026-12-30] — Gắn Video Intro Ver.04 (16:9 Full HD) lên đầu Trang Công khai

- Nén tối ưu video `RanBand-V4-16x9.mp4` (`1920×1080`, 1 phút 38 giây, `yuv420p`, `+faststart`, giảm 74% từ `100.3 MB` xuống `26.2 MB`) và đưa lên Supabase Storage bucket công khai `public-media` (không commit file `.mp4` nặng lên Git), kèm poster WebP `34 KB` ([ranband-v4-poster.webp](web/public/images/ranband-v4-poster.webp)).
- Xây dựng component [HeroIntroVideo.tsx](web/src/components/public/HeroIntroVideo.tsx) và thay thế khung thẻ chờ trong phần Hero của [PublicBandShowcase.tsx](web/src/components/public/PublicBandShowcase.tsx) (cùng 4 thẻ trụ cột ngay bên dưới video): cố định tỷ lệ `16:9` (`CLS = 0`), giữ nguyên chữ `RẮN BAND` trên poster không bị che, bấm phát mở thẳng video Full HD có âm thanh trên cả Desktop và Mobile.
- Gỡ bỏ công tắc *Chế độ Nghệ sĩ ↔ Chế độ Bất ổn* ở Trang Công khai ([PublicBandShowcase.tsx](web/src/components/public/PublicBandShowcase.tsx), [TeamLeaderModal.tsx](web/src/components/public/TeamLeaderModal.tsx), [MemberStageBackdrop.tsx](web/src/components/public/MemberStageBackdrop.tsx), [theme-tokens.css](web/src/styles/theme-tokens.css)) để giữ giao diện màu cam cháy `#ff5722` mặc định gọn gàng và nhất quán.

## [2026-12-30] — Khắc phục toàn bộ 11 điểm nghẽn kiểm toán vận hành 6 tháng & Migration 005

- **Migration 005 (`20261230000000_portal_scale_and_notifications.sql`):** Thêm chỉ mục `GIN` (`idx_portal_activity_recipients`) chống rớt thông báo cá nhân, cột `profiles.activity_read_at`, RPC `public.mark_activity_read()` (giữ nguyên RLS `profiles_update_lead_only`), và mở rộng `private.record_activity()` báo cho thành viên cùng Ban khi thêm/sửa `project_docs`. Nâng `verify_portal.sql` & `tests/postgres.ps1` lên **9/9 kiểm tra**; mã Next.js tương thích ngược staged rollout.
- **Hệ thống Thông báo & Badge chưa đọc (`P1-01`, `P2-01`):** Tách truy vấn `listPersonalActivity(me)` trực tiếp trên Postgres để không bao giờ mất thông báo cá nhân sau mốc 100 log toàn nhóm; bổ sung badge số chưa đọc trên thanh bên Desktop, nút `Thêm` Mobile & menu Thông báo; tự đánh dấu đã đọc khi mở tab cá nhân (giữ highlight `Mới` trong phiên xem + nút đánh dấu thủ công).
- **Lịch hoạt động, Tổng quan & Lưu trữ dự án (`P1-02`, `P1-05`):** Mặc định *Lịch hoạt động* chỉ hiện lịch sắp tới & quá hạn (có công tắc riêng *Đã hoàn thành* sắp mới nhất trước + phân trang); rút gọn *Tổng quan* xuống 15 mục đầu kèm nút *Xem thêm*; tách lưới dự án đang hoạt động và gom dự án đã hoàn thành vào `<details>` lưu trữ trên *Tổng quan*, *Dự án* và *Trang Ban*.
- **Tìm nhanh `Ctrl+K` (`P1-03`):** Bỏ giới hạn 100 thẻ ở `/api/portal/search`, nạp phân trang tối đa **1.000 việc đang mở** giúp tìm không dấu đầy đủ sau 6+ tháng.
- **Kanban Mobile, DOM dự án nặng & A11y (`P1-04`, `P2-04`, `P2-05`, `P2-06`):** Đưa nút **`+` thêm thẻ nhanh** lên đầu mỗi cột Kanban (giữ nguyên 1 vùng cuộn cha của `@hello-pangea/dnd`); gom bộ lọc Kanban trên Mobile vào nút *Lọc* gọn; chỉ mount tab dự án đang mở (vẫn giữ bản nháp bình luận & bộ lọc Kanban + cảnh báo LiveSync); hiện số lượng `Hộp thư (N)` trên Mobile Admin; ánh xạ heading Markdown `h1→h3`, bổ sung `id`/`name` cho ô tìm kiếm và mở rộng sidebar Desktop lên `272px`.
- **Hiệu năng & Asset (`P2-02`, `P2-03`):** Chuyển `Be Vietnam Pro` & `Bricolage Grotesque` sang `next/font/google` tự đóng gói (loại bỏ CSS render-blocking `214–553 ms`); bổ sung `src/app/favicon.ico` & `src/app/icon.png` (chấm dứt lỗi `404 /favicon.ico`).

## [2026-12-29] — Điều hướng, tìm nhanh, đồng bộ Portal & Hoàn thiện 13/13 ảnh thành viên

- Tách nền ảnh **Lê Phước Lộc** (`le-phuoc-loc.webp`, `580×512`, ~41 KB — Ban Hậu cần; ghép mask BiRefNet, cắt phẳng gọn ngay trên mép chén & ly trà đá giúp thân áo đứng kín sát đáy khung không bị hụt lơ lửng, khử sạch vệt mờ phản chiếu ly trà đá ở mép áo dưới bên phải và khe khuỷu tay) — hoàn thiện **6/6** Ban Hậu cần và đủ **13/13** thành viên toàn nhóm (100%).

- Chuyển bốn góc nhìn Dashboard và ba tab dự án ngay trên trình duyệt. Giảm truy vấn lặp, thêm bộ nhớ đệm ngắn và tải trước dự án khi rê chuột hoặc dùng bàn phím.
- Thêm thanh tiến trình cam, hiệu ứng chuyển trang và khung chờ riêng từng màn hình. Khung chờ và bảng Kanban dùng cùng chiều rộng tối đa 1480 px.
- Thêm **Ctrl+K / Cmd+K** để tìm không dấu, mở Trang công khai hoặc chuyển nhanh giữa các mục. Bấm vùng tối hoặc Escape để đóng. Phím **/** đưa con trỏ vào ô tìm thẻ.
- Kiểm tra cập nhật nhóm mỗi 15 giây khi trang dự án hiển thị. Hoãn tải lại khi thành viên đang thao tác hoặc còn bản nháp.
- Thêm manifest và biểu tượng cài Portal lên màn hình chính. Giữ nguyên cookie `httpOnly`, quyền truy cập và migration 001–004.

## [2026-12-29] — Bảng Kanban kéo thả trong Portal (Trello-style) & Ảnh thành viên 12/13

- Tách nền ảnh **Tiêu Tân** (`tieu-tan.webp`, `450×640`, ~29 KB — Vocal, Ban Âm nhạc; cắt tỉ lệ từ thắt lưng lên, xử lý sạch viền bóng tay áo và vùng tóc đỉnh đầu, kiểm tra kín nền checkerboard) — hoàn thiện **8/8** Ban Âm nhạc và nâng tổng lên **12/13** thành viên (chỉ còn `Lê Phước Lộc`).
- Thêm bảng Kanban kéo thả 4 cột (`Cần làm`, `Đang làm`, `Chờ duyệt`, `Hoàn thành`), tạo thẻ nhanh ngay trong cột, lọc nhanh (tìm kiếm / Việc của tôi / người phụ trách / loại việc) và chuyển đổi qua lại sang chế độ Danh sách. Tách `Tài liệu` và `Thảo luận` thành tab riêng để bảng Kanban rộng thoáng; Dashboard hiển thị chip tiến độ từng việc.
- Áp dụng Migration 004 (`task_kanban_columns`) lên Production Supabase (xác nhận 8/8 checks `verify_portal.sql` + Security Advisors sạch): chuyển dữ liệu cũ, đồng bộ 2 chiều `status <-> is_done`, và lưu thứ tự thẻ nguyên tử qua RPC `move_project_task` theo quyền Ban. Cập nhật unit test (16/16), kiểm thử SQL và tài liệu.

## [2026-12-29] — Triển khai Portal trên điện thoại & Cập nhật ảnh tách nền thành viên

- Rà soát & đồng bộ toàn kho tài liệu + kiểm thử theo Migration 003: cập nhật [verify_portal.sql](web/supabase/verify_portal.sql) (chữ ký 9 tham số `save_portal_member`, kiểm tra 5 cột 002+003, `private.next_member_code()` và hợp lệ MSTV), bổ sung test migration 003 vào [portal.sql](web/tests/portal.sql), [postgres.ps1](web/tests/postgres.ps1) và [seed.test.ts](web/tests/seed.test.ts); cập nhật hướng dẫn migration 003 trong `web/README.md`, đồng bộ `context/` (`README.md`, `band-profile.md`, `brand-assets.md`, `web-design-plan.md`, `web-and-portal-vision.md`), đồng bộ `LS-TET2027` vào `content/calendar.md` và cập nhật Ban Truyền thông trong `channels/page-management.md`.
- Đồng bộ toàn bộ giao diện **Cổng nội bộ (`/portal`)** sang đúng ngôn ngữ thiết kế **Poster Indie / Zine** của Landing Page (`theme-tokens.css`, `portal.css`, `LoginForm`, `ChangePasswordForm`, `PortalShell`, `ProjectCard`, `AdminPanelClient`, `ProjectWorkspaceClient`, trang Tổng quan, Các Ban & màn hình tải): nền giấy kem chấm bi `#fffdf7`, màu chủ đạo Cam cháy `#ff5722`, tab/điểm nhấn Vàng sticker `#facc15`, viền mực đen `2px` + bóng cứng gọn gàng, đồng bộ logo `Rắn Band` và đồng bộ mã màu 3 Ban trên database (`#fb7185` Hồng Truyền thông • `#38bdf8` Xanh trời Âm nhạc • `#34d399` Xanh bạc hà Hậu cần) trong khi vẫn giữ nguyên trải nghiệm đọc tài liệu thoải mái và tối ưu mobile.
- Xây dựng hệ thống **Mã số thành viên (MSTV: `RB0001`–`RB0013`)** & **cơ chế đổi mật khẩu bắt buộc lần đầu** (migration `20261229100000_member_codes_and_passwords.sql`, `/portal/change-password`, `LoginForm`, `PortalShell`, `AdminPanelClient`):
  - Gộp `RB0001` với tài khoản Lead `quanganh` (đăng nhập được bằng cả `RB0001` lẫn `quanganh`, giữ nguyên mật khẩu Lead).
  - Dọn sạch 11 tài khoản mẫu cũ trên Production Supabase và tái cấu trúc đủ **12 tài khoản thành viên thật (`RB0002`–`RB0013`)** xếp theo thứ tự A→Z theo Tên, phân đúng 3 Ban + 3 Trưởng Ban + kiêm nhiệm, kèm mật khẩu tạm ngẫu nhiên riêng từng người.
  - Bắt buộc tự đặt mật khẩu riêng (tối thiểu 8 ký tự) ngay khi đăng nhập lần đầu (hoặc sau khi Lead đặt lại mật khẩu), chặn sửa dữ liệu ở cả layout, Server Action lẫn RLS cho đến khi hoàn tất; thêm nút tự đổi mật khẩu ngay trong thanh tài khoản Portal và hiển thị badge `Chờ đổi MK lần đầu` cho Lead theo dõi.
- Tối ưu tốc độ tải ảnh trong các Ban (`PublicBandShowcase.tsx`, `TeamLeaderModal.tsx`, `next.config.ts`, `globals.css`): nén lại toàn bộ 11 ảnh tách nền WebP theo chuẩn Retina 640px giúp giảm **69% dung lượng** (từ **1,213 KB xuống 372 KB**), bổ sung cơ chế preload + decode ngầm khi rê chuột/rảnh tay, bật `Cache-Control` CDN dài hạn cho `/images/members/*`, và tạm dừng hoạt ảnh SVG nền trang chủ khi popup đang mở.
- Tách nền ảnh **Hồ Chí Dũng** (`ho-chi-dung.webp` — Vocal, Ban Âm nhạc; khóa kín alpha phần áo sơ mi sọc và bàn tay giơ ngón cái, dọn sạch lá cây viền ngón tay và viền trời ở tóc, kiểm tra kín nền checkerboard) — nâng tổng lên **11/13** thành viên.
- Thiết kế riêng hậu cảnh sân khấu cho **Leader** (`MemberStageBackdrop.tsx`) theo chủ đề **Hệ thống quản lý & Vương miện** (Vương miện vàng đính 3 viên ngọc màu 3 Ban, cửa sổ Dashboard phân tích dữ liệu Data Analysis, huy hiệu sơ đồ điều phối 3 Ban và đường mạch kết nối — tách biệt hoàn toàn với cây Guitar dành riêng cho Ban Âm nhạc).
- Tách nền ảnh **Tuấn Kiệt** (`tuan-kiet.webp` — Guitar, Ban Âm nhạc & Ban Hậu cần; cắt tỉ lệ từ bụng lên, dọn sạch viền người đứng cạnh) — nâng tổng lên **10/13** thành viên.
- Tách nền ảnh **Nguyễn Đông** (`nguyen-dong.webp` — Vocal, Ban Âm nhạc; loại bỏ cánh tay người đứng cạnh, bóng tối & ngôi sao nền đỏ, giữ trọn mũ tai cún bông).
- Tách nền và gắn đồng bộ ảnh **Đậu Đình Hải** (`dau-dinh-hai.webp` — Cajon / Truyền thông / Hậu cần) cho cả 3 Ban — hoàn thiện **4/4** ảnh Ban Truyền thông.
- Phục hồi độ nét HD và tách nền ảnh **Thiên** (`thien.webp` — Organ, Ban Âm nhạc; giữ nguyên 100% nét mặt, kính, biểu cảm và áo, loại bỏ bóng bay/ruy băng nền).
- Đã triển khai giao diện mobile và migration 002 trên production. Portal hỗ trợ lịch hoạt động, giao việc, hoàn tác, lịch sử tài liệu và thông báo trong nhóm.
- Đã tắt đăng ký tự do và cấu hình khóa quản trị ở phía máy chủ trên Vercel Production.
- Đã thử cấp tài khoản, phân Ban và đổi mật khẩu qua trang Lead bằng tài khoản tạm. Đăng nhập thành công với mật khẩu mới và xác nhận mật khẩu cũ bị từ chối. Đã dọn dữ liệu thử.

## [2026-12-28] — Hoàn thiện Đội hình 13 Thành viên, Ảnh tách nền & Giao diện Poster Indie

### 1. Nhân sự, Cơ cấu 3 Ban & Nhạc cụ (`context/`, `web/src/config/band-data.ts`)
- Chốt danh sách thật **13 thành viên** (1 Leader + 3 Ban, có thành viên kiêm nhiệm giữa các Ban):
  - **Leader:** **Đậu Đình Quang Anh** (IT — Data Analysis, 5 dấu mốc hoạt động tại Trường ĐH CNTT – ĐHQG-HCM (UIT), thông tin liên hệ chính thức).
  - **Ban Truyền thông (4):** **Đậu Thị Thanh Mai** *(Trưởng Ban)*, **Đậu Đình Hải** *(kiêm Hậu cần & Cajon)*, **Vũ Thiện Tâm** *(kiêm Hậu cần)*, **Phạm Yến Trinh** *(Designer)*.
  - **Ban Âm nhạc (8):** **Phan Lê Thế Sơn** *(Trưởng Ban • Guitar • kiêm Hậu cần)*, **Tuấn Kiệt** *(Guitar • kiêm Hậu cần)*, **Đậu Đình Hải** *(Cajon)*, **Thiên** *(Organ)*, và 4 Vocal: **Hồ Chí Dũng**, **Phong Phúc** *(kiêm Hậu cần)*, **Nguyễn Đông**, **Tiêu Tân**.
  - **Ban Hậu cần (6):** **Phong Phúc** *(Trưởng Ban • kiêm Vocal)* cùng **Lê Phước Lộc** và 4 thành viên kiêm nhiệm (`Đậu Đình Hải`, `Tuấn Kiệt`, `Vũ Thiện Tâm`, `Phan Lê Thế Sơn`).
- Cập nhật đồng bộ ngữ cảnh tại `AGENTS.md`, `context/roster-and-teams.md`, `context/band-profile.md`, `content/ideas-backlog.md`.

### 2. Ảnh chân dung tách nền (Đã hoàn thành 6/13 thành viên)
- Xử lý tách nền sắc nét, kiểm tra viền thủ công và tối ưu định dạng WebP trong `web/public/images/members/`:
  1. `quang-anh.webp` — **Đậu Đình Quang Anh** (Leader).
  2. `dau-thi-thanh-mai.webp` — **Đậu Thị Thanh Mai** (Trưởng Ban Truyền thông — lên thẳng mặt tiền trang chủ & Ban Truyền thông).
  3. `phan-le-the-son.webp` — **Phan Lê Thế Sơn** (Trưởng Ban Âm nhạc — lên thẳng mặt tiền trang chủ & 2 Ban; đã dọn sạch người đứng sau, đầu đàn bass nền và loa sân khấu).
  4. `pham-yen-trinh.webp` — **Phạm Yến Trinh** (Designer — Ban Truyền thông).
  5. `vu-thien-tam.webp` — **Vũ Thiện Tâm** (Ban Truyền thông & Ban Hậu cần; đã cắt viền màn hình & dọn người đứng cạnh).
  6. `phong-phuc.webp` — **Phong Phúc** (Trưởng Ban Hậu cần & Vocal Ban Âm nhạc — lên thẳng mặt tiền trang chủ & 2 Ban; đã xử lý tách tường gạch đỏ, vá kín khe tay cầm sách & viền cổ áo).

### 3. Nâng cấp Giao diện Công khai (`/`) & Trải nghiệm Popup
- **Đồng bộ 4 thẻ Poster trang chủ theo bố cục hình thoi (Diamond 3 cột):**
  - Cột giữa: `👑 LEADER` (**Đậu Đình Quang Anh**) trên — **`TRƯỞNG BAN ÂM NHẠC`** (**Phan Lê Thế Sơn**) dưới; 2 bên căn chính giữa theo chiều dọc là **`TRƯỞNG BAN TRUYỀN THÔNG`** (**Đậu Thị Thanh Mai**) và **`TRƯỞNG BAN HẬU CẦN`** (**Phong Phúc**).
  - Cả 4 thẻ có kích thước, kiểu dáng tối giản đồng đều (chỉ ảnh tách nền + nhãn chức vụ + tên, bấm vào mới mở chi tiết). Trên mobile tự xếp dọc đúng thứ tự `Leader → Truyền thông → Âm nhạc → Hậu cần`.
- **Sân khấu hiệu ứng hoạt ảnh theo từng Ban (`MemberStageBackdrop.tsx`):**
  - Vòng hào quang tỏa sáng, đĩa Vinyl đồng tâm, tia Sunburst & vòng chữ tròn Poster Indie xoay chậm, nốt nhạc lấp lánh (tôn trọng `prefers-reduced-motion`).
  - Đạo cụ minh họa chéo sau lưng đặc trưng từng Ban: **Guitar Acoustic** (Leader & Ban Âm nhạc), **Dải phim 35mm + Clapperboard + Máy quay cổ điển** (Ban Truyền thông), **Đường hành trình + Ghim Đồng Nai + La bàn** (Ban Hậu cần).
- **Popup hồ sơ & Ban rộng thoáng (`TeamLeaderModal.tsx`, `SuggestionModal.tsx`, `globals.css`):**
  - Mở rộng ngang lên `max-w-5xl` (popup Ban / Hồ sơ) và `max-w-2xl` (popup Gửi kèo); lưới thành viên 3 cột; mốc kinh nghiệm CLB dàn 2 cột.
  - Đồng bộ khung **Hành trình & Kinh nghiệm hoạt động CLB** trên mọi hồ sơ thành viên (hiện `Đang cập nhật` khi chưa có dữ liệu).
  - Loại bỏ 2 thanh chỉ số vui (`Năng lượng sân khấu` / `Độ hài hước`) và các thẻ gạch đầu dòng thừa trong modal Ban.
  - Khóa cuộn trang nền phía sau khi popup đang mở (`overflow: hidden` + `overscroll-behavior: contain` + `scrollbar-gutter: stable`).
- **Nội dung Hoạt động & Cộng đồng:**
  - Cập nhật **Live Session Tết 2027** (`3 bài hát` • trạng thái **`Đang tiến hành`**) là dự án đang chạy thực tế duy nhất.
  - Rút gọn tab **Review Đồng Nai** và mục **Dự án Thiện nguyện Rắn Band** thành trạng thái gọn **Coming Soon**.

### 4. Hạ tầng, Hiệu năng & Hệ thống Cổng Nội bộ (`/portal`)
- Khởi tạo kiến trúc repo AI-ready (`AGENTS.md`, `context/`, `channels/`, `content/`, `video-studio/`, `operations/`, `assets/`).
- Xây dựng & deploy ứng dụng **Next.js 16 + Tailwind v4 + Supabase PostgreSQL RLS** tại Vercel (`https://ranband-manager.vercel.app`, region `sin1`).
- Thiết kế Cổng quản lý nội bộ `/portal` phân quyền theo Ban (đọc/comment chéo toàn nhóm, chỉ thành viên trong Ban hoặc Lead được sửa) — kiểm thử thực tế 0 cảnh báo Supabase Security Advisor.
- Tối ưu tốc độ mở `/portal/login` xuống ~32ms (prerender Static trên Edge CDN, tách khỏi `proxy.ts`, truy vấn song song + `loading.tsx`).

---

## Việc đang chờ cập nhật tiếp
- [x] Hoàn thiện đủ **13/13** ảnh chân dung tách nền thành viên (Leader + 3 Ban: Truyền thông 4/4, Âm nhạc 8/8, Hậu cần 6/6).
- [ ] Thu thập phiếu thông tin thành viên (biệt danh, công việc/ngành học, giới thiệu 2 chế độ Nghệ sĩ/Bất ổn, câu cửa miệng, dấu mốc CLB) để cập nhật hồ sơ chi tiết và cấp tài khoản thật trên `/portal`.
- [ ] Bổ sung Logo Rắn Band (từ Designer Phạm Yến Trinh), bảng màu chính thức & link Fanpage Facebook / TikTok Rắn Band.
- [ ] Trước khi mở `/portal` cho cả nhóm, rà soát tài khoản và phân Ban theo danh sách đã chốt. Đổi mật khẩu mặc định nếu còn sử dụng.
