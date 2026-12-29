-- Only in an isolated, empty PostgreSQL test database, before migrations.
create role anon;
create role authenticated;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select current_setting('app.testuser',true)::uuid $$;
grant usage on schema auth to authenticated;
set client_min_messages to warning;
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
 update projects set status='done' where id=p;
 begin
  update project_tasks set is_done=false where id=t;
  raise exception 'reopened under closed project';
 exception when raise_exception then if sqlerrm<>'project_closed' then raise;end if;end;
 update projects set status='in_progress' where id=p;
 begin
   insert into project_docs(project_id,title,doc_type) values(p,'Broken','link');
   raise exception 'accepted empty link';
 exception when check_violation then null;end;
 update project_docs set content_md='revision' where project_id=p;
 assert (select count(*) from doc_revisions)=2;
 -- Mention by MSTV (@RB000x) should notify target member just like @username
 select member_code into strict code3 from profiles where username='test3';
 insert into project_comments(project_id,author_id,body) values(p,auth.uid(),'@' || code3 || ' review');
 assert exists (select from portal_activity where recipients @> array[(select id from profiles where username='test3')]);
end $$;
set app.testuser='00000000-0000-0000-0000-000000000003';
do $$
declare c int;
begin
 update project_tasks set title='Wrong' where title='Next';
 get diagnostics c=row_count;
 assert c=0;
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
end $$;
-- Once password is changed (must_change_password = false), team head can edit normally
reset role;
update public.profiles set must_change_password=false where id='00000000-0000-0000-0000-000000000006';
set role authenticated;
do $$ declare c int; begin
 update projects set summary='Allowed After Password Change';
 get diagnostics c=row_count;
 assert c=1;
end $$;
set app.testuser='00000000-0000-0000-0000-000000000001';
delete from projects where id=:'pid';
do $$ begin
 assert (select count(*) from projects)=2;
 assert (select count(*) from doc_revisions)=0;
end $$;
reset role;
select 'Portal SQL tests passed';
