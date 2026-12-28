-- 錄音保留期限改成：人選結果出來（不通過或錄取）後再保留 7 天。在 Supabase SQL Editor 執行，可重複執行。
-- 要先跑過 audio.sql。和新版網頁一起上線（舊版網頁不會蓋 doneAt，錄音會一直留著）。
-- 沒有任何候選人指到的檔案（換檔、永久刪除後的殘檔）仍是上傳滿 7 天刪。

create or replace function public.audio_expired(p text, made timestamptz) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select coalesce(to_timestamp(greatest((data->'call'->'audio'->>'doneAt')::numeric,
                                           (data->'call'->'audio'->>'at')::numeric) / 1000) <= now() - interval '7 days'
                     and data->'call'->'audio'->>'doneAt' is not null, false)
       from public.candidates where data->'call'->'audio'->>'path' = p limit 1),
    made <= now() - interval '7 days')
$$;
revoke all on function public.audio_expired(text, timestamptz) from public;
grant execute on function public.audio_expired(text, timestamptz) to anon, authenticated;

drop policy if exists call_audio_select on storage.objects;
create policy call_audio_select on storage.objects for select to authenticated
  using (bucket_id = 'call-audio' and not public.audio_expired(name, created_at)
         and (public.can_hear() or (owner_id = (select auth.uid()::text) and public.is_staff())));

drop policy if exists call_audio_purge_select on storage.objects;
create policy call_audio_purge_select on storage.objects for select to anon, authenticated
  using (bucket_id = 'call-audio' and public.audio_expired(name, created_at) and public.audio_deleting());

drop policy if exists call_audio_purge_delete on storage.objects;
create policy call_audio_purge_delete on storage.objects for delete to anon, authenticated
  using (bucket_id = 'call-audio' and public.audio_expired(name, created_at));

create or replace function public.expired_audio() returns setof text
language sql stable security definer set search_path = public as $$
  select name from storage.objects where bucket_id = 'call-audio' and public.audio_expired(name, created_at) order by created_at limit 200
$$;

notify pgrst, 'reload schema';
