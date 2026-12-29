-- Only in an isolated, empty PostgreSQL test database, before migrations.
create role anon;
create role authenticated;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select current_setting('app.testuser',true)::uuid $$;
grant usage on schema auth to authenticated;
set client_min_messages to warning;
set plpgsql.check_asserts = on;
\ir ../supabase/migrations/20261228045821_init_schema_and_rls.sql
\ir ../supabase/seed.sql
\ir ../supabase/migrations/20261228163343_portal_workflows.sql
insert into auth.users select ('00000000-0000-0000-0000-00000000000'||i)::uuid from generate_series(1,5) i;
insert into profiles(id,username,display_name,system_role,is_active)
select id,'test'||right(id::text,1),'Member '||right(id::text,1),case when right(id::text,1)='1' then 'lead' else 'member' end,right(id::text,1)<>'5' from auth.users;
-- Apply migration 003 onto an existing database with pre-populated profiles to verify backfill + constraints.
\ir ../supabase/migrations/20261229100000_member_codes_and_passwords.sql
do $$ begin
  assert (select member_code from public.profiles where username='test1')='RB0001';
  assert (select count(*) from public.profiles where member_code ~ '^RB[0-9]{4}$' and must_change_password=false)=5;
end $$;

-- Existing checklists include both completed and open work. Flatten old
-- positions to exercise the due-date tie breaker during the conversion.
update project_tasks set is_done = (sort_order = 1), sort_order = 1;
create temporary table legacy_tasks as
  select id, is_done, updated_at, row_number() over (
    partition by project_id, is_done order by due_at nulls last, id
  ) * 1024 as expected_order from project_tasks;
\ir ../supabase/migrations/20261229150000_task_kanban_columns.sql
do $$ begin
  assert (select count(*) from legacy_tasks) > 0;
  assert not exists (
    select from legacy_tasks l left join project_tasks t using (id)
    where t.id is null or t.sort_order <> l.expected_order or t.updated_at <> l.updated_at
      or t.status <> case when l.is_done then 'done' else 'todo' end
      or t.is_done <> l.is_done or t.description <> ''
  );
  assert (select count(*) from portal_activity) = (select count(*) from legacy_tasks);
end $$;
-- A retry must preserve custom positions, descriptions and intermediate status.
update project_tasks set status = 'review', sort_order = 77, description = 'In review'
where sort_order = 1024 and not is_done;
\ir ../supabase/migrations/20261229150000_task_kanban_columns.sql
do $$ begin
  assert (select count(*) from project_tasks
          where status='review' and sort_order=77 and description='In review') = 3;
end $$;
-- Apply migration 005 twice to verify idempotency and default read watermark.
\ir ../supabase/migrations/20261230000000_portal_scale_and_notifications.sql
\ir ../supabase/migrations/20261230000000_portal_scale_and_notifications.sql
do $$ begin
  assert (select count(*) from public.profiles where activity_read_at is not null) = 5;
end $$;
set role authenticated;
set app.testuser='00000000-0000-0000-0000-000000000001';
select id as media from teams where slug='truyen-thong' \gset
select id as music from teams where slug='am-nhac' \gset
select id as pid from projects where team_id=:'media' \gset
select save_portal_member(id,display_name,'','',array[:'media'::uuid],array[:'media'::uuid]) from profiles where username='test2';
select save_portal_member(id,display_name,'','',array[:'music'::uuid],'{}') from profiles where username='test3';
select save_portal_member(id,display_name,'','',array[:'media'::uuid,:'music'::uuid],'{}') from profiles where username='test4';
set app.testuser='00000000-0000-0000-0000-000000000002';
do $$
declare p uuid; c int; t uuid; code3 text;
begin
 select id into p from projects where team_id=(select id from teams where slug='truyen-thong');
 assert (select count(*) from projects)=3;
 update projects set work_code='LS-01';
 get diagnostics c=row_count;
 assert c=1;
 begin
   insert into project_tasks(project_id,title,assignee_id) values(p,'Other',(select id from profiles where username='test3'));
   raise exception 'accepted wrong team';
 exception when raise_exception then if sqlerrm<>'invalid_assignee' then raise; end if; end;
 insert into project_tasks(project_id,title,assignee_id) values(p,'Test',(select id from profiles where username='test4')) returning id into t;
 update project_tasks set kind='shoot',due_at=now(),title='Next' where id=t;
 assert (select kind from project_tasks where id=t)='shoot';
 begin
   update projects set status='done' where id=p;
   raise exception 'closed too early';
 exception when raise_exception then if sqlerrm<>'unfinished_tasks' then raise;end if; end;
 update project_tasks set is_done=true where project_id=p;
 assert not exists (select from project_tasks where project_id=p and status<>'done');
 assert (select count(distinct sort_order) from project_tasks where project_id=p)
      = (select count(*) from project_tasks where project_id=p);
 update projects set status='done' where id=p;
 begin
  update project_tasks set is_done=false where id=t;
  raise exception 'reopened under closed project';
 exception when raise_exception then if sqlerrm<>'project_closed' then raise;end if;end;
 begin
   perform move_project_task(p,t,'in_progress',0);
   raise exception 'moved a task out of a closed project';
 exception when raise_exception then if sqlerrm<>'project_closed' then raise; end if; end;
 assert (select is_done and status='done' from project_tasks where id=t);
 update projects set status='in_progress' where id=p;
 begin
   insert into project_docs(project_id,title,doc_type) values(p,'Broken','link');
   raise exception 'accepted empty link';
 exception when check_violation then null;end;
 update project_docs set content_md='revision' where project_id=p;
 assert (select count(*) from doc_revisions)=2;
 -- Document updates notify active members of the project's owning Ban (not unrelated teams)
 assert exists (
   select from portal_activity
   where entity='project_docs' and operation='UPDATE'
     and recipients @> array[(select id from profiles where username='test4')]
     and not (recipients @> array[(select id from profiles where username='test3')])
 );
 -- Active member can advance only their own activity_read_at watermark via RPC
 perform mark_activity_read();
 -- Mention by MSTV (@RB000x) should notify target member just like @username
 select member_code into strict code3 from profiles where username='test3';
 insert into project_comments(project_id,author_id,body) values(p,auth.uid(),'@' || code3 || ' review');
 assert exists (select from portal_activity where entity='project_comments'
                and recipients = array[(select id from profiles where username='test3')]);
end $$;

-- Same-team moves, trigger compatibility, sparse ranks and gap exhaustion.
do $$
declare
  p uuid; a uuid; b uuid; c uuid; moved record; logs int;
begin
  select project_id into strict p from project_tasks where title='Next';
  insert into project_tasks(project_id,title) values(p,'Card A') returning id into a;
  assert (select status='todo' and not is_done and sort_order=1024 from project_tasks where id=a);
  begin
    perform move_project_task(p,a,'typo',0);
    raise exception 'accepted invalid status';
  exception when raise_exception then if sqlerrm<>'invalid_task_status' then raise; end if; end;
  begin
    perform move_project_task(p,(select id from project_tasks where project_id<>p limit 1),'todo',0);
    raise exception 'accepted card from a different project';
  exception when raise_exception then if sqlerrm<>'task_not_found' then raise; end if; end;
  begin
    update project_tasks set description=repeat('X',2001) where id=a;
    raise exception 'accepted oversized description';
  exception when check_violation then null; end;
  begin
    insert into project_tasks(project_id,title,kind) values(p,'No date','shoot');
    raise exception 'accepted unscheduled shoot';
  exception when raise_exception then if sqlerrm<>'schedule_required' then raise; end if; end;

  select * into strict moved from move_project_task(p,a,'in_progress',0);
  assert moved.id=a and moved.status='in_progress' and not moved.is_done and moved.sort_order=1024;
  select * into strict moved from move_project_task(p,a,'review',0);
  assert moved.status='review' and not moved.is_done;
  assert exists (select from portal_activity where project_id=p and label='Chuyển sang Chờ duyệt · Card A');
  select * into strict moved from move_project_task(p,a,'done',999);
  assert moved.status='done' and moved.is_done and moved.updated_at is not null;
  assert exists (select from portal_activity where project_id=p and label='Hoàn thành · Card A');
  select * into strict moved from move_project_task(p,a,'in_progress',0);
  assert moved.status='in_progress' and not moved.is_done;
  update project_tasks set is_done=true where id=a;
  assert (select status='done' from project_tasks where id=a);
  update project_tasks set is_done=false where id=a;
  assert (select status='in_progress' from project_tasks where id=a);
  -- Normalize the first rank, then check quick-add appends per column.
  perform move_project_task(p,a,'in_progress',0);
  insert into project_tasks(project_id,title,status) values(p,'Card B','in_progress') returning id into b;
  insert into project_tasks(project_id,title,status) values(p,'Card C','in_progress') returning id into c;
  assert (select sort_order from project_tasks where id=b)=2048;
  assert (select sort_order from project_tasks where id=c)=3072;
  select count(*) into logs from portal_activity;
  select * into strict moved from move_project_task(p,c,'in_progress',1);
  assert moved.sort_order=1536;
  assert (select array_agg(id order by sort_order,id) from project_tasks
          where project_id=p and status='in_progress')=array[a,c,b];
  select * into strict moved from move_project_task(p,c,'in_progress',-10);
  assert moved.sort_order=0;
  select * into strict moved from move_project_task(p,c,'in_progress',999);
  assert moved.sort_order=3072;
  update project_tasks set sort_order=1025 where id=b;
  select * into strict moved from move_project_task(p,c,'in_progress',1);
  assert moved.sort_order=1536;
  assert (select array_agg(sort_order order by sort_order) from project_tasks
          where project_id=p and status='in_progress')=array[1024,1536,2048];
  assert (select count(*) from portal_activity)=logs, 'pure reorders must not emit activity';
  update project_tasks set status='done' where id=a;
  assert (select is_done from project_tasks where id=a);
  update project_tasks set status='todo' where id=a;
  assert (select not is_done from project_tasks where id=a);
  assert exists (select from portal_activity where project_id=p and label='Chuyển sang Cần làm · Card A');
end $$;
set app.testuser='00000000-0000-0000-0000-000000000003';
do $$
declare c int;
begin
 update project_tasks set title='Wrong' where title='Next';
 get diagnostics c=row_count;
 assert c=0;
 begin
   perform move_project_task(project_id,id,'review',0) from project_tasks where title='Next';
   raise exception 'cross-team move was allowed';
 exception when raise_exception then if sqlerrm<>'forbidden' then raise; end if; end;
 insert into project_comments(project_id,author_id,body,reply_to) select project_id,auth.uid(),'Feedback',id from project_comments;
 assert (select count(*) from project_comments)=2;
 delete from project_comments where author_id<>auth.uid();
 assert (select count(*) from project_comments)=2;
 begin
   perform save_portal_member(auth.uid(),'Wrong','','','{}','{}');
   raise exception 'member changed roles';
 exception when raise_exception then if sqlerrm<>'lead_required' then raise;end if;end;
end $$;
set app.testuser='00000000-0000-0000-0000-000000000004';
do $$ declare c int; begin
 update projects set summary='Multi';
 get diagnostics c=row_count;
 assert c=2;
end $$;
set app.testuser='00000000-0000-0000-0000-000000000005';
do $$ begin
 assert (select count(*) from projects)=0;
 assert (select count(*) from portal_activity)=0;
 begin
   perform mark_activity_read();
   raise exception 'inactive member marked activity read';
 exception when raise_exception then if sqlerrm<>'forbidden' then raise; end if; end;
end $$;
set app.testuser='00000000-0000-0000-0000-000000000001';
reset role;
insert into auth.users(id) values('00000000-0000-0000-0000-000000000006');
set role authenticated;
-- Reject malformed member code
do $$ begin
  perform save_portal_member('00000000-0000-0000-0000-000000000006'::uuid,'Bad Code','','','{}','{}','bad_code','BAD1',true);
  raise exception 'accepted invalid member code';
exception when raise_exception then if sqlerrm<>'invalid_member_code' then raise; end if; end $$;
-- Auto-assign next MSTV (RB0006) and default must_change_password = true
select save_portal_member('00000000-0000-0000-0000-000000000006'::uuid,'New User','','',array[:'media'::uuid],array[:'media'::uuid],'new_user');
do $$ begin
 assert (select count(*) from profiles where username='new_user' and system_role='member' and member_code='RB0006' and must_change_password=true)=1;
 assert (select count(*) from team_members where team_role='head')=1;
 assert (select team_role from team_members join profiles on user_id=id where username='test2')='member';
end $$;
-- While must_change_password = true, even team head is blocked from mutating projects by RLS
set app.testuser='00000000-0000-0000-0000-000000000006';
do $$ declare c int; begin
 update projects set summary='Blocked Before Password Change';
 get diagnostics c=row_count;
 assert c=0;
 begin
   perform move_project_task(project_id,id,'review',0) from project_tasks where title='Next';
   raise exception 'move allowed before required password change';
 exception when raise_exception then if sqlerrm<>'forbidden' then raise; end if; end;
 begin
   perform mark_activity_read();
   raise exception 'mark_activity_read allowed before required password change';
 exception when raise_exception then if sqlerrm<>'forbidden' then raise; end if; end;
end $$;
-- Once password is changed (must_change_password = false), team head can edit normally
reset role;
update public.profiles set must_change_password=false where id='00000000-0000-0000-0000-000000000006';
set role authenticated;
do $$ declare c int; begin
 update projects set summary='Allowed After Password Change';
 get diagnostics c=row_count;
 assert c=1;
 perform mark_activity_read();
 perform move_project_task(project_id,id,'review',0) from project_tasks where title='Next';
 assert (select status='review' from project_tasks where title='Next');
end $$;
set app.testuser='00000000-0000-0000-0000-000000000001';
delete from projects where id=:'pid';
do $$ begin
 assert (select count(*) from projects)=2;
 assert (select count(*) from doc_revisions)=0;
end $$;
reset role;
select 'Portal SQL tests passed';
