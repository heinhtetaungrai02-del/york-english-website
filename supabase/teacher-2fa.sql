-- =========================================================
-- YORK ENGLISH: two-step sign-in lock for the database
-- (run once in Supabase → SQL Editor; safe to run again)
--
-- The teacher portal asks for a 6-digit code after the password
-- (js/teachers.js). This file makes the database agree: once a
-- person has turned on two-step sign-in, a password-only sign-in
-- (aal1) can't read or change any school data. People who haven't
-- turned it on (and students) are not affected.
-- =========================================================

create or replace function public.two_step_ok()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select auth.jwt() ->> 'aal'), 'aal1') = 'aal2'
      or not exists (
        select 1 from auth.mfa_factors f
        where f.user_id = (select auth.uid()) and f.status = 'verified'
      );
$$;
revoke all on function public.two_step_ok() from public;
grant execute on function public.two_step_ok() to authenticated, anon;

-- One "must have passed the code" rule on every school table.
do $$
declare t text;
begin
  foreach t in array array[
    'announcements', 'attendance', 'audit_log', 'class_fees', 'classes', 'homework',
    'instructor_profiles', 'lessons', 'marks', 'payments', 'reports',
    'school_students', 'student_fees', 'students', 'teachers'
  ] loop
    execute format('drop policy if exists "two-step sign-in" on public.%I', t);
    execute format(
      'create policy "two-step sign-in" on public.%I as restrictive for all to authenticated using (public.two_step_ok()) with check (public.two_step_ok())', t);
  end loop;
end $$;

-- Teacher photos (storage) follow the same rule.
drop policy if exists "two-step sign-in" on storage.objects;
create policy "two-step sign-in" on storage.objects as restrictive for all to authenticated
  using (public.two_step_ok()) with check (public.two_step_ok());

-- Changing staff roles also needs the code.
create or replace function public.set_staff_role(p_teacher uuid, p_role text)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  if not public.two_step_ok() then
    raise exception 'Please sign in again with your 6-digit code.';
  end if;
  if not public.is_school_admin() then
    raise exception 'Only school admins can change staff roles.';
  end if;
  if p_role not in ('admin', 'office', 'teacher') then
    raise exception 'Unknown role.';
  end if;
  if p_teacher = auth.uid() and p_role <> 'admin' then
    raise exception 'You can''t remove your own admin role. Ask another admin to do it.';
  end if;
  update public.teachers set is_admin = (p_role = 'admin'), is_office = (p_role = 'office') where id = p_teacher;
  if not found then raise exception 'Staff member not found.'; end if;
end $function$;

-- Lost phone? Turn two-step sign-in off for one person (then they
-- sign in with their password and can set it up again):
--   delete from auth.mfa_factors
--   where user_id = (select id from auth.users where email = 'teacher@example.com');
