-- 停用原本用人名登入的實習生帳號（門市帳號都能登入後再跑；主管、總監、管理員不受影響）
-- 只是停用：帳號、候選人、紀錄都還在。要恢復就把下面的 false 改成 true 再跑一次。
-- 先確認門市帳號已建立，避免全部實習生都登不進來。
do $$ begin
  if not exists (select 1 from public.profiles where store is not null and active) then raise exception '還沒有門市帳號，請先執行 store-accounts.sql'; end if;
  update public.profiles set active = false where role = 'hr' and store is null;
end $$;
select name as 實習生, active as 啟用中 from public.profiles where role = 'hr' and store is null order by name;
