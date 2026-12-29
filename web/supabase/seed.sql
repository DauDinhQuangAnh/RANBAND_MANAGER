-- ============================================================================
-- RANBAND_MANAGER — Sample Teams & Starter Projects Seed (3 Ban mẫu tạm thời)
-- Chạy sau khi đã chạy 20261228045821_init_schema_and_rls.sql.
-- Có sẵn Project cho cả 3 Ban để test phân quyền:
--   * Thành viên Ban Truyền thông: sửa Project Truyền thông; chỉ xem & comment Project Âm nhạc/Hậu cần.
--   * Thành viên Ban Âm nhạc: sửa Project Âm nhạc; chỉ xem & comment Project Truyền thông/Hậu cần.
--   * Lead Quang Anh: toàn quyền trên cả 3 Ban.
-- ============================================================================

INSERT INTO public.teams (slug, name, description, badge_color)
VALUES
  (
    'truyen-thong',
    'Ban Truyền thông',
    'Lên kịch bản, quay dựng (DJI Pocket 4 + Remotion), quản lý Fanpage & TikTok Rắn Band.',
    '#fb7185'
  ),
  (
    'am-nhac',
    'Ban Âm nhạc',
    'Chọn bài, phối khí Guitar / Cajon / Organ, chia giọng Vocal và tập luyện Live Session.',
    '#38bdf8'
  ),
  (
    'hau-can',
    'Ban Hậu cần & Sự kiện',
    'Chuẩn bị lịch họp, khảo sát địa điểm review Đồng Nai, quản lý thiết bị & định hướng Thiện nguyện.',
    '#34d399'
  )
ON CONFLICT (slug) DO NOTHING;

-- 1) Project Ban Truyền thông (đúng ví dụ của Lead Quang Anh)
WITH media_team AS (
  SELECT id FROM public.teams WHERE slug = 'truyen-thong' LIMIT 1
),
inserted_project AS (
  INSERT INTO public.projects (team_id, title, summary, status, deadline)
  SELECT
    id,
    'Project Truyền thông Giới thiệu Band (ver4)',
    'Chuỗi nội dung ra mắt Rắn Band ver4 (13 thành viên ở Đồng Nai): lập kênh TikTok mới, quay clip TR-01 giới thiệu 13 người và đồng bộ nhận diện Fanpage.',
    'in_progress',
    now() + interval '5 days'
  FROM media_team
  WHERE NOT EXISTS (
    SELECT 1 FROM public.projects WHERE title = 'Project Truyền thông Giới thiệu Band (ver4)'
  )
  RETURNING id
)
INSERT INTO public.project_tasks (project_id, title, due_at, is_done, sort_order)
SELECT id, task_title, due_at, is_done, sort_order
FROM inserted_project
CROSS JOIN (
  VALUES
    ('Chốt logo & bảng màu thương hiệu (cập nhật vào assets/brand/)', now() + interval '2 days', false, 1),
    ('Lập kênh TikTok mới cho Rắn Band (tách biệt kênh cá nhân Lead)', now() + interval '3 days', false, 2),
    ('Quay clip TR-01 giới thiệu 13 thành viên ver4 bằng DJI Pocket 4', now() + interval '4 days', false, 3),
    ('Dựng hậu kỳ + Animation thẻ tên Remotion trên ROG Strix G16', now() + interval '5 days', false, 4)
) AS t(task_title, due_at, is_done, sort_order);

WITH intro_project AS (
  SELECT id FROM public.projects WHERE title = 'Project Truyền thông Giới thiệu Band (ver4)' LIMIT 1
)
INSERT INTO public.project_docs (project_id, title, doc_type, content_md, external_url)
SELECT id, doc_title, doc_type, content_md, external_url
FROM intro_project
CROSS JOIN (
  VALUES
    (
      'Checklist nội dung ra mắt ver4',
      'note',
      E'### Mục tiêu đợt ra mắt\n- Giúp khán giả nhớ mặt cả **13 thành viên ver4** ở Đồng Nai.\n- Giữ vibe **vui vẻ, hài hước**, chơi nhạc thật.\n\n### Quy tắc bắt buộc\n- Tách biệt hoàn toàn kênh TikTok Rắn Band mới với kênh cá nhân 6k follow của Lead.\n- Trong 30 phút đầu sau khi đăng, cả 13 người vào xem hết clip và comment tung hứng tự nhiên.',
      NULL
    ),
    (
      'Tài liệu Chiến lược Content (Repo GitHub)',
      'link',
      'Tham khảo 4 trụ cột nội dung và 13 ý tưởng khởi động trong repo RANBAND_MANAGER.',
      'https://github.com/DauDinhQuangAnh/RANBAND_MANAGER/blob/main/content/strategy.md'
    )
) AS d(doc_title, doc_type, content_md, external_url)
WHERE NOT EXISTS (
  SELECT 1 FROM public.project_docs pd WHERE pd.project_id = intro_project.id AND pd.title = d.doc_title
);

-- 2) Project Ban Âm nhạc
WITH music_team AS (
  SELECT id FROM public.teams WHERE slug = 'am-nhac' LIMIT 1
),
inserted_music AS (
  INSERT INTO public.projects (team_id, title, summary, status, deadline)
  SELECT
    id,
    'Live Session #01 — Bản Mashup Ra Mắt ver4',
    'Chọn bài hát tủ cả 13 thành viên cùng hòa giọng, chốt tông Guitar/Organ/Cajon và test thu âm sạch bằng DJI Mic Mini 3.',
    'planned',
    now() + interval '12 days'
  FROM music_team
  WHERE NOT EXISTS (
    SELECT 1 FROM public.projects WHERE title = 'Live Session #01 — Bản Mashup Ra Mắt ver4'
  )
  RETURNING id
)
INSERT INTO public.project_tasks (project_id, title, due_at, is_done, sort_order)
SELECT id, task_title, due_at, is_done, sort_order
FROM inserted_music
CROSS JOIN (
  VALUES
    ('Bình chọn 2 bài hát mộc dễ nghe và chia đoạn cho các vocal', now() + interval '4 days', false, 1),
    ('Chốt hợp âm Guitar + phần đệm Organ & nhịp Cajon', now() + interval '7 days', false, 2),
    ('Test thu thử 15 giây với DJI Mic Mini 3 để cân bằng tiếng đàn và giọng', now() + interval '10 days', false, 3)
) AS t(task_title, due_at, is_done, sort_order);

-- 3) Project Ban Hậu cần & Sự kiện
WITH ops_team AS (
  SELECT id FROM public.teams WHERE slug = 'hau-can' LIMIT 1
),
inserted_ops AS (
  INSERT INTO public.projects (team_id, title, summary, status, deadline)
  SELECT
    id,
    'Khảo sát Địa điểm Review Đồng Nai — Tập 1 (RV-01)',
    'Lên danh sách 3 quán ăn vặt / cà phê sân vườn ở Đồng Nai phù hợp nhóm 13 người, xin phép quay DJI Pocket 4 gọn gàng.',
    'in_progress',
    now() + interval '6 days'
  FROM ops_team
  WHERE NOT EXISTS (
    SELECT 1 FROM public.projects WHERE title = 'Khảo sát Địa điểm Review Đồng Nai — Tập 1 (RV-01)'
  )
  RETURNING id
)
INSERT INTO public.project_tasks (project_id, title, due_at, is_done, sort_order)
SELECT id, task_title, due_at, is_done, sort_order
FROM inserted_ops
CROSS JOIN (
  VALUES
    ('Đề xuất 3 địa điểm ăn uống / cà phê chill tại Đồng Nai để cả nhóm vote', now() + interval '3 days', false, 1),
    ('Kiểm tra checklist pin DJI Pocket 4, thẻ nhớ và bông lọc gió Mic Mini 3', now() + interval '5 days', false, 2)
) AS t(task_title, due_at, is_done, sort_order);
