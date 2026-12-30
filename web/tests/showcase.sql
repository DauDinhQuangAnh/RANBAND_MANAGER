-- Disposable database only. Run after tests/portal.sql, which creates the mock auth roles.
update public.profiles set display_name='Đậu Đình Quang Anh' where member_code='RB0001';
update public.profiles set display_name='Hồ Chí Dũng', is_active=true, must_change_password=false where member_code='RB0002';
\ir ../supabase/migrations/20261230014021_member_showcases.sql
\ir ../supabase/migrations/20261230014021_member_showcases.sql
do $$ begin
  assert (select count(*) from public.member_showcases)=2;
  assert not has_column_privilege('anon','public.member_showcases','owner_id','select');
  assert not has_column_privilege('anon','public.member_showcases','content','update');
  assert not has_column_privilege('authenticated','public.member_showcases','slug','update');
  assert not has_column_privilege('authenticated','public.member_showcases','owner_id','update');
  assert not has_table_privilege('authenticated','public.member_showcases','insert');
end $$;
select set_config('app.testuser',id::text,false) from public.profiles where member_code='RB0002';
set role authenticated;
do $$ declare n int; begin
  assert (select count(*) from public.member_showcases)=1;
  update public.member_showcases set content='{"bioSerious":"test"}' where slug='quang-anh';
  get diagnostics n=row_count;
  assert n=0;
  update public.member_showcases set content='{"bioSerious":"test"}' where slug='an-chi-dung';
  get diagnostics n=row_count;
  assert n=1;
  begin
    update public.member_showcases set content='{"bioSerious":"test","roleTitle":"Lead"}';
    raise exception 'Protected fields accepted';
  exception when check_violation then null;
  end;
end $$;
reset role;
set role anon;
do $$ begin
  assert (select count(slug) from public.member_showcases)=1;
  assert (select content->>'bioSerious' from public.member_showcases where slug='an-chi-dung')='test';
end $$;
reset role;
update public.profiles set must_change_password=true where member_code='RB0002';
set role authenticated;
do $$ begin
  assert not exists(select 1 from public.member_showcases);
end $$;
reset role;
update public.profiles set must_change_password=false, is_active=false where member_code='RB0002';
set role anon;
do $$ begin
  assert (select count(slug) from public.member_showcases)=0;
end $$;
reset role;
update public.profiles set is_active=true where member_code='RB0002';
set role authenticated;
update public.member_showcases set content=null;
reset role;
set role anon;
do $$ begin
  assert (select count(slug) from public.member_showcases)=0;
end $$;
reset role;
