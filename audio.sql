-- 電訪錄音：私有儲存空間 call-audio。在 Supabase SQL Editor 執行，可重複執行。
-- 要先跑過 schema.sql、admin.sql（要有 public.profiles、public.is_staff()）。
-- 規則：
--   上傳：實習生、主管、管理員
--   播放：主管、管理員、上傳的人，而且只限上傳後 7 天內（第 7 天起資料庫就拒絕，不靠前端）
--   刪檔：滿 7 天的檔案由每日排程（api/purge-audio.js）與登入時補刪；前端只用公開金鑰，不需要 service_role

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('call-audio', 'call-audio', false, 52428800, array['audio/*'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.can_hear() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.active and p.role in ('mgr','adm'))
$$;
revoke all on function public.can_hear() from public, anon;
grant execute on function public.can_hear() to authenticated;

-- 目前這個請求是不是「刪除檔案」。已過期的檔案只在刪除時看得到，不能拿來播放或下載
create or replace function public.audio_deleting() returns boolean
language sql stable as $$
  select regexp_replace(coalesce(current_setting('storage.operation', true), ''), '^storage\.', '') in ('object.delete', 'object.delete_many')
$$;
grant execute on function public.audio_deleting() to anon, authenticated;

drop policy if exists call_audio_insert on storage.objects;
create policy call_audio_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'call-audio' and public.is_staff());

drop policy if exists call_audio_select on storage.objects;
create policy call_audio_select on storage.objects for select to authenticated
  using (bucket_id = 'call-audio' and created_at > now() - interval '7 days'
         and (public.can_hear() or (owner_id = (select auth.uid()::text) and public.is_staff())));

drop policy if exists call_audio_delete on storage.objects;
create policy call_audio_delete on storage.objects for delete to authenticated
  using (bucket_id = 'call-audio' and (public.can_hear() or (owner_id = (select auth.uid()::text) and public.is_staff())));

drop policy if exists call_audio_purge_select on storage.objects;
create policy call_audio_purge_select on storage.objects for select to anon, authenticated
  using (bucket_id = 'call-audio' and created_at <= now() - interval '7 days' and public.audio_deleting());

drop policy if exists call_audio_purge_delete on storage.objects;
create policy call_audio_purge_delete on storage.objects for delete to anon, authenticated
  using (bucket_id = 'call-audio' and created_at <= now() - interval '7 days');

-- 列出已滿 7 天的檔名（亂數檔名，不含姓名）
create or replace function public.expired_audio() returns setof text
language sql stable security definer set search_path = public as $$
  select name from storage.objects where bucket_id = 'call-audio' and created_at <= now() - interval '7 days' order by created_at limit 200
$$;
revoke all on function public.expired_audio() from public;
grant execute on function public.expired_audio() to anon, authenticated;

notify pgrst, 'reload schema';
