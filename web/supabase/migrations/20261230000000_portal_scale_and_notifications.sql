-- 005: Scale personal notifications with GIN index, add read-state tracking,
-- and notify active owning-team members when project documents change.
begin;

-- 1. GIN index so personal activity feeds (recipients @> ARRAY[me]) never get
-- evicted or require scanning unrelated teams' activity rows.
create index if not exists idx_portal_activity_recipients
  on public.portal_activity using gin (recipients);

-- 2. Track per-member read watermark without relaxing profiles_update_lead_only RLS.
alter table public.profiles
  add column if not exists activity_read_at timestamptz not null default now();

-- 3. Narrow SECURITY DEFINER RPC letting an active member (who has finished
-- mandatory first-login password setup) advance only their own read watermark.
create or replace function public.mark_activity_read()
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := now();
begin
  if not exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and is_active = true
      and must_change_password = false
  ) then
    raise exception 'forbidden';
  end if;

  update public.profiles
  set activity_read_at = v_now
  where id = (select auth.uid());

  return v_now;
end;
$$;

revoke all on function public.mark_activity_read() from public, anon;
grant execute on function public.mark_activity_read() to authenticated;

-- 4. Update activity trigger to also notify active owning-team members on
-- project_docs changes, while keeping Migration 004's reorder dedup intact.
create or replace function private.record_activity()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  item jsonb;
  pid uuid;
  ptitle text;
  pteam uuid;
  detail text;
  notify_ids uuid[] := '{}';
begin
  -- A reorder or rebalance should not flood the activity feed.
  if tg_table_name = 'project_tasks' and tg_op = 'UPDATE' then
    if (old.title, old.status, old.is_done, old.assignee_id, old.due_at, old.kind, old.description)
       is not distinct from
       (new.title, new.status, new.is_done, new.assignee_id, new.due_at, new.kind, new.description)
    then return null; end if;
  end if;

  if tg_op = 'DELETE' then item := to_jsonb(old); else item := to_jsonb(new); end if;
  detail := coalesce(item->>'title', '');
  if tg_table_name = 'projects' then
    ptitle := detail;
    if tg_op <> 'DELETE' then pid := (item->>'id')::uuid; end if;
    detail := item->>'status';
    notify_ids := array(
      select user_id from public.team_members where team_id = (item->>'team_id')::uuid
    );
  else
    pid := (item->>'project_id')::uuid;
    select title, team_id into ptitle, pteam from public.projects where id = pid;
    if not found then return null; end if;
    if tg_table_name = 'project_tasks' then
      notify_ids := array_remove(array[(item->>'assignee_id')::uuid], null);
      if tg_op = 'UPDATE' then
        if old.assignee_id is distinct from new.assignee_id then
          detail := 'Phân công lại · ' || detail;
          if old.assignee_id is not null then
            notify_ids := array_append(notify_ids, old.assignee_id);
          end if;
        elsif old.due_at is distinct from new.due_at then
          detail := 'Đổi hạn · ' || detail;
        end if;
        if old.status is distinct from new.status then
          detail := case new.status
            when 'todo' then 'Chuyển sang Cần làm · '
            when 'in_progress' then 'Chuyển sang Đang làm · '
            when 'review' then 'Chuyển sang Chờ duyệt · '
            when 'done' then 'Hoàn thành · '
          end || detail;
        end if;
      end if;
    elsif tg_table_name = 'project_docs' then
      notify_ids := array(
        select tm.user_id
        from public.team_members tm
        join public.profiles p on p.id = tm.user_id
        where tm.team_id = pteam and p.is_active = true
      );
    elsif tg_table_name = 'project_comments' then
      if tg_op = 'DELETE' then return null; end if;
      notify_ids := array(
        select p.id from public.profiles p
        where p.is_active and (
          p.id = (select author_id from public.project_comments where id = (item->>'reply_to')::uuid)
          or p.username in (
            select lower(m[1]) from regexp_matches(item->>'body', '@([a-zA-Z0-9_]+)', 'g') m
          )
          or lower(p.member_code) in (
            select lower(m[1]) from regexp_matches(item->>'body', '@([a-zA-Z0-9_]+)', 'g') m
          )
        )
      );
    end if;
  end if;

  insert into public.portal_activity(project_id, project_title, actor_id, entity, operation, label, recipients)
  values (pid, ptitle, auth.uid(), tg_table_name, tg_op, detail, notify_ids);
  return null;
end $$;

revoke all on function private.record_activity() from public;

commit;
