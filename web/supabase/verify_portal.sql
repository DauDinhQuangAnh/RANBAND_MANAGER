-- Read-only rollout checks for Rắn Band (migrations 001–005). No member details or credentials.
with required_tables(name) as (
  values ('teams'), ('profiles'), ('team_members'), ('projects'), ('project_tasks'),
         ('project_docs'), ('project_comments'), ('public_suggestions'),
         ('doc_revisions'), ('portal_activity')
), required_columns(rel, col) as (
  values ('projects','work_code'), ('project_tasks','kind'), ('project_comments','reply_to'),
         ('profiles','member_code'), ('profiles','must_change_password'),
         ('profiles','activity_read_at'),
         ('project_tasks','status'), ('project_tasks','description')
), required_triggers(rel, name) as (
  values ('project_tasks','validate_task'), ('projects','validate_project'),
         ('project_docs','archive_doc'), ('projects','project_activity'),
         ('project_tasks','task_activity'), ('project_docs','doc_activity'),
         ('project_comments','comment_activity')
), member_rpc as (
  select to_regprocedure('public.save_portal_member(uuid,text,text,text,uuid[],uuid[],text,text,boolean)') as id
), next_code_fn as (
  select to_regprocedure('private.next_member_code()') as id
), kanban_rpc as (
  select to_regprocedure('public.move_project_task(uuid,uuid,text,integer)') as id
), activity_read_rpc as (
  select to_regprocedure('public.mark_activity_read()') as id
)
select
  (select count(*) from required_tables r
   join pg_class c on c.oid=to_regclass('public.'||r.name)
   where c.relrowsecurity and c.relkind='r'
     and not has_table_privilege('anon', c.oid, 'SELECT')
     and has_table_privilege('authenticated', c.oid, 'SELECT')) = 10 as protected_tables,
  (select count(*) from required_columns r
   join information_schema.columns c on c.table_schema='public'
     and c.table_name=r.rel and c.column_name=r.col) = 8 as workflow_columns,
  (select count(*) from required_triggers r
   join pg_trigger t on t.tgrelid=to_regclass('public.'||r.rel)
     and t.tgname=r.name and t.tgenabled in ('O','A')) = 7 as workflow_triggers,
  (select id is not null and has_function_privilege('authenticated', id, 'EXECUTE')
     and not has_function_privilege('anon', id, 'EXECUTE') from member_rpc) as member_rpc_ready,
  (select id is not null and has_function_privilege('authenticated', id, 'EXECUTE')
     and not has_function_privilege('anon', id, 'EXECUTE') from next_code_fn)
     and not exists (
       select 1 from public.profiles
       where member_code is null or member_code !~ '^RB[0-9]{4}$'
     ) as member_codes_ready,
  (select count(*) from public.teams where slug in ('truyen-thong','am-nhac','hau-can')) = 3 as teams_ready,
  exists(select 1 from public.profiles where system_role='lead' and is_active and member_code='RB0001') as active_lead,
  (select id is not null and has_function_privilege('authenticated', id, 'EXECUTE')
     and not has_function_privilege('anon', id, 'EXECUTE')
     and exists (select from pg_proc p where p.oid = k.id and not p.prosecdef)
   from kanban_rpc k) as kanban_rpc_ready,
  (select id is not null and has_function_privilege('authenticated', id, 'EXECUTE')
     and not has_function_privilege('anon', id, 'EXECUTE')
   from activity_read_rpc)
     and exists (
       select 1 from pg_indexes
       where schemaname = 'public'
         and tablename = 'portal_activity'
         and indexname = 'idx_portal_activity_recipients'
     ) as activity_ready;
