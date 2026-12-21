-- Bonding Sandbox: the user counter (people here now, and visits in all).
-- Run this once in Supabase: SQL Editor, New query, paste, Run. It is safe to run again.
-- Nothing personal is kept: no IP address, no account, no page history. "Here now" is a random
-- id made fresh for each open tab, forgotten 90 seconds after the tab stops checking in.

create table if not exists public.site_total (
  id int primary key default 1 check (id = 1),
  visits bigint not null default 0
);
insert into public.site_total (id, visits) values (1, 0) on conflict (id) do nothing;
alter table public.site_total enable row level security;   -- no policies: only the functions below touch it

create table if not exists public.site_here (
  tab uuid primary key,
  seen timestamptz not null default now()
);
alter table public.site_here enable row level security;

-- One visit (the page calls it once per browser session). Returns the new total.
create or replace function public.site_visit() returns bigint
language sql volatile security definer set search_path = public as $$
  update site_total set visits = visits + 1 where id = 1 returning visits;
$$;

-- A tab checking in. Returns how many tabs are open right now, and the total visits.
create or replace function public.site_ping(p_tab uuid) returns json
language plpgsql volatile security definer set search_path = public as $$
begin
  insert into site_here (tab, seen) values (p_tab, now()) on conflict (tab) do update set seen = now();
  delete from site_here where seen < now() - interval '90 seconds';
  return json_build_object('now', (select count(*) from site_here), 'total', (select visits from site_total where id = 1));
end $$;

-- A tab closing.
create or replace function public.site_bye(p_tab uuid) returns void
language sql volatile security definer set search_path = public as $$
  delete from site_here where tab = p_tab;
$$;

revoke execute on function public.site_visit() from public;
revoke execute on function public.site_ping(uuid) from public;
revoke execute on function public.site_bye(uuid) from public;
grant execute on function public.site_visit() to anon, authenticated;
grant execute on function public.site_ping(uuid) to anon, authenticated;
grant execute on function public.site_bye(uuid) to anon, authenticated;
