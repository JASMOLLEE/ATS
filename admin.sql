-- 特力屋ATS｜管理員帳號與版本還原（Supabase SQL Editor 貼上整份 → Run，可重複執行）
-- 1) 角色新增 adm（管理員：具備主管所有功能，另可在「版本還原」頁把資料還原到先前版本）
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('hr','mgr','dir','adm'));

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.active and p.role in ('hr','mgr','adm'))
$$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.active and p.role = 'adm')
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- 2) 版本紀錄：只有管理員能讀、建立、刪除；一般成員只能透過 snap_if_due 在修改前自動存檔
create table if not exists public.snapshots (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  by_name text,
  label text not null default '自動',
  meta jsonb not null default '{}'::jsonb,
  data jsonb not null
);
alter table public.snapshots enable row level security;
drop policy if exists admin_all on public.snapshots;
create policy admin_all on public.snapshots for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke all on public.snapshots from anon;
grant select, insert, delete on public.snapshots to authenticated;

create or replace function public.snap_if_due(p jsonb, lbl text, nm text, m jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_staff() then raise exception 'not allowed'; end if;
  if exists (select 1 from public.snapshots where label like '自動%' and at > now() - interval '30 minutes') then return false; end if;
  insert into public.snapshots (by_name, label, meta, data) values (left(nm, 40), left(lbl, 40), coalesce(m, '{}'::jsonb), p);
  delete from public.snapshots where id in (select id from public.snapshots where label like '自動%' order by at desc offset 60);
  return true;
end $$;
revoke all on function public.snap_if_due(jsonb, text, text, jsonb) from public;
grant execute on function public.snap_if_due(jsonb, text, text, jsonb) to authenticated;
