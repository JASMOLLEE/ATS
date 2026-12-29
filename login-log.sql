-- 登入紀錄：每次使用一列（登入、最後使用、登出）。在 Supabase SQL Editor 執行，可重複執行。
-- 要先跑過 schema.sql、admin.sql。時間一律用資料庫的時間；前端只能透過下面三個函式寫入，不能改或刪。
-- 能看的人：主管、管理員。只記帳號與時間，不記 IP、裝置或任何內容。

create table if not exists public.login_sessions (
  id bigint generated always as identity primary key,
  uid uuid not null default auth.uid(),
  login_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  logout_at timestamptz
);
create index if not exists login_sessions_at on public.login_sessions (login_at desc);
alter table public.login_sessions enable row level security;
revoke all on public.login_sessions from anon, authenticated;
grant select on public.login_sessions to authenticated;

drop policy if exists login_sessions_sel on public.login_sessions;
create policy login_sessions_sel on public.login_sessions for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.active and p.role in ('mgr','adm')));

create or replace function public.session_start() returns bigint
language plpgsql security definer set search_path = public as $$
declare n bigint;
begin
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.active) then raise exception 'not allowed'; end if;
  insert into public.login_sessions (uid) values (auth.uid()) returning id into n;
  return n;
end $$;

create or replace function public.session_ping(p bigint) returns void
language sql security definer set search_path = public as $$
  update public.login_sessions set last_at = now() where id = p and uid = auth.uid() and logout_at is null
$$;

create or replace function public.session_end(p bigint) returns void
language sql security definer set search_path = public as $$
  update public.login_sessions set last_at = now(), logout_at = now() where id = p and uid = auth.uid() and logout_at is null
$$;

revoke all on function public.session_start(), public.session_ping(bigint), public.session_end(bigint) from public, anon;
grant execute on function public.session_start(), public.session_ping(bigint), public.session_end(bigint) to authenticated;

notify pgrst, 'reload schema';
