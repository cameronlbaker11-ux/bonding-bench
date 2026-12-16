-- Bonding Sandbox classes.
-- Run this once in your Supabase project: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- It is safe to run again: it replaces the functions and policies it made before.
--
-- Who can see what (enforced here, in the database, not just in the page):
--   * everyone sees and edits only their own profile; a teacher also sees the names of students in their classes
--   * a teacher sees and manages only their own classes, assignments, members and those students' progress
--   * a student sees only the classes they joined and their assignments, and reads and writes only their own progress
--   * nobody can list classes: a student can only join one by knowing its code

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  role text not null check (role in ('teacher', 'student')),
  created_at timestamptz not null default now()
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  created_at timestamptz not null default now()
);

create table if not exists public.members (
  class_id uuid not null references public.classes(id) on delete cascade,
  student uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, student)
);

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  title text not null default '' check (char_length(title) <= 200),
  exp jsonb not null check (pg_column_size(exp) < 600000),
  created_at timestamptz not null default now()
);

create table if not exists public.progress (
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  data jsonb not null check (pg_column_size(data) < 200000),
  updated_at timestamptz not null default now(),
  primary key (assignment_id, student)
);

create index if not exists classes_teacher on public.classes(teacher);
create index if not exists members_student on public.members(student);
create index if not exists assignments_class on public.assignments(class_id);
create index if not exists progress_student on public.progress(student);

-- A profile for every new account, from the name and role chosen at sign-up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, role)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data->>'name'), ''), split_part(new.email, '@', 1), 'Student'), 60),
    case when new.raw_user_meta_data->>'role' = 'teacher' then 'teacher' else 'student' end
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helpers for the policies. They run as the table owner so a policy on one table
-- can look at another without the policies calling each other in a loop.
create or replace function public.teaches(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from classes where id = c and teacher = auth.uid())
$$;

create or replace function public.in_class(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from members where class_id = c and student = auth.uid())
$$;

create or replace function public.is_teacher() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'teacher')
$$;

create or replace function public.teaches_student(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from members m join classes c on c.id = m.class_id
    where m.student = s and c.teacher = auth.uid()
  )
$$;

create or replace function public.class_of(a uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select class_id from assignments where id = a
$$;

alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.members enable row level security;
alter table public.assignments enable row level security;
alter table public.progress enable row level security;

-- profiles
drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated
  using (id = auth.uid() or public.teaches_student(id));
drop policy if exists profiles_rename on public.profiles;
create policy profiles_rename on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
-- only the name can change: a student cannot make themselves a teacher
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (name) on public.profiles to authenticated;

-- classes
drop policy if exists classes_read on public.classes;
create policy classes_read on public.classes for select to authenticated
  using (teacher = auth.uid() or public.in_class(id));
drop policy if exists classes_add on public.classes;
create policy classes_add on public.classes for insert to authenticated
  with check (teacher = auth.uid() and public.is_teacher());
drop policy if exists classes_edit on public.classes;
create policy classes_edit on public.classes for update to authenticated
  using (teacher = auth.uid()) with check (teacher = auth.uid());
drop policy if exists classes_remove on public.classes;
create policy classes_remove on public.classes for delete to authenticated
  using (teacher = auth.uid());

-- members (joining goes through join_class below, so there is no insert policy)
drop policy if exists members_read on public.members;
create policy members_read on public.members for select to authenticated
  using (student = auth.uid() or public.teaches(class_id));
drop policy if exists members_remove on public.members;
create policy members_remove on public.members for delete to authenticated
  using (student = auth.uid() or public.teaches(class_id));

-- assignments
drop policy if exists assignments_read on public.assignments;
create policy assignments_read on public.assignments for select to authenticated
  using (public.teaches(class_id) or public.in_class(class_id));
drop policy if exists assignments_add on public.assignments;
create policy assignments_add on public.assignments for insert to authenticated
  with check (public.teaches(class_id));
drop policy if exists assignments_edit on public.assignments;
create policy assignments_edit on public.assignments for update to authenticated
  using (public.teaches(class_id)) with check (public.teaches(class_id));
drop policy if exists assignments_remove on public.assignments;
create policy assignments_remove on public.assignments for delete to authenticated
  using (public.teaches(class_id));

-- progress
drop policy if exists progress_read on public.progress;
create policy progress_read on public.progress for select to authenticated
  using (student = auth.uid() or public.teaches(public.class_of(assignment_id)));
drop policy if exists progress_add on public.progress;
create policy progress_add on public.progress for insert to authenticated
  with check (student = auth.uid() and public.in_class(public.class_of(assignment_id)));
drop policy if exists progress_edit on public.progress;
create policy progress_edit on public.progress for update to authenticated
  using (student = auth.uid())
  with check (student = auth.uid() and public.in_class(public.class_of(assignment_id)));

-- Joining a class by its code.
create or replace function public.join_class(p_code text) returns json
language plpgsql security definer set search_path = public as $$
declare c public.classes;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  select * into c from public.classes where code = upper(trim(p_code));
  if not found then raise exception 'No class has that code. Check it with your teacher.'; end if;
  insert into public.members (class_id, student) values (c.id, auth.uid()) on conflict do nothing;
  return json_build_object('id', c.id, 'name', c.name);
end $$;

-- Deleting your own account and everything that belongs to it.
create or replace function public.delete_me() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke execute on function public.join_class(text) from public, anon;
revoke execute on function public.delete_me() from public, anon;
grant execute on function public.join_class(text) to authenticated;
grant execute on function public.delete_me() to authenticated;

-- Table access for signed-in users. Newer Supabase projects no longer grant this automatically,
-- so without it every request fails with "permission denied for table ...". The row-level
-- security policies above still decide which rows each person can see or change.
grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;
grant update (name) on public.profiles to authenticated;
grant select, insert, update, delete on public.classes to authenticated;
grant select, delete on public.members to authenticated;
grant select, insert, update, delete on public.assignments to authenticated;
grant select, insert, update on public.progress to authenticated;
grant execute on function public.teaches(uuid), public.in_class(uuid), public.is_teacher(),
  public.teaches_student(uuid), public.class_of(uuid) to authenticated;
