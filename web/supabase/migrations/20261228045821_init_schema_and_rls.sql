-- ============================================================================
-- RANBAND_MANAGER — Initial Schema, Indexes & Row Level Security (RLS)
-- Target: Supabase PostgreSQL (15+/17+)
-- Security Model:
--   * Public Signup disabled in Supabase Auth; Lead provisions 13 accounts.
--   * Active members (is_active = true) can SELECT all portal tables & COMMENT.
--   * Only members of the project's owning team OR system_role = 'lead' can
--     INSERT / UPDATE / DELETE projects, project_tasks, and project_docs.
--   * Only 'lead' can manage teams, team_members, and member profiles.
--   * Anonymous visitors on `/` can INSERT into public_suggestions only.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Non-exposed private schema for SECURITY DEFINER RLS helpers
--    (Never exposed via PostgREST Data API; avoids recursive RLS lookups.)
-- ----------------------------------------------------------------------------
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;

-- ----------------------------------------------------------------------------
-- 2. Tables (3NF, UUID PKs, TIMESTAMPTZ UTC, explicit constraints)
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 80),
  description TEXT NOT NULL DEFAULT '',
  badge_color TEXT NOT NULL DEFAULT '#2563EB' CHECK (badge_color ~ '^#[0-9A-Fa-f]{6}$'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE CHECK (username ~ '^[a-z0-9_]{3,32}$'),
  display_name TEXT NOT NULL CHECK (char_length(trim(display_name)) BETWEEN 2 AND 80),
  nickname TEXT NOT NULL DEFAULT '',
  instrument_role TEXT NOT NULL DEFAULT '',
  system_role TEXT NOT NULL DEFAULT 'member' CHECK (system_role IN ('lead', 'member')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.team_members (
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  team_role TEXT NOT NULL DEFAULT 'member' CHECK (team_role IN ('head', 'member')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (team_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) BETWEEN 2 AND 160),
  summary TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'in_progress', 'review', 'done')),
  deadline TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.project_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 200),
  assignee_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  due_at TIMESTAMPTZ,
  is_done BOOLEAN NOT NULL DEFAULT false,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.project_docs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) BETWEEN 2 AND 160),
  doc_type TEXT NOT NULL DEFAULT 'note' CHECK (doc_type IN ('note', 'link', 'script')),
  content_md TEXT NOT NULL DEFAULT '',
  external_url TEXT CHECK (
    external_url IS NULL
    OR external_url = ''
    OR external_url ~* '^https?://'
  ),
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.project_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body TEXT NOT NULL CHECK (char_length(trim(body)) BETWEEN 1 AND 2000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.public_suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL CHECK (category IN ('review_place', 'song_request', 'other')),
  sender_name TEXT NOT NULL DEFAULT 'Khán giả Rắn Band' CHECK (char_length(trim(sender_name)) BETWEEN 1 AND 80),
  content TEXT NOT NULL CHECK (char_length(trim(content)) BETWEEN 3 AND 600),
  location_hint TEXT NOT NULL DEFAULT '' CHECK (char_length(location_hint) <= 120),
  is_reviewed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3. Automatic updated_at trigger
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_project_tasks_updated_at ON public.project_tasks;
CREATE TRIGGER trg_project_tasks_updated_at
  BEFORE UPDATE ON public.project_tasks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_project_docs_updated_at ON public.project_docs;
CREATE TRIGGER trg_project_docs_updated_at
  BEFORE UPDATE ON public.project_docs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_project_comments_updated_at ON public.project_comments;
CREATE TRIGGER trg_project_comments_updated_at
  BEFORE UPDATE ON public.project_comments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Indexes (all Foreign Keys + Composite + Partial Indexes)
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_team_members_user_id
  ON public.team_members (user_id);

CREATE INDEX IF NOT EXISTS idx_projects_team_status_deadline
  ON public.projects (team_id, status, deadline);

CREATE INDEX IF NOT EXISTS idx_projects_upcoming_deadline
  ON public.projects (deadline)
  WHERE status <> 'done' AND deadline IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_projects_created_by
  ON public.projects (created_by);

CREATE INDEX IF NOT EXISTS idx_project_tasks_project_order
  ON public.project_tasks (project_id, sort_order, due_at);

CREATE INDEX IF NOT EXISTS idx_project_tasks_assignee_id
  ON public.project_tasks (assignee_id);

CREATE INDEX IF NOT EXISTS idx_project_docs_project_updated
  ON public.project_docs (project_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_project_docs_updated_by
  ON public.project_docs (updated_by);

CREATE INDEX IF NOT EXISTS idx_project_comments_project_created
  ON public.project_comments (project_id, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_project_comments_author_id
  ON public.project_comments (author_id);

CREATE INDEX IF NOT EXISTS idx_public_suggestions_created_at
  ON public.public_suggestions (created_at DESC);

-- ----------------------------------------------------------------------------
-- 5. Private RLS Helper Functions (non-exposed schema, pinned search_path)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION private.is_active_member()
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
  );
$$;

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
    );
$$;

CREATE OR REPLACE FUNCTION private.can_edit_project(target_project_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.projects pr
    WHERE pr.id = target_project_id
      AND private.can_edit_team(pr.team_id)
  );
$$;

REVOKE ALL ON FUNCTION private.is_active_member() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_lead() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.can_edit_team(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION private.can_edit_project(UUID) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION private.is_active_member() TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_lead() TO authenticated;
GRANT EXECUTE ON FUNCTION private.can_edit_team(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION private.can_edit_project(UUID) TO authenticated;

-- ----------------------------------------------------------------------------
-- 6. Enable RLS & Explicit Least-Privilege Grants on EVERY Public Table
-- ----------------------------------------------------------------------------
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_docs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.public_suggestions ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.teams FROM anon, authenticated;
REVOKE ALL ON TABLE public.profiles FROM anon, authenticated;
REVOKE ALL ON TABLE public.team_members FROM anon, authenticated;
REVOKE ALL ON TABLE public.projects FROM anon, authenticated;
REVOKE ALL ON TABLE public.project_tasks FROM anon, authenticated;
REVOKE ALL ON TABLE public.project_docs FROM anon, authenticated;
REVOKE ALL ON TABLE public.project_comments FROM anon, authenticated;
REVOKE ALL ON TABLE public.public_suggestions FROM anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.teams TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.team_members TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.projects TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.project_tasks TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.project_docs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.project_comments TO authenticated;
GRANT INSERT ON TABLE public.public_suggestions TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON TABLE public.public_suggestions TO authenticated;

-- ----------------------------------------------------------------------------
-- 7. Row Level Security Policies (separate per operation)
-- ----------------------------------------------------------------------------

-- TEAMS
CREATE POLICY teams_select_active_members ON public.teams
  FOR SELECT TO authenticated
  USING ((SELECT private.is_active_member()));

CREATE POLICY teams_insert_lead_only ON public.teams
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_lead()));

CREATE POLICY teams_update_lead_only ON public.teams
  FOR UPDATE TO authenticated
  USING ((SELECT private.is_lead()))
  WITH CHECK ((SELECT private.is_lead()));

CREATE POLICY teams_delete_lead_only ON public.teams
  FOR DELETE TO authenticated
  USING ((SELECT private.is_lead()));

-- PROFILES
CREATE POLICY profiles_select_active_members ON public.profiles
  FOR SELECT TO authenticated
  USING ((SELECT private.is_active_member()) OR id = (SELECT auth.uid()));

CREATE POLICY profiles_insert_lead_only ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_lead()));

CREATE POLICY profiles_update_lead_only ON public.profiles
  FOR UPDATE TO authenticated
  USING ((SELECT private.is_lead()))
  WITH CHECK ((SELECT private.is_lead()));

CREATE POLICY profiles_delete_lead_only ON public.profiles
  FOR DELETE TO authenticated
  USING ((SELECT private.is_lead()));

-- TEAM_MEMBERS
CREATE POLICY team_members_select_active_members ON public.team_members
  FOR SELECT TO authenticated
  USING ((SELECT private.is_active_member()));

CREATE POLICY team_members_insert_lead_only ON public.team_members
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_lead()));

CREATE POLICY team_members_update_lead_only ON public.team_members
  FOR UPDATE TO authenticated
  USING ((SELECT private.is_lead()))
  WITH CHECK ((SELECT private.is_lead()));

CREATE POLICY team_members_delete_lead_only ON public.team_members
  FOR DELETE TO authenticated
  USING ((SELECT private.is_lead()));

-- PROJECTS (all active members view; owning team or lead can mutate)
CREATE POLICY projects_select_active_members ON public.projects
  FOR SELECT TO authenticated
  USING ((SELECT private.is_active_member()));

CREATE POLICY projects_insert_owning_team ON public.projects
  FOR INSERT TO authenticated
  WITH CHECK (private.can_edit_team(team_id));

CREATE POLICY projects_update_owning_team ON public.projects
  FOR UPDATE TO authenticated
  USING (private.can_edit_team(team_id))
  WITH CHECK (private.can_edit_team(team_id));

CREATE POLICY projects_delete_owning_team ON public.projects
  FOR DELETE TO authenticated
  USING (private.can_edit_team(team_id));

-- PROJECT_TASKS (all active members view; owning team of parent project or lead can mutate)
CREATE POLICY project_tasks_select_active_members ON public.project_tasks
  FOR SELECT TO authenticated
  USING ((SELECT private.is_active_member()));

CREATE POLICY project_tasks_insert_owning_team ON public.project_tasks
  FOR INSERT TO authenticated
  WITH CHECK (private.can_edit_project(project_id));

CREATE POLICY project_tasks_update_owning_team ON public.project_tasks
  FOR UPDATE TO authenticated
  USING (private.can_edit_project(project_id))
  WITH CHECK (private.can_edit_project(project_id));

CREATE POLICY project_tasks_delete_owning_team ON public.project_tasks
  FOR DELETE TO authenticated
  USING (private.can_edit_project(project_id));

-- PROJECT_DOCS (all active members view; owning team of parent project or lead can mutate)
CREATE POLICY project_docs_select_active_members ON public.project_docs
  FOR SELECT TO authenticated
  USING ((SELECT private.is_active_member()));

CREATE POLICY project_docs_insert_owning_team ON public.project_docs
  FOR INSERT TO authenticated
  WITH CHECK (private.can_edit_project(project_id));

CREATE POLICY project_docs_update_owning_team ON public.project_docs
  FOR UPDATE TO authenticated
  USING (private.can_edit_project(project_id))
  WITH CHECK (private.can_edit_project(project_id));

CREATE POLICY project_docs_delete_owning_team ON public.project_docs
  FOR DELETE TO authenticated
  USING (private.can_edit_project(project_id));

-- PROJECT_COMMENTS (ALL active members can read & comment; author or lead can edit/delete own comment)
CREATE POLICY project_comments_select_active_members ON public.project_comments
  FOR SELECT TO authenticated
  USING ((SELECT private.is_active_member()));

CREATE POLICY project_comments_insert_active_members ON public.project_comments
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT private.is_active_member())
    AND author_id = (SELECT auth.uid())
  );

CREATE POLICY project_comments_update_own_or_lead ON public.project_comments
  FOR UPDATE TO authenticated
  USING (
    (SELECT private.is_active_member())
    AND (author_id = (SELECT auth.uid()) OR (SELECT private.is_lead()))
  )
  WITH CHECK (
    (SELECT private.is_active_member())
    AND (author_id = (SELECT auth.uid()) OR (SELECT private.is_lead()))
  );

CREATE POLICY project_comments_delete_own_or_lead ON public.project_comments
  FOR DELETE TO authenticated
  USING (
    (SELECT private.is_active_member())
    AND (author_id = (SELECT auth.uid()) OR (SELECT private.is_lead()))
  );

-- PUBLIC_SUGGESTIONS (visitors on `/` can submit; active members can read; lead can mark reviewed/delete)
CREATE POLICY public_suggestions_insert_anyone ON public.public_suggestions
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY public_suggestions_select_active_members ON public.public_suggestions
  FOR SELECT TO authenticated
  USING ((SELECT private.is_active_member()));

CREATE POLICY public_suggestions_update_lead_only ON public.public_suggestions
  FOR UPDATE TO authenticated
  USING ((SELECT private.is_lead()))
  WITH CHECK ((SELECT private.is_lead()));

CREATE POLICY public_suggestions_delete_lead_only ON public.public_suggestions
  FOR DELETE TO authenticated
  USING ((SELECT private.is_lead()));
