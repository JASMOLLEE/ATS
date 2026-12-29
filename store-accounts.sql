-- 特力屋ATS｜各門市 HR 帳號，以及「只能改自己門市」的權限（Supabase SQL Editor 貼上整份 → Run，可重複執行）
-- 要先跑過 schema.sql、admin.sql，並且至少有一個啟用中的實習生帳號。
-- 建立 69 個帳號，名字就是店名；通關碼沿用既有實習生目前的通關碼，檔案裡不寫密碼。原本的帳號與候選人資料都不動。

-- 1) 帳號所屬門市（店號）；空白＝不屬於任何門市
alter table public.profiles add column if not exists store text;

-- 2) 門市編制：還沒有資料才放入預設值；舊資料少了金門太湖店就補上
insert into public.app_kv (id, data) values ('storeHC', '{"asof":"2026/10","rows":[{"code":"1A02","name":"新莊店","type":"母店","area":"北區","target":11,"cur":10,"county":"新北市"},{"code":"1A07","name":"內湖店","type":"母店","area":"北區","target":17,"cur":13,"county":"臺北市"},{"code":"1A09","name":"士林店","type":"母店","area":"北區","target":7,"cur":6,"county":"臺北市"},{"code":"1A15","name":"土城店","type":"母店","area":"北區","target":7,"cur":6,"county":"新北市"},{"code":"1A17","name":"中和店","type":"母店","area":"北區","target":10,"cur":9,"county":"新北市"},{"code":"1A19","name":"新店店","type":"母店","area":"北區","target":9,"cur":9,"county":"新北市"},{"code":"1A26","name":"花蓮店","type":"母店","area":"北區","target":4,"cur":5,"county":"花蓮縣"},{"code":"1A35","name":"三峽店","type":"母店","area":"北區","target":4,"cur":5,"county":"新北市"},{"code":"1A40","name":"羅東店","type":"母店","area":"北區","target":4,"cur":3,"county":"宜蘭縣"},{"code":"1A01","name":"南崁店","type":"母店","area":"中區","target":10,"cur":7,"county":"桃園市"},{"code":"1A08","name":"平鎮店","type":"母店","area":"中區","target":12,"cur":9,"county":"桃園市"},{"code":"1A10","name":"彰化店","type":"母店","area":"中區","target":4,"cur":5,"county":"彰化縣"},{"code":"1A11","name":"北屯店","type":"母店","area":"中區","target":12,"cur":8,"county":"臺中市"},{"code":"1A12","name":"員林店","type":"母店","area":"中區","target":4,"cur":4,"county":"彰化縣"},{"code":"1A16","name":"新竹店","type":"母店","area":"中區","target":7,"cur":4,"county":"新竹市"},{"code":"1A27","name":"八德店","type":"母店","area":"中區","target":4,"cur":3,"county":"桃園市"},{"code":"1A32","name":"豐原店","type":"母店","area":"中區","target":2,"cur":2,"county":"臺中市"},{"code":"1A36","name":"西屯店","type":"母店","area":"中區","target":6,"cur":7,"county":"臺中市"},{"code":"1A39","name":"大墩店","type":"母店","area":"中區","target":4,"cur":4,"county":"臺中市"},{"code":"1A43","name":"林森店","type":"母店","area":"中區","target":2,"cur":1,"county":"新竹市"},{"code":"1A03","name":"大順店","type":"母店","area":"南區","target":8,"cur":7,"county":"高雄市"},{"code":"1A05","name":"嘉義店","type":"母店","area":"南區","target":6,"cur":4,"county":"嘉義市"},{"code":"1A06","name":"台南店","type":"母店","area":"南區","target":10,"cur":6,"county":"臺南市"},{"code":"1A13","name":"鳳山店","type":"母店","area":"南區","target":6,"cur":7,"county":"高雄市"},{"code":"1A14","name":"仁德店","type":"母店","area":"南區","target":9,"cur":9,"county":"臺南市"},{"code":"1A18","name":"屏東店","type":"母店","area":"南區","target":3,"cur":2,"county":"屏東縣"},{"code":"1A21","name":"左營店","type":"母店","area":"南區","target":13,"cur":13,"county":"高雄市"},{"code":"1A41","name":"斗六店","type":"母店","area":"南區","target":3,"cur":3,"county":"雲林縣"},{"code":"1A42","name":"台東店","type":"母店","area":"南區","target":3,"cur":2,"county":"臺東縣"},{"code":"1G30","name":"林口中山店","type":"社區店","area":"北區","target":1,"cur":1,"county":"新北市"},{"code":"1G34","name":"蘆洲集賢店","type":"社區店","area":"北區","target":1,"cur":1,"county":"新北市"},{"code":"1G38","name":"大安安和店","type":"社區店","area":"北區","target":3,"cur":1,"county":"臺北市"},{"code":"1G42","name":"永和得和店","type":"社區店","area":"北區","target":1,"cur":1,"county":"新北市"},{"code":"1G43","name":"三重集美店","type":"社區店","area":"北區","target":3,"cur":2,"county":"新北市"},{"code":"1G45","name":"基隆義一店","type":"社區店","area":"北區","target":2,"cur":1,"county":"基隆市"},{"code":"1G51","name":"蘆洲長安店","type":"社區店","area":"北區","target":1,"cur":1,"county":"新北市"},{"code":"1G53","name":"南港興華店","type":"社區店","area":"北區","target":1,"cur":1,"county":"臺北市"},{"code":"1G61","name":"宜蘭宜興店","type":"社區店","area":"北區","target":1,"cur":1,"county":"宜蘭縣"},{"code":"1G63","name":"金門太湖店","type":"社區店","area":"北區","target":1,"cur":0,"county":"金門縣"},{"code":"1G67","name":"大同重慶北店","type":"社區店","area":"北區","target":1,"cur":0,"county":"臺北市"},{"code":"1G68","name":"汐止新台店","type":"社區店","area":"北區","target":1,"cur":0,"county":"新北市"},{"code":"1G69","name":"淡水中山北店","type":"社區店","area":"北區","target":2,"cur":3,"county":"新北市"},{"code":"1G70","name":"板橋北門店","type":"社區店","area":"北區","target":1,"cur":2,"county":"新北市"},{"code":"1G72","name":"板橋合宜店","type":"社區店","area":"北區","target":1,"cur":2,"county":"新北市"},{"code":"1G75","name":"新莊幸福店","type":"社區店","area":"北區","target":1,"cur":1,"county":"新北市"},{"code":"1G76","name":"樹林樹新店","type":"社區店","area":"北區","target":1,"cur":1,"county":"新北市"},{"code":"1G32","name":"桃園大業店","type":"社區店","area":"中區","target":1,"cur":1,"county":"桃園市"},{"code":"1G33","name":"竹北文興店","type":"社區店","area":"中區","target":1,"cur":1,"county":"新竹縣"},{"code":"1G39","name":"頭份中央店","type":"社區店","area":"中區","target":1,"cur":1,"county":"苗栗縣"},{"code":"1G46","name":"台中復興店","type":"社區店","area":"中區","target":2,"cur":2,"county":"臺中市"},{"code":"1G47","name":"龍潭北龍店","type":"社區店","area":"中區","target":1,"cur":1,"county":"桃園市"},{"code":"1G48","name":"大里國光店","type":"社區店","area":"中區","target":1,"cur":2,"county":"臺中市"},{"code":"1G56","name":"草屯虎山店","type":"社區店","area":"中區","target":2,"cur":2,"county":"南投縣"},{"code":"1G58","name":"埔里信義店","type":"社區店","area":"中區","target":1,"cur":2,"county":"南投縣"},{"code":"1G59","name":"梧棲中華店","type":"社區店","area":"中區","target":1,"cur":1,"county":"臺中市"},{"code":"1G64","name":"湖口和愛店","type":"社區店","area":"中區","target":1,"cur":1,"county":"新竹縣"},{"code":"1G65","name":"苗栗中正店","type":"社區店","area":"中區","target":1,"cur":1,"county":"苗栗縣"},{"code":"1G74","name":"豐原大社店","type":"社區店","area":"中區","target":1,"cur":1,"county":"臺中市"},{"code":"1G36","name":"新營金華店","type":"社區店","area":"南區","target":1,"cur":1,"county":"臺南市"},{"code":"1G37","name":"永康復國店","type":"社區店","area":"南區","target":1,"cur":1,"county":"臺南市"},{"code":"1G40","name":"三民澄清店","type":"社區店","area":"南區","target":1,"cur":1,"county":"高雄市"},{"code":"1G41","name":"岡山大仁店","type":"社區店","area":"南區","target":1,"cur":1,"county":"高雄市"},{"code":"1G50","name":"澎湖馬公店","type":"社區店","area":"南區","target":1,"cur":0,"county":"澎湖縣"},{"code":"1G52","name":"佳里佳東店","type":"社區店","area":"南區","target":1,"cur":1,"county":"臺南市"},{"code":"1G55","name":"苓雅三多店","type":"社區店","area":"南區","target":2,"cur":1,"county":"高雄市"},{"code":"1G57","name":"東港光復店","type":"社區店","area":"南區","target":1,"cur":1,"county":"屏東縣"},{"code":"1G62","name":"朴子四維店","type":"社區店","area":"南區","target":1,"cur":1,"county":"嘉義縣"},{"code":"1G66","name":"楠梓大學店","type":"社區店","area":"南區","target":1,"cur":1,"county":"高雄市"},{"code":"1G71","name":"虎尾公安店","type":"社區店","area":"南區","target":1,"cur":0,"county":"雲林縣"}]}'::jsonb)
on conflict (id) do nothing;
update public.app_kv set data = jsonb_set(data, '{rows}', (data->'rows') || '{"code": "1G63", "name": "金門太湖店", "type": "社區店", "area": "北區", "target": 1, "cur": 0, "county": "金門縣"}'::jsonb)
 where id = 'storeHC' and not (data->'rows') @> '[{"code":"1G63"}]'::jsonb;

-- 3) 實習生不能直接寫門市編制與縣市缺額，只能透過下面的函式改自己那一間。
--    直接寫入時略過那一筆、不報錯，其他設定照常儲存。
create or replace function public.guard_store_hc() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (case when tg_op = 'DELETE' then old.id else new.id end) in ('storeHC','regions')
     and coalesce(current_setting('ats.store_hc', true), '') <> 'on'
     and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'hr') then
    return null;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
revoke all on function public.guard_store_hc() from public, anon, authenticated;
drop trigger if exists guard_store_hc on public.app_kv;
create trigger guard_store_hc before insert or update or delete on public.app_kv
  for each row execute function public.guard_store_hc();

-- k：cur 現職、target 目標、note 招募狀況。門市一律看登入帳號，不能由前端指定。
create or replace function public.set_store_hc(k text, v text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  st text; d jsonb; i int; val jsonb;
begin
  select store into st from public.profiles where id = auth.uid() and active and role = 'hr';
  if coalesce(st, '') = '' then raise exception '這個帳號沒有設定門市'; end if;
  if k in ('cur','target') then
    if v !~ '^[0-9]{1,3}$' then raise exception '人數要是 0 到 999'; end if;
    val := to_jsonb(v::int);
  elsif k = 'note' then val := to_jsonb(left(coalesce(v, ''), 300));
  else raise exception '不能改這個欄位'; end if;
  select data into d from public.app_kv where id = 'storeHC' for update;
  select (o - 1)::int into i from jsonb_array_elements(d->'rows') with ordinality as t(r, o) where r->>'code' = st;
  if i is null then raise exception '編制表找不到這間門市'; end if;
  d := jsonb_set(d, array['rows', i::text, k], val, true);
  perform set_config('ats.store_hc', 'on', true);
  update public.app_kv set data = d where id = 'storeHC';
  perform set_config('ats.store_hc', '', true);
  return d;
end $$;
revoke all on function public.set_store_hc(text, text) from public, anon;
grant execute on function public.set_store_hc(text, text) to authenticated;

-- 4) 建立門市帳號（1a02@ats.example.com 這種只是系統代號，不是信箱）
do $$
declare
  r record; uid uuid; pw_hash text; em text;
begin
  select u.encrypted_password into pw_hash from auth.users u join public.profiles p on p.id = u.id
   where p.role = 'hr' and p.active and p.store is null order by (u.email = 'hr1@ats.example.com') desc, p.created_at limit 1;
  if pw_hash is null then
    select u.encrypted_password into pw_hash from auth.users u join public.profiles p on p.id = u.id where p.role = 'hr' and p.active order by p.created_at limit 1;
  end if;
  if pw_hash is null then raise exception '找不到啟用中的實習生帳號，沒有通關碼可以沿用'; end if;
  for r in select * from (values
    ('1A02','新莊店'),
    ('1A07','內湖店'),
    ('1A09','士林店'),
    ('1A15','土城店'),
    ('1A17','中和店'),
    ('1A19','新店店'),
    ('1A26','花蓮店'),
    ('1A35','三峽店'),
    ('1A40','羅東店'),
    ('1A01','南崁店'),
    ('1A08','平鎮店'),
    ('1A10','彰化店'),
    ('1A11','北屯店'),
    ('1A12','員林店'),
    ('1A16','新竹店'),
    ('1A27','八德店'),
    ('1A32','豐原店'),
    ('1A36','西屯店'),
    ('1A39','大墩店'),
    ('1A43','林森店'),
    ('1A03','大順店'),
    ('1A05','嘉義店'),
    ('1A06','台南店'),
    ('1A13','鳳山店'),
    ('1A14','仁德店'),
    ('1A18','屏東店'),
    ('1A21','左營店'),
    ('1A41','斗六店'),
    ('1A42','台東店'),
    ('1G30','林口中山店'),
    ('1G34','蘆洲集賢店'),
    ('1G38','大安安和店'),
    ('1G42','永和得和店'),
    ('1G43','三重集美店'),
    ('1G45','基隆義一店'),
    ('1G51','蘆洲長安店'),
    ('1G53','南港興華店'),
    ('1G61','宜蘭宜興店'),
    ('1G63','金門太湖店'),
    ('1G67','大同重慶北店'),
    ('1G68','汐止新台店'),
    ('1G69','淡水中山北店'),
    ('1G70','板橋北門店'),
    ('1G72','板橋合宜店'),
    ('1G75','新莊幸福店'),
    ('1G76','樹林樹新店'),
    ('1G32','桃園大業店'),
    ('1G33','竹北文興店'),
    ('1G39','頭份中央店'),
    ('1G46','台中復興店'),
    ('1G47','龍潭北龍店'),
    ('1G48','大里國光店'),
    ('1G56','草屯虎山店'),
    ('1G58','埔里信義店'),
    ('1G59','梧棲中華店'),
    ('1G64','湖口和愛店'),
    ('1G65','苗栗中正店'),
    ('1G74','豐原大社店'),
    ('1G36','新營金華店'),
    ('1G37','永康復國店'),
    ('1G40','三民澄清店'),
    ('1G41','岡山大仁店'),
    ('1G50','澎湖馬公店'),
    ('1G52','佳里佳東店'),
    ('1G55','苓雅三多店'),
    ('1G57','東港光復店'),
    ('1G62','朴子四維店'),
    ('1G66','楠梓大學店'),
    ('1G71','虎尾公安店')
  ) as t(code, name) loop
    em := lower(r.code) || '@ats.example.com';
    uid := null;
    select id into uid from auth.users where email = em;
    if uid is null then
      uid := gen_random_uuid();
      insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
        confirmation_token, recovery_token, email_change_token_new, email_change, email_change_token_current, reauthentication_token, phone_change, phone_change_token)
      values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', em, pw_hash, now(),
        '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '', '', '', '', '');
      insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
      values (uid::text, uid, jsonb_build_object('sub', uid::text, 'email', em, 'email_verified', true), 'email', now(), now(), now());
    end if;
    insert into public.profiles (id, name, role, base, active, store) values (uid, r.name, 'hr', 'phone', true, r.code)
    on conflict (id) do update set name = excluded.name, store = excluded.store;
  end loop;
end $$;

select count(*) as 門市帳號數 from public.profiles where store is not null and active;
