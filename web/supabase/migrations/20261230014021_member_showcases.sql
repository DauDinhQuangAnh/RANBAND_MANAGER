-- One permanent binding per account. Only content can be changed from the Portal.
begin;
create table if not exists public.member_showcases (
  owner_id uuid primary key references public.profiles(id) on delete cascade,
  slug text not null unique,
  content jsonb,
  updated_at timestamptz not null default now(),
  constraint showcase_fields check (content is null or (
    jsonb_typeof(content) = 'object' and octet_length(content::text) <= 32768
    and content - array['nickname','currentJob','educationLabel','bioSerious','signatureLine','vibeTags','experiences'] = '{}'::jsonb
    and jsonb_typeof(content->'bioSerious') = 'string'
    and length(btrim(coalesce(content->>'bioSerious',''))) between 1 and 1200
  ))
);
alter table public.member_showcases enable row level security;
revoke all on public.member_showcases from public, anon, authenticated;
grant select on public.member_showcases to authenticated;
grant update (content) on public.member_showcases to authenticated;
grant select (slug, content) on public.member_showcases to anon;

-- Match both identifiers once. A changed name or code must never reassign a card.
insert into public.member_showcases(owner_id,slug)
select p.id, roster.slug from public.profiles p
join (values
  ('RB0001', 'Đậu Đình Quang Anh', 'quang-anh'),
  ('RB0002', 'Hồ Chí Dũng', 'an-chi-dung'),
  ('RB0003', 'Nguyễn Đông', 'an-nguyen-dong'),
  ('RB0004', 'Đậu Đình Hải', 'tt-dinh-hai'),
  ('RB0005', 'Tuấn Kiệt', 'an-tuan-kiet'),
  ('RB0006', 'Lê Phước Lộc', 'hc-phuoc-loc'),
  ('RB0007', 'Đậu Thị Thanh Mai', 'tt-thanh-mai'),
  ('RB0008', 'Phong Phúc', 'hc-phong-phuc'),
  ('RB0009', 'Phan Lê Thế Sơn', 'an-the-son'),
  ('RB0010', 'Vũ Thiện Tâm', 'tt-thien-tam'),
  ('RB0011', 'Tiêu Tân', 'an-tieu-tan'),
  ('RB0012', 'Thiên', 'an-thien'),
  ('RB0013', 'Phạm Yến Trinh', 'tt-yen-trinh')
) as roster(code, full_name, slug)
on p.member_code = roster.code and lower(btrim(p.display_name)) = lower(roster.full_name)
on conflict do nothing;

drop trigger if exists showcase_timestamp on public.member_showcases;
create trigger showcase_timestamp before update on public.member_showcases
for each row execute function public.set_updated_at();

drop policy if exists showcase_owner on public.member_showcases;
create policy showcase_owner on public.member_showcases for all to authenticated
using (owner_id = (select auth.uid()) and exists (
  select 1 from public.profiles p where p.id = (select auth.uid())
    and p.is_active and not p.must_change_password
));

-- The visitor policy can check publication without granting access to profiles or owner IDs.
create or replace function private.published_showcase_slugs()
returns setof text language sql stable security definer set search_path = '' as $$
  select s.slug from public.member_showcases s join public.profiles p on p.id = s.owner_id
  where s.content is not null and p.is_active
$$;
revoke all on function private.published_showcase_slugs() from public, authenticated;
grant execute on function private.published_showcase_slugs() to anon;
drop policy if exists showcase_visitors on public.member_showcases;
create policy showcase_visitors on public.member_showcases for select to anon
using (slug in (select private.published_showcase_slugs()));
commit;
