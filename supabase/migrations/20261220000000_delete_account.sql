-- b438: Delete account needs the names of a player's photos & clips. Only the server (service role) may ask.
create or replace function public.owned_blobs(uid uuid) returns setof text
  language sql security definer set search_path = public, storage as $$
  select name from storage.objects where bucket_id = 'blobs' and owner = uid
$$;
revoke all on function public.owned_blobs(uuid) from public, anon, authenticated;
grant execute on function public.owned_blobs(uuid) to service_role;
