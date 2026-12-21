-- 特力屋ATS｜Supabase 資料表與權限
-- 用法：Supabase 後台 → SQL Editor → 貼上全部 → Run。可重複執行。

-- 1. 使用者角色（每個登入帳號一列）
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  role text not null default 'hr' check (role in ('hr','mgr','dir')),   -- hr = HR，mgr = 店長，dir = 總監（唯讀儀表板）
  base text not null default 'phone' check (base in ('phone','msg')), -- HR 預設班別：電話班／訊息班
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('hr','mgr','dir'));

-- 2. 系統資料：四張表結構相同（id + JSON 內容）
create table if not exists public.candidates (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
create table if not exists public.duty (       -- 電話班排班（每人每半小時一列）
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
create table if not exists public.outreach (   -- 訊息班發送登記
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
create table if not exists public.offers (    -- 面試時段邀約（應徵者用連結選時間）
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
create table if not exists public.msgs (      -- 給總監的訊息
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
create table if not exists public.app_kv (     -- 設定：題庫、腳本、狀態清單、訊息範本
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);

-- 3. 只有「有啟用角色」的登入者才能讀寫
create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.active)
$$;
revoke all on function public.is_member() from public;
grant execute on function public.is_member() to authenticated;

create or replace function public.touch() returns trigger language plpgsql as $$
begin new.updated_at = now(); new.updated_by = auth.uid(); return new; end $$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.active and p.role in ('hr','mgr'))
$$;
revoke all on function public.is_staff() from public;
grant execute on function public.is_staff() to authenticated;

-- HR／店長可讀寫；總監只能讀
do $$
declare t text;
begin
  foreach t in array array['candidates','duty','outreach','app_kv','offers'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists member_all on public.%I', t);
    execute format('drop policy if exists member_read on public.%I', t);
    execute format('drop policy if exists staff_write on public.%I', t);
    execute format('create policy member_read on public.%I for select to authenticated using (public.is_member())', t);
    execute format('create policy staff_write on public.%I for all to authenticated using (public.is_staff()) with check (public.is_staff())', t);
    execute format('drop trigger if exists touch on public.%I', t);
    execute format('create trigger touch before insert or update on public.%I for each row execute function public.touch()', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- 給總監的訊息：所有成員可寫、可讀、可標已讀
alter table public.msgs enable row level security;
drop policy if exists member_all on public.msgs;
create policy member_all on public.msgs for all to authenticated using (public.is_member()) with check (public.is_member());
drop trigger if exists touch on public.msgs;
create trigger touch before insert or update on public.msgs for each row execute function public.touch();
revoke all on public.msgs from anon;
grant select, insert, update on public.msgs to authenticated;

-- 應徵者（未登入）只能用「連結密碼」讀取與回覆自己的那一筆邀約
create or replace function public.get_offer(tok text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('name', data->>'name','store', data->>'store','slots', data->'slots','chosen', coalesce(data->'chosen','0'::jsonb),'reply', coalesce(data->>'reply',''))
  from public.offers where id = tok
$$;
create or replace function public.answer_offer(tok text, pick bigint, note text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update public.offers set data = data || jsonb_build_object('chosen', coalesce(pick,0), 'reply', coalesce(left(note,500),''), 'answeredAt', (extract(epoch from now())*1000)::bigint)
   where id = tok and (coalesce(pick,0) = 0 or data->'slots' @> to_jsonb(pick));
  return found;
end $$;
revoke all on function public.get_offer(text) from public;
revoke all on function public.answer_offer(text, bigint, text) from public;
grant execute on function public.get_offer(text) to anon, authenticated;
grant execute on function public.answer_offer(text, bigint, text) to anon, authenticated;

alter table public.profiles enable row level security;
drop policy if exists read_profiles on public.profiles;
create policy read_profiles on public.profiles for select to authenticated using (true);
revoke all on public.profiles from anon;
grant select on public.profiles to authenticated;
-- 角色只能由管理者在後台修改（Table Editor 或下方 SQL），網頁端不能自己改。

-- 登入畫面的「選人」名單（未登入也能讀名字與登入用 Email；密碼＝團隊通關碼，由管理者統一設定）
create or replace function public.login_roster() returns table(name text, role text, email text)
language sql stable security definer set search_path = public, auth as $$
  select p.name, p.role, u.email::text from public.profiles p join auth.users u on u.id = p.id where p.active order by p.role, p.name
$$;
revoke all on function public.login_roster() from public;
grant execute on function public.login_roster() to anon, authenticated;

-- 4. 即時同步：其他人改資料時畫面自動更新
do $$
declare t text;
begin
  foreach t in array array['candidates','duty','outreach','app_kv','offers','msgs'] loop
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename=t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- 5. 新增使用者的方法
-- (1) 後台 Authentication → Users → Add user → 填 Email、密碼，勾 Auto Confirm User。
-- (2) 回到 SQL Editor 執行下面這段（改成實際的 Email、姓名、角色、班別）：
--
-- insert into public.profiles (id, name, role, base)
-- select id, '王小明', 'hr', 'phone' from auth.users where email = 'someone@example.com'
-- on conflict (id) do update set name = excluded.name, role = excluded.role, base = excluded.base, active = true;
--
-- role：'hr'（HR）、'mgr'（店長）或 'dir'（總監，唯讀儀表板＋收訊息）；base：'phone'（電話班）或 'msg'（訊息班），店長填 'phone' 即可。
-- 停用某人：update public.profiles set active = false where name = '王小明';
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

-- ===== AI 用量紀錄（同 admin2.sql）=====
-- 特力屋ATS｜AI 用量紀錄（Supabase SQL Editor 貼上整份 → Run，可重複執行；需先跑過 admin.sql）
create table if not exists public.ai_usage (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  uid uuid default auth.uid(),
  action text not null,
  model text,
  in_tokens int not null default 0,
  out_tokens int not null default 0,
  ok boolean not null default true
);
alter table public.ai_usage enable row level security;
drop policy if exists ai_usage_ins on public.ai_usage;
drop policy if exists ai_usage_sel on public.ai_usage;
create policy ai_usage_ins on public.ai_usage for insert to authenticated with check (public.is_member());
create policy ai_usage_sel on public.ai_usage for select to authenticated using (public.is_admin());
create index if not exists ai_usage_at on public.ai_usage (at desc);
