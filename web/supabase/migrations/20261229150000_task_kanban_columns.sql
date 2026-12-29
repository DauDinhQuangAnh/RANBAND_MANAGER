-- 004: preserve checklist completion, then let both checklist and board clients write.
begin;

-- ALTER TABLE holds the lock until commit. Run the conversion exactly once so a
-- retry cannot reset in-progress/review cards or change their current positions.
lock table public.project_tasks in access exclusive mode;
do $$
begin
  if not exists (
    select 1 from pg_attribute
    where attrelid = 'public.project_tasks'::regclass and attname = 'status' and not attisdropped
  ) then
    alter table public.project_tasks
      add column status text not null default 'todo'
        check (status in ('todo', 'in_progress', 'review', 'done')),
      add column description text not null default '' check (char_length(description) <= 2000),
      alter column sort_order type integer;

    -- Preserve timestamps and history, including legacy projects awaiting
    -- reassignment. Only suspend the three task triggers for this conversion.
    alter table public.project_tasks disable trigger validate_task;
    alter table public.project_tasks disable trigger task_activity;
    alter table public.project_tasks disable trigger trg_project_tasks_updated_at;
    with ranked as (
      select id, case when is_done then 'done' else 'todo' end as initial_status,
        row_number() over (
          partition by project_id, is_done order by sort_order, due_at nulls last, id
        ) * 1024 as position
      from public.project_tasks
    )
    update public.project_tasks t
      set status = r.initial_status, sort_order = r.position
      from ranked r where r.id = t.id;
    alter table public.project_tasks enable trigger trg_project_tasks_updated_at;
    alter table public.project_tasks enable trigger task_activity;
    alter table public.project_tasks enable trigger validate_task;

    alter table public.project_tasks add constraint project_tasks_completion_check
      check ((status = 'done') = is_done);
  end if;
end $$;

create index if not exists idx_project_tasks_kanban
  on public.project_tasks (project_id, status, sort_order, id);

create or replace function private.check_task()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  parent public.projects%rowtype;
begin
  select * into strict parent from public.projects where id = new.project_id for update;

  if tg_op = 'INSERT' then
    if new.status = 'done' or new.is_done then
      new.status := 'done';
      new.is_done := true;
    else
      new.is_done := false;
    end if;
    if new.sort_order = 0 then
      select coalesce(max(t.sort_order), 0) + 1024 into new.sort_order
      from public.project_tasks t
      where t.project_id = new.project_id and t.status = new.status;
    end if;
  else
    if old.project_id <> new.project_id then raise exception 'task_project_changed'; end if;
    if new.status is distinct from old.status then
      new.is_done := new.status = 'done';
    elsif new.is_done is distinct from old.is_done then
      new.status := case when new.is_done then 'done' else 'in_progress' end;
    end if;
    -- The detail form and the old checklist can carry the same rank into a
    -- different column. Resolve collisions without overriding a free RPC rank.
    if new.status <> old.status and new.sort_order = old.sort_order and exists (
      select 1 from public.project_tasks t
      where t.project_id = new.project_id and t.status = new.status and t.sort_order = new.sort_order
    ) then
      select max(t.sort_order) + 1024 into new.sort_order
      from public.project_tasks t
      where t.project_id = new.project_id and t.status = new.status;
    end if;
  end if;

  if not new.is_done and parent.status = 'done' then raise exception 'project_closed'; end if;
  if new.kind <> 'task' and new.due_at is null then raise exception 'schedule_required'; end if;
  if new.assignee_id is not null and not exists (
    select 1 from public.profiles p where p.id = new.assignee_id and p.is_active
    and (p.system_role = 'lead' or exists (
      select 1 from public.team_members m where m.team_id = parent.team_id and m.user_id = p.id
    ))
  ) then raise exception 'invalid_assignee'; end if;
  return new;
end $$;

create or replace function private.record_activity()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  item jsonb;
  pid uuid;
  ptitle text;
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
    select title into ptitle from public.projects where id = pid;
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

create or replace function public.move_project_task(
  p_project_id uuid, p_task_id uuid, p_target_status text, p_target_index integer
)
returns table (id uuid, status text, is_done boolean, sort_order integer, updated_at timestamptz)
language plpgsql security invoker set search_path = '' as $$
declare
  positions bigint[];
  n integer;
  idx integer;
  new_order bigint;
begin
  if not private.can_edit_project(p_project_id) then raise exception 'forbidden'; end if;
  if p_target_status is null or p_target_status not in ('todo', 'in_progress', 'review', 'done') then
    raise exception 'invalid_task_status';
  end if;

  perform 1 from public.projects p where p.id = p_project_id for update;
  if not found then raise exception 'forbidden'; end if;
  perform 1 from public.project_tasks t where t.id = p_task_id and t.project_id = p_project_id;
  if not found then raise exception 'task_not_found'; end if;

  -- The drop index is zero-based, after excluding the moving card. Use bigint
  -- for arithmetic so a midpoint or an endpoint cannot overflow an integer.
  positions := array(
    select t.sort_order::bigint from public.project_tasks t
    where t.project_id = p_project_id and t.status = p_target_status and t.id <> p_task_id
    order by t.sort_order, t.id
  );
  n := cardinality(positions);
  idx := least(greatest(p_target_index, 0), n);
  if n = 0 then
    new_order := 1024;
  elsif idx = 0 then
    new_order := positions[1] - 1024;
  elsif idx = n then
    new_order := positions[n] + 1024;
  elsif positions[idx+1] - positions[idx] >= 2 then
    new_order := (positions[idx] + positions[idx+1]) / 2;
  end if;

  -- Only rewrite neighbors when the gap is exhausted or a rank reaches
  -- an integer boundary. Leave room for the next quick-add at the tail.
  if new_order is null or new_order not between -2147483648 and 2147483647 - 1024 then
    with ranked as (
      select t.id, row_number() over (order by t.sort_order, t.id) * 1024 as position
      from public.project_tasks t
      where t.project_id = p_project_id and t.status = p_target_status and t.id <> p_task_id
    )
    update public.project_tasks t set sort_order = r.position
    from ranked r where t.id = r.id and t.sort_order <> r.position;
    new_order := case
      when idx = 0 then 0
      when idx = n then (n::bigint + 1) * 1024
      else idx::bigint * 1024 + 512
    end;
  end if;

  return query
    update public.project_tasks t
    set status = p_target_status, is_done = (p_target_status = 'done'), sort_order = new_order
    where t.id = p_task_id and t.project_id = p_project_id
    returning t.id, t.status, t.is_done, t.sort_order, t.updated_at;
  if not found then raise exception 'task_not_found'; end if;
end $$;

revoke all on function public.move_project_task(uuid,uuid,text,integer) from public, anon;
grant execute on function public.move_project_task(uuid,uuid,text,integer) to authenticated;

commit;
