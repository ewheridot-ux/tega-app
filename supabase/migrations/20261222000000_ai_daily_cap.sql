-- b443: Ask Tega's daily cap. One row per player per day; only the server may read or write it. Deleting the account removes it.
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users on delete cascade,
  day date not null default (now() at time zone 'utc')::date,
  n int not null default 0,
  tokens_in bigint not null default 0,
  tokens_out bigint not null default 0,
  searches int not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;   -- no policies: players can't see or change it
revoke all on public.ai_usage from public, anon, authenticated;
grant all on public.ai_usage to service_role;

-- take one use; true only while under the cap. One statement, so two taps at once can't both slip past the limit.
create or replace function public.ai_take(uid uuid, cap int) returns boolean
  language plpgsql security definer set search_path = public as $$
declare got int;
begin
  if cap <= 0 then return false; end if;
  insert into ai_usage as u (user_id, n) values (uid, 1)
    on conflict (user_id, day) do update set n = u.n + 1 where u.n < cap
    returning u.n into got;
  return got is not null;
end $$;

-- after the answer: what it cost. A call that failed gives its use back.
create or replace function public.ai_done(uid uuid, ok boolean, tin bigint, tout bigint, s int) returns void
  language sql security definer set search_path = public as $$
  update ai_usage set n = greatest(0, n - case when ok then 0 else 1 end), tokens_in = tokens_in + tin, tokens_out = tokens_out + tout, searches = searches + s
   where user_id = uid and day = (now() at time zone 'utc')::date
$$;
revoke all on function public.ai_take(uuid, int) from public, anon, authenticated;
revoke all on function public.ai_done(uuid, boolean, bigint, bigint, int) from public, anon, authenticated;
grant execute on function public.ai_take(uuid, int) to service_role;
grant execute on function public.ai_done(uuid, boolean, bigint, bigint, int) to service_role;
