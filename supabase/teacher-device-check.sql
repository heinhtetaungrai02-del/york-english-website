-- =========================================================
-- YORK ENGLISH: new-device check for teachers
-- (run once in Supabase → SQL Editor; safe to run again)
--
-- The first time a teacher signs in on a new phone or computer, the
-- portal emails a 6-digit code (js/teachers.js). After the code, the
-- browser keeps a random device key and sends it with every database
-- call (header x-york-device). This file makes the database agree:
-- a teacher's password-only sign-in can't read or change school data
-- from a device that never passed the email code.
-- Students and the public website are not affected.
-- =========================================================

create table if not exists public.trusted_devices (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  secret_hash text not null unique,
  label text,
  created_at timestamptz not null default now()
);
create index if not exists trusted_devices_user on public.trusted_devices (user_id);
alter table public.trusted_devices enable row level security;
drop policy if exists "trusted devices: see own" on public.trusted_devices;
create policy "trusted devices: see own" on public.trusted_devices for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists "trusted devices: remove own" on public.trusted_devices;
create policy "trusted devices: remove own" on public.trusted_devices for delete to authenticated
  using (user_id = (select auth.uid()));

-- Did this sign-in come from an email (code, reset link or invitation)?
create or replace function public.signed_in_by_email()
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from jsonb_array_elements(coalesce((select auth.jwt()) -> 'amr', '[]'::jsonb)) a
    where a ->> 'method' in ('otp', 'magiclink', 'recovery', 'invite', 'email/signup')
  );
$$;

-- True for everyone except a teacher on a device that never passed the email code.
create or replace function public.device_ok()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (select 1 from public.teachers t where t.id = (select auth.uid()))
      or public.signed_in_by_email()
      or exists (
        select 1 from public.trusted_devices d
        where d.user_id = (select auth.uid())
          and d.secret_hash = encode(extensions.digest(
                coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-york-device', ''), 'sha256'), 'hex')
      );
$$;

-- Remember this device (only straight after an email code, reset link or invitation).
create or replace function public.trust_device(p_secret text, p_label text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then raise exception 'Please sign in.'; end if;
  if length(coalesce(p_secret, '')) < 32 then raise exception 'Bad device key.'; end if;
  if not public.signed_in_by_email() then raise exception 'Please type the code from your email first.'; end if;
  insert into public.trusted_devices (user_id, secret_hash, label)
  values ((select auth.uid()), encode(extensions.digest(p_secret, 'sha256'), 'hex'), left(p_label, 80))
  on conflict (secret_hash) do nothing;
end $$;

revoke all on function public.signed_in_by_email(), public.device_ok(), public.trust_device(text, text) from public, anon;
grant execute on function public.signed_in_by_email(), public.device_ok(), public.trust_device(text, text) to authenticated;

-- One "known device" rule on every school table.
do $$
declare t text;
begin
  foreach t in array array[
    'announcements', 'attendance', 'audit_log', 'class_fees', 'classes', 'homework',
    'instructor_profiles', 'lessons', 'marks', 'payments', 'reports',
    'school_students', 'student_fees', 'students', 'teachers'
  ] loop
    execute format('drop policy if exists "known device" on public.%I', t);
    execute format(
      'create policy "known device" on public.%I as restrictive for all to authenticated using ((select public.device_ok())) with check ((select public.device_ok()))', t);
  end loop;
end $$;

-- Changing staff roles also needs a known device.
create or replace function public.set_staff_role(p_teacher uuid, p_role text)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  if not public.device_ok() then
    raise exception 'Please sign in again and type the code from your email.';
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

-- Lost a phone or laptop? Forget all of one teacher's devices (they
-- then get an email code on their next sign-in everywhere). Also ask
-- them to change their password.
--   delete from public.trusted_devices
--   where user_id = (select id from auth.users where email = 'teacher@example.com');
