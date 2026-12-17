-- Fix for projects set up with the first version of schema.sql:
-- "permission denied for table orders / products".
-- Run once in the Supabase SQL Editor. Safe to run again.
grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant select on public.profiles to authenticated;
grant update (name, phone) on public.profiles to authenticated;
grant select on public.orders to authenticated;
