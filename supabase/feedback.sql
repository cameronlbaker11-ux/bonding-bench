-- Bonding Sandbox: teacher comments on students' work.
-- Run this once in Supabase: SQL Editor, New query, paste, Run. It is safe to run again.
-- The site notices the table by itself; nothing else has to change.

create table if not exists public.feedback (
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student uuid not null references public.profiles(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 60000),
  updated_at timestamptz not null default now(),
  primary key (assignment_id, student)
);
create index if not exists feedback_student on public.feedback(student);
alter table public.feedback enable row level security;

-- A student reads only comments written to them. Only the class's own teacher writes them,
-- and only to students who are in that class.
create or replace function public.student_in(a uuid, s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from members m join assignments x on x.class_id = m.class_id where x.id = a and m.student = s)
$$;
revoke execute on function public.student_in(uuid, uuid) from public, anon;
grant execute on function public.student_in(uuid, uuid) to authenticated;

drop policy if exists feedback_read on public.feedback;
create policy feedback_read on public.feedback for select to authenticated
  using (student = auth.uid() or public.teaches(public.class_of(assignment_id)));
drop policy if exists feedback_add on public.feedback;
create policy feedback_add on public.feedback for insert to authenticated
  with check (public.teaches(public.class_of(assignment_id)) and public.student_in(assignment_id, student));
drop policy if exists feedback_edit on public.feedback;
create policy feedback_edit on public.feedback for update to authenticated
  using (public.teaches(public.class_of(assignment_id)))
  with check (public.teaches(public.class_of(assignment_id)) and public.student_in(assignment_id, student));
drop policy if exists feedback_remove on public.feedback;
create policy feedback_remove on public.feedback for delete to authenticated
  using (public.teaches(public.class_of(assignment_id)));

revoke all on public.feedback from anon;
grant select, insert, update, delete on public.feedback to authenticated;
notify pgrst, 'reload schema';
