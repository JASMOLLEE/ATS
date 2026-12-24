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

grant insert, select on public.ai_usage to authenticated;
revoke all on public.ai_usage from anon;
notify pgrst, 'reload schema';
