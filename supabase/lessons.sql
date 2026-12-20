-- Bonding Sandbox: how many lessons the AI may write in a day.
-- Run this once in Supabase: SQL Editor, New query, paste, Run. It is safe to run again.
-- Every lesson costs the owner of the Claude key a little money, so there are two limits:
-- each teacher's own, and one for everybody together. Change the two numbers below if you like.

create table if not exists public.ai_uses (
  id bigint generated always as identity primary key,
  teacher uuid not null references public.profiles(id) on delete cascade,
  at timestamptz not null default now()
);
create index if not exists ai_uses_at on public.ai_uses(at);
create index if not exists ai_uses_teacher on public.ai_uses(teacher, at);
alter table public.ai_uses enable row level security;   -- no policies: nobody reads or writes it directly

-- Takes one use for the signed-in teacher: 'ok', 'teacher' (not a teacher), 'mine' or 'all' (a limit is reached).
create or replace function public.ai_take() returns text
language plpgsql volatile security definer set search_path = public as $$
declare
  per_teacher constant int := 10;
  everybody constant int := 100;
begin
  if not exists (select 1 from profiles where id = auth.uid() and role = 'teacher') then return 'teacher'; end if;
  perform pg_advisory_xact_lock(7261);
  if (select count(*) from ai_uses where teacher = auth.uid() and at > now() - interval '1 day') >= per_teacher then return 'mine'; end if;
  if (select count(*) from ai_uses where at > now() - interval '1 day') >= everybody then return 'all'; end if;
  delete from ai_uses where at < now() - interval '7 days';
  insert into ai_uses (teacher) values (auth.uid());
  return 'ok';
end $$;
revoke execute on function public.ai_take() from public, anon;
grant execute on function public.ai_take() to authenticated;
