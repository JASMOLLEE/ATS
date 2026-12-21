-- 特力屋ATS｜預設測試帳號（Supabase SQL Editor 貼上整份 → Run，可重複執行）
-- 8 個帳號（主管 Ally、實習生 5 位、總監、管理員）；請先執行 admin.sql 再跑這份。共用通關碼：ats2026（正式使用前請改掉：Authentication → Users 改密碼，或重跑這份把下面的 pw 換掉）
do $$
declare
  pw text := 'ats2026';
  r record;
  uid uuid;
begin
  for r in select * from (values
    ('mgr@ats.example.com',  'Ally', 'mgr', 'phone'),
    ('hr1@ats.example.com',  '陳宏哲', 'hr', 'phone'),
    ('hr2@ats.example.com',  '胡心菱', 'hr', 'phone'),
    ('hr3@ats.example.com',  '張睿恩', 'hr', 'phone'),
    ('hr4@ats.example.com',  '李沂薫', 'hr', 'msg'),
    ('hr5@ats.example.com',  '李妍儒', 'hr', 'msg'),
    ('dir@ats.example.com',  '總監', 'dir', 'phone'),
    ('admin@ats.example.com','管理員', 'adm', 'phone')
  ) as t(email, name, role, base) loop
    select id into uid from auth.users where email = r.email;
    if uid is null then
      uid := gen_random_uuid();
      insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
        confirmation_token, recovery_token, email_change_token_new, email_change, email_change_token_current, reauthentication_token, phone_change, phone_change_token)
      values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', r.email,
        crypt(pw, gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(),
        '', '', '', '', '', '', '', '');
      insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
      values (uid::text, uid, jsonb_build_object('sub', uid::text, 'email', r.email, 'email_verified', true), 'email', now(), now(), now());
    else
      update auth.users set encrypted_password = crypt(pw, gen_salt('bf')), email_confirmed_at = coalesce(email_confirmed_at, now()) where id = uid;
    end if;
    insert into public.profiles (id, name, role, base, active) values (uid, r.name, r.role, r.base, true)
    on conflict (id) do update set name = excluded.name, role = excluded.role, base = excluded.base, active = true;
  end loop;
end $$;
