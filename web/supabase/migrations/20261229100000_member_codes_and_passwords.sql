-- ============================================================================
-- Migration 003: Mã số thành viên (MSTV: RB0001..RB9999) & Cơ chế đổi mật khẩu
-- ============================================================================

-- 1. Bổ sung cột member_code (MSTV) và must_change_password cho public.profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS member_code TEXT,
  ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT false;

-- 2. Gán MSTV cho dữ liệu hiện có (Lead luôn là RB0001; các tài khoản khác nối tiếp)
WITH ranked AS (
  SELECT
    id,
    CASE
      WHEN system_role = 'lead' OR username = 'quanganh' THEN 1
      ELSE 1 + row_number() OVER (
        PARTITION BY (system_role = 'lead' OR username = 'quanganh')
        ORDER BY created_at ASC, id ASC
      )
    END AS seq
  FROM public.profiles
  WHERE member_code IS NULL
)
UPDATE public.profiles p
SET member_code = 'RB' || lpad(r.seq::text, 4, '0')
FROM ranked r
WHERE p.id = r.id;

ALTER TABLE public.profiles
  ALTER COLUMN member_code SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiles_member_code_format_check'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_member_code_format_check
      CHECK (member_code ~ '^RB[0-9]{4}$');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiles_member_code_key'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_member_code_key UNIQUE (member_code);
  END IF;
END $$;

-- 3. Hàm sinh MSTV kế tiếp (RB0001 -> RB0014 -> ...) trong schema private
CREATE OR REPLACE FUNCTION private.next_member_code()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
  SELECT 'RB' || lpad(
    (COALESCE(MAX(substring(member_code FROM 3)::integer), 0) + 1)::text,
    4,
    '0'
  )
  FROM public.profiles
  WHERE member_code ~ '^RB[0-9]{4}$';
$$;

REVOKE ALL ON FUNCTION private.next_member_code() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.next_member_code() TO authenticated;

-- 4. Tăng cường RLS helper: tài khoản đang bị bắt đổi mật khẩu lần đầu chưa được sửa dữ liệu
CREATE OR REPLACE FUNCTION private.is_lead()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = (SELECT auth.uid())
      AND is_active = true
      AND must_change_password = false
      AND system_role = 'lead'
  );
$$;

CREATE OR REPLACE FUNCTION private.can_edit_team(target_team_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT (SELECT private.is_lead())
    OR EXISTS (
      SELECT 1
      FROM public.team_members tm
      JOIN public.profiles p ON p.id = tm.user_id
      WHERE tm.team_id = target_team_id
        AND tm.user_id = (SELECT auth.uid())
        AND p.is_active = true
        AND p.must_change_password = false
    );
$$;

-- 5. Hỗ trợ nhắc tên bằng cả @username lẫn @RB0001..@RB0013 trong thảo luận dự án
CREATE OR REPLACE FUNCTION private.record_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  item jsonb;
  pid uuid;
  ptitle text;
  detail text;
  notify_ids uuid[] := '{}';
BEGIN
  IF tg_op = 'DELETE' THEN
    item := to_jsonb(old);
  ELSE
    item := to_jsonb(new);
  END IF;

  detail := coalesce(item->>'title', '');

  IF tg_table_name = 'projects' THEN
    ptitle := detail;
    IF tg_op <> 'DELETE' THEN
      pid := (item->>'id')::uuid;
    END IF;
    detail := item->>'status';
    notify_ids := array(
      SELECT user_id FROM public.team_members WHERE team_id = (item->>'team_id')::uuid
    );
  ELSE
    pid := (item->>'project_id')::uuid;
    SELECT title INTO ptitle FROM public.projects WHERE id = pid;
    IF NOT FOUND THEN
      RETURN NULL;
    END IF;

    IF tg_table_name = 'project_tasks' THEN
      notify_ids := array_remove(array[(item->>'assignee_id')::uuid], NULL);
      IF tg_op = 'UPDATE' THEN
        IF old.assignee_id IS DISTINCT FROM new.assignee_id THEN
          detail := 'Phân công lại · ' || detail;
          IF old.assignee_id IS NOT NULL THEN
            notify_ids := array_append(notify_ids, old.assignee_id);
          END IF;
        ELSIF old.is_done <> new.is_done THEN
          detail := (CASE WHEN new.is_done THEN 'Hoàn thành · ' ELSE 'Mở lại · ' END) || detail;
        ELSIF old.due_at IS DISTINCT FROM new.due_at THEN
          detail := 'Đổi hạn · ' || detail;
        END IF;
      END IF;
    ELSIF tg_table_name = 'project_comments' THEN
      IF tg_op = 'DELETE' THEN
        RETURN NULL;
      END IF;
      notify_ids := array(
        SELECT p.id
        FROM public.profiles p
        WHERE p.is_active
          AND (
            p.id = (SELECT author_id FROM public.project_comments WHERE id = (item->>'reply_to')::uuid)
            OR p.username IN (
              SELECT lower(m[1]) FROM regexp_matches(item->>'body', '@([a-zA-Z0-9_]+)', 'g') m
            )
            OR lower(p.member_code) IN (
              SELECT lower(m[1]) FROM regexp_matches(item->>'body', '@([a-zA-Z0-9_]+)', 'g') m
            )
          )
      );
    END IF;
  END IF;

  INSERT INTO public.portal_activity(project_id, project_title, actor_id, entity, operation, label, recipients)
  VALUES (pid, ptitle, auth.uid(), tg_table_name, tg_op, detail, notify_ids);

  RETURN NULL;
END;
$$;

-- 6. Cập nhật RPC save_portal_member hỗ trợ MSTV tự động/tùy chọn & cờ bắt đổi mật khẩu lần đầu
DROP FUNCTION IF EXISTS public.save_portal_member(uuid, text, text, text, uuid[], uuid[], text);

CREATE FUNCTION public.save_portal_member(
  member_id uuid,
  full_name text,
  alias_name text,
  instrument text,
  team_ids uuid[],
  head_ids uuid[],
  new_username text DEFAULT NULL,
  new_member_code text DEFAULT NULL,
  require_password_change boolean DEFAULT NULL
)
RETURNS text
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_code text;
BEGIN
  IF NOT private.is_lead() THEN
    RAISE EXCEPTION 'lead_required';
  END IF;
  IF team_ids IS NULL OR head_ids IS NULL OR NOT head_ids <@ team_ids THEN
    RAISE EXCEPTION 'invalid_teams';
  END IF;

  PERFORM 1 FROM public.teams ORDER BY id FOR UPDATE;

  IF new_username IS NOT NULL THEN
    PERFORM 1 FROM public.profiles ORDER BY id FOR UPDATE;
    v_code := coalesce(nullif(upper(btrim(new_member_code)), ''), private.next_member_code());
    IF v_code !~ '^RB[0-9]{4}$' THEN
      RAISE EXCEPTION 'invalid_member_code';
    END IF;
    INSERT INTO public.profiles(
      id,
      username,
      member_code,
      display_name,
      nickname,
      instrument_role,
      must_change_password
    )
    VALUES (
      member_id,
      lower(btrim(new_username)),
      v_code,
      full_name,
      alias_name,
      instrument,
      coalesce(require_password_change, true)
    );
  ELSE
    IF new_member_code IS NOT NULL AND nullif(upper(btrim(new_member_code)), '') IS NOT NULL THEN
      v_code := upper(btrim(new_member_code));
      IF v_code !~ '^RB[0-9]{4}$' THEN
        RAISE EXCEPTION 'invalid_member_code';
      END IF;
      UPDATE public.profiles
      SET
        member_code = v_code,
        display_name = full_name,
        nickname = alias_name,
        instrument_role = instrument
      WHERE id = member_id;
    ELSE
      UPDATE public.profiles
      SET
        display_name = full_name,
        nickname = alias_name,
        instrument_role = instrument
      WHERE id = member_id
      RETURNING member_code INTO v_code;
    END IF;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'unknown_member';
    END IF;
  END IF;

  DELETE FROM public.team_members
  WHERE user_id = member_id
    AND NOT (team_id = ANY(team_ids));

  UPDATE public.team_members
  SET team_role = 'member'
  WHERE team_id = ANY(head_ids)
    AND user_id <> member_id
    AND team_role = 'head';

  INSERT INTO public.team_members(team_id, user_id, team_role)
  SELECT t, member_id, CASE WHEN t = ANY(head_ids) THEN 'head' ELSE 'member' END
  FROM unnest(team_ids) t
  ON CONFLICT (team_id, user_id) DO UPDATE SET team_role = excluded.team_role;

  RETURN v_code;
END;
$$;

REVOKE ALL ON FUNCTION public.save_portal_member(uuid, text, text, text, uuid[], uuid[], text, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_portal_member(uuid, text, text, text, uuid[], uuid[], text, text, boolean) TO authenticated;
