-- 特力屋ATS｜Supabase 資料表與權限
-- 用法：Supabase 後台 → SQL Editor → 貼上全部 → Run。可重複執行。

-- 1. 使用者角色（每個登入帳號一列）
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  role text not null default 'hr' check (role in ('hr','mgr')),   -- hr = HR，mgr = 店長
  base text not null default 'phone' check (base in ('phone','msg')), -- HR 預設班別：電話班／訊息班
  active boolean not null default true,
  created_at timestamptz not null default now()
);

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

do $$
declare t text;
begin
  foreach t in array array['candidates','duty','outreach','app_kv'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists member_all on public.%I', t);
    execute format('create policy member_all on public.%I for all to authenticated using (public.is_member()) with check (public.is_member())', t);
    execute format('drop trigger if exists touch on public.%I', t);
    execute format('create trigger touch before insert or update on public.%I for each row execute function public.touch()', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

alter table public.profiles enable row level security;
drop policy if exists read_profiles on public.profiles;
create policy read_profiles on public.profiles for select to authenticated using (true);
revoke all on public.profiles from anon;
grant select on public.profiles to authenticated;
-- 角色只能由管理者在後台修改（Table Editor 或下方 SQL），網頁端不能自己改。

-- 4. 即時同步：其他人改資料時畫面自動更新
do $$
declare t text;
begin
  foreach t in array array['candidates','duty','outreach','app_kv'] loop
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
-- role：'hr'（HR）或 'mgr'（店長）；base：'phone'（電話班）或 'msg'（訊息班），店長填 'phone' 即可。
-- 停用某人：update public.profiles set active = false where name = '王小明';
