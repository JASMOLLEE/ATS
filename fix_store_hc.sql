-- 更正門市編制表的誤植（2026-12-24）。只改店名、縣市並補上金門太湖店，不動你們改過的人數。可重複執行。
update public.app_kv set data = jsonb_set(data, '{rows}', (
  select jsonb_agg(case x->>'code'
      when '1A01' then x || '{"name":"南崁店","county":"桃園市"}'
      when '1A32' then x || '{"name":"豐原店","county":"臺中市"}'
      when '1A43' then x || '{"county":"新竹市"}'
      when '1G36' then x || '{"name":"新營金華店"}'
      when '1G66' then x || '{"name":"楠梓大學店"}'
      else x end order by n)
  from jsonb_array_elements(data->'rows') with ordinality as t(x, n)))
where id = 'storeHC' and jsonb_typeof(data->'rows') = 'array';

update public.app_kv set data = jsonb_set(data, '{rows}', (data->'rows') || '[{"code":"1G63","name":"金門太湖店","type":"社區店","area":"北區","target":1,"cur":0,"county":"金門縣"}]')
where id = 'storeHC' and jsonb_typeof(data->'rows') = 'array' and not (data->'rows') @> '[{"code":"1G63"}]';

-- 林森店在新竹市：各縣市缺額若還是當初匯入的數字才更正
update public.app_kv set data = jsonb_set(data, '{臺中市,need}', '4') where id = 'regions' and data #>> '{臺中市,need}' = '5';
update public.app_kv set data = jsonb_set(data, '{新竹市,need}', '4') where id = 'regions' and data #>> '{新竹市,need}' = '3';
