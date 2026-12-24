-- 特力屋ATS｜聊天室（Supabase SQL Editor 貼上整份 → Run，可重複執行；需先跑過 schema.sql）
-- 群組：all＝全部成員；intern＝實習生（profiles.role = 'hr'，電話班＋訊息班），主管／總監／管理員讀不到。
create table if not exists public.chat (
  id text primary key,
  room text not null check (room in ('all','intern')),
  uid uuid not null default auth.uid(),
  body text not null check (char_length(body) between 1 and 2000),
  at timestamptz not null default now()
);
create index if not exists chat_room_at on public.chat (room, at desc);

create or replace function public.can_chat(r text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.active and (r = 'all' or (r = 'intern' and p.role = 'hr')))
$$;
revoke all on function public.can_chat(text) from public;
grant execute on function public.can_chat(text) to authenticated;

alter table public.chat enable row level security;
drop policy if exists chat_sel on public.chat;
drop policy if exists chat_ins on public.chat;
drop policy if exists chat_del on public.chat;
create policy chat_sel on public.chat for select to authenticated using (public.can_chat(room));
create policy chat_ins on public.chat for insert to authenticated with check (uid = auth.uid() and public.can_chat(room));
create policy chat_del on public.chat for delete to authenticated using (uid = auth.uid() and public.can_chat(room));
-- 發言者與時間由資料庫填，網頁端不能冒名；留言不能修改，只能刪自己的
revoke all on public.chat from anon, authenticated;
grant select, delete on public.chat to authenticated;
grant insert (id, room, body) on public.chat to authenticated;

do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='chat') then
    alter publication supabase_realtime add table public.chat;
  end if;
end $$;
notify pgrst, 'reload schema';
