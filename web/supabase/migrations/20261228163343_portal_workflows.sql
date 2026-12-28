-- Apply once after 001. Keep existing projects, assignments and documents.
begin;

alter table public.projects add column work_code text
  check (work_code ~ '^[A-Z0-9][A-Z0-9_-]{0,31}$');
create index projects_work_code on public.projects(work_code) where work_code is not null;
alter table public.project_tasks add column kind text not null default 'task'
  check(kind in ('task','meeting','rehearsal','shoot','publish'));
create index tasks_open_deadline on public.project_tasks(due_at) where not is_done;

-- Lock the parent when changing a task so closing and adding open work serialize.
create function private.check_task() returns trigger language plpgsql security definer set search_path='' as $$
declare parent public.projects%rowtype;
begin
  select * into strict parent from public.projects where id=new.project_id for update;
  if tg_op='UPDATE' and old.project_id<>new.project_id then
    raise exception 'task_project_changed';
  end if;
  if not new.is_done and parent.status='done' then raise exception 'project_closed'; end if;
  if new.kind<>'task' and new.due_at is null then raise exception 'schedule_required'; end if;
  if new.assignee_id is not null and not exists (
    select 1 from public.profiles p where p.id=new.assignee_id and p.is_active
    and (p.system_role='lead' or exists (
      select 1 from public.team_members m where m.team_id=parent.team_id and m.user_id=p.id
    ))) then raise exception 'invalid_assignee'; end if;
  return new;
end $$;
create trigger validate_task before insert or update on public.project_tasks
  for each row execute function private.check_task();

create function private.check_project() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.team_id<>old.team_id then raise exception 'project_team_changed'; end if;
  if new.status='done' and exists (
    select 1 from public.project_tasks where project_id=new.id and not is_done
  ) then raise exception 'unfinished_tasks'; end if;
  return new;
end $$;
create trigger validate_project before update on public.projects
  for each row execute function private.check_project();

-- Preserve legacy incomplete records until their next edit.
alter table public.project_docs add constraint document_has_content check (
  nullif(btrim(external_url),'') is not null or
  (doc_type<>'link' and btrim(content_md)<>'')
) not valid;

create table public.doc_revisions (
  id uuid primary key default gen_random_uuid(),
  doc_id uuid not null references public.project_docs on delete cascade,
  title text not null, doc_type text not null, content_md text not null, external_url text,
  updated_by uuid references public.profiles on delete set null,
  updated_at timestamptz not null
);
create index doc_revisions_recent on public.doc_revisions(doc_id,updated_at desc);
alter table public.doc_revisions enable row level security;
revoke all on public.doc_revisions from anon,authenticated;
grant select on public.doc_revisions to authenticated;
create policy revisions_read on public.doc_revisions for select to authenticated
  using ((select private.is_active_member()));
create function private.archive_doc() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.doc_revisions(doc_id,title,doc_type,content_md,external_url,updated_by,updated_at)
  values(old.id,old.title,old.doc_type,old.content_md,old.external_url,old.updated_by,old.updated_at);
  return new;
end $$;
create trigger archive_doc before update of title,doc_type,content_md,external_url on public.project_docs
  for each row execute function private.archive_doc();

-- A reply can reference only a comment in the same project.
alter table public.project_comments add column reply_to uuid,
  add constraint project_comment_key unique(project_id,id),
  add constraint reply_in_project foreign key(project_id,reply_to)
    references public.project_comments(project_id,id) on delete set null (reply_to);
create index replies_parent on public.project_comments(project_id,reply_to);

create table public.portal_activity (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects on delete set null,
  project_title text not null,
  actor_id uuid references public.profiles on delete set null,
  entity text not null,
  operation text not null,
  label text not null,
  recipients uuid[] not null default '{}',
  created_at timestamptz not null default now()
);
create index activity_recent on public.portal_activity(created_at desc);
create index activity_project on public.portal_activity(project_id);
alter table public.portal_activity enable row level security;
revoke all on public.portal_activity from anon,authenticated;
grant select on public.portal_activity to authenticated;
create policy activity_read on public.portal_activity for select to authenticated
  using ((select private.is_active_member()));

create function private.record_activity() returns trigger language plpgsql security definer set search_path='' as $$
declare
  item jsonb;
  pid uuid;
  ptitle text;
  detail text;
  notify_ids uuid[] := '{}';
begin
  if tg_op='DELETE' then item:=to_jsonb(old); else item:=to_jsonb(new); end if;
  detail:=coalesce(item->>'title','');
  if tg_table_name='projects' then
    ptitle:=detail;
    if tg_op<>'DELETE' then pid:=(item->>'id')::uuid; end if;
    detail:=item->>'status';
    notify_ids:=array(select user_id from public.team_members where team_id=(item->>'team_id')::uuid);
  else
    pid:=(item->>'project_id')::uuid;
    select title into ptitle from public.projects where id=pid;
    if not found then return null; end if;
    if tg_table_name='project_tasks' then
      notify_ids:=array_remove(array[(item->>'assignee_id')::uuid],null);
      if tg_op='UPDATE' then
        if old.assignee_id is distinct from new.assignee_id then
          detail:='Phân công lại · '||detail;
          if old.assignee_id is not null then notify_ids:=array_append(notify_ids,old.assignee_id); end if;
        elsif old.is_done<>new.is_done then
          detail:=(case when new.is_done then 'Hoàn thành · ' else 'Mở lại · ' end)||detail;
        elsif old.due_at is distinct from new.due_at then detail:='Đổi hạn · '||detail; end if;
      end if;
    elsif tg_table_name='project_comments' then
      -- No comment body in the log, including after deletion.
      if tg_op='DELETE' then return null; end if;
      notify_ids:=array(select p.id from public.profiles p where p.is_active and
        (p.id=(select author_id from public.project_comments where id=(item->>'reply_to')::uuid)
        or p.username in (select lower(m[1]) from regexp_matches(item->>'body','@([a-zA-Z0-9_]+)','g') m)));
    end if;
  end if;
  insert into public.portal_activity(project_id,project_title,actor_id,entity,operation,label,recipients)
    values(pid,ptitle,auth.uid(),tg_table_name,tg_op,detail,notify_ids);
  return null;
end $$;
create trigger project_activity after insert or update or delete on public.projects
  for each row execute function private.record_activity();
create trigger task_activity after insert or update or delete on public.project_tasks
  for each row execute function private.record_activity();
create trigger doc_activity after insert or update or delete on public.project_docs
  for each row execute function private.record_activity();
create trigger comment_activity after insert or update of body on public.project_comments
  for each row execute function private.record_activity();

-- Save profile and team changes together. A new head replaces the former head for this Ban only.
create function public.save_portal_member(
  member_id uuid, full_name text, alias_name text, instrument text,
  team_ids uuid[], head_ids uuid[], new_username text default null
) returns void language plpgsql security invoker set search_path='' as $$
begin
  if not private.is_lead() then raise exception 'lead_required'; end if;
  if team_ids is null or head_ids is null or not head_ids <@ team_ids then raise exception 'invalid_teams'; end if;
  perform 1 from public.teams order by id for update;
  if new_username is not null then
    insert into public.profiles(id,username,display_name,nickname,instrument_role)
    values(member_id,new_username,full_name,alias_name,instrument);
  else
    update public.profiles set display_name=full_name,nickname=alias_name,instrument_role=instrument where id=member_id;
    if not found then raise exception 'unknown_member'; end if;
  end if;
  delete from public.team_members where user_id=member_id and not (team_id=any(team_ids));
  update public.team_members set team_role='member'
    where team_id=any(head_ids) and user_id<>member_id and team_role='head';
  insert into public.team_members(team_id,user_id,team_role)
    select t,member_id,case when t=any(head_ids) then 'head' else 'member' end from unnest(team_ids) t
    on conflict(team_id,user_id) do update set team_role=excluded.team_role;
end $$;
revoke all on function public.save_portal_member(uuid,text,text,text,uuid[],uuid[],text) from public,anon;
grant execute on function public.save_portal_member(uuid,text,text,text,uuid[],uuid[],text) to authenticated;
revoke all on function private.check_project(), private.check_task(), private.archive_doc(), private.record_activity() from public;
commit;
