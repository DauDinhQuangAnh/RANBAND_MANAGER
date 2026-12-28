-- ============================================================================
-- RANBAND_MANAGER — Sample Teams & Starter Project Seed (Draft / Placeholder)
-- Chạy sau khi đã chạy 001_init_schema_and_rls.sql.
-- Lưu ý: Đây là các Ban mẫu minh họa (sẽ đổi tên đúng theo cơ cấu Ban thực tế
-- khi Lead Quang Anh cung cấp).
-- ============================================================================

INSERT INTO public.teams (slug, name, description, badge_color)
VALUES
  (
    'truyen-thong',
    'Ban Truyền thông',
    'Lên kịch bản, quay dựng (DJI Pocket 4 + Remotion), quản lý Fanpage & TikTok Rắn Band.',
    '#EA580C'
  ),
  (
    'am-nhac',
    'Ban Âm nhạc',
    'Chọn bài, phối khí Guitar / Cajon / Organ, chia giọng Vocal và tập luyện Live Session.',
    '#2563EB'
  ),
  (
    'hau-can',
    'Ban Hậu cần & Sự kiện',
    'Chuẩn bị lịch họp, khảo sát địa điểm review Đồng Nai, quản lý thiết bị & định hướng Thiện nguyện.',
    '#059669'
  )
ON CONFLICT (slug) DO NOTHING;

-- Tạo sẵn Project mẫu minh họa theo đúng ví dụ của Lead Quang Anh:
-- "Project Truyền thông Giới thiệu Band" (thuộc Ban Truyền thông)
WITH media_team AS (
  SELECT id FROM public.teams WHERE slug = 'truyen-thong' LIMIT 1
),
inserted_project AS (
  INSERT INTO public.projects (team_id, title, summary, status, deadline)
  SELECT
    id,
    'Project Truyền thông Giới thiệu Band (ver4)',
    'Chuỗi nội dung ra mắt Rắn Band ver4 (12 thành viên ở Đồng Nai): lập kênh TikTok mới, quay clip TR-01 giới thiệu 12 người và đồng bộ nhận diện Fanpage.',
    'in_progress',
    now() + interval '10 days'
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
    ('Chốt logo & bảng màu thương hiệu (cập nhật vào assets/brand/)', now() + interval '3 days', false, 1),
    ('Lập kênh TikTok mới cho Rắn Band (tách biệt kênh cá nhân Lead)', now() + interval '4 days', false, 2),
    ('Quay clip TR-01 giới thiệu 12 thành viên ver4 bằng DJI Pocket 4', now() + interval '7 days', false, 3),
    ('Dựng hậu kỳ + Animation thẻ tên Remotion trên ROG Strix G16', now() + interval '9 days', false, 4)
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
      E'### Mục tiêu đợt ra mắt\n- Giúp khán giả nhớ mặt cả **12 thành viên ver4** ở Đồng Nai.\n- Giữ vibe **vui vẻ, hài hước**, chơi nhạc thật.\n\n### Quy tắc bắt buộc\n- Tách biệt hoàn toàn kênh TikTok Rắn Band mới với kênh cá nhân 6k follow của Lead.\n- Trong 30 phút đầu sau khi đăng, cả 12 người vào xem hết clip và comment tung hứng tự nhiên.',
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
