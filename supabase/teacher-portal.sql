-- =========================================================
-- YORK ENGLISH: teacher portal (teachers.html)
-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- It is safe to run again after changes (it only adds what is missing
-- and replaces the functions and rules).
--
-- What it makes
--   teachers     one row per teacher account (name, admin or not)
--   classes      each teacher's classes (name, level, timetable, link)
--   students     the students in each class (the roster)
--   lessons      lesson plans, one per lesson date
--   attendance   present / late / absent / excused, per lesson and student
--   homework     homework set for a class (title, due date, top score)
--   marks        each student's score, "handed in" and comment
--   class_fees, student_fees, payments
--                course fees and payments with receipt numbers (school staff only;
--                see "Fees and payments")
--   school_students, reports, announcements, audit_log
--                the whole-school system: one record per student, admissions,
--                term reports and certificates, announcements, the student portal
--                and a log of every change (see "Whole-school system" at the end)
--
-- Who can see what
--   * Only signed-in teachers. Visitors to the website can't read anything.
--   * A teacher sees and changes only their own classes and everything in them.
--   * School staff see and change every class:
--       admin  (is_admin = true)   everything, plus staff roles and the change log
--       office (is_office = true)  students, admissions, timetable, fees, reports
--   * Students with "portal access" sign in to the student portal (student.html)
--     and see only their own classes, marks, reports and receipts, through one
--     checked function (student_portal), never the tables themselves.
--   * Teacher accounts are by invitation only (see "Setting up" in README.md):
--     turn OFF "Allow new users to sign up" in Authentication → Sign In / Providers.
--
-- Make someone a school admin (replace the email):
--   update public.teachers set is_admin = true
--   where id = (select id from auth.users where email = 'teacher@example.com');
-- =========================================================

-- ---------- teachers ----------
create table if not exists public.teachers (
  id          uuid        primary key references auth.users (id) on delete cascade,
  full_name   text        not null default '' check (char_length(full_name) <= 80),
  is_admin    boolean     not null default false,
  is_office   boolean     not null default false,
  created_at  timestamptz not null default now()
);
alter table public.teachers add column if not exists is_office boolean not null default false;

-- Everyone invited in Authentication → Users becomes a teacher, except a
-- student whose school record has "portal access" and the same email: that
-- account is linked to the student record instead (student portal).
create or replace function public.handle_new_teacher()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_student bigint;
begin
  if to_regclass('public.school_students') is not null then
    select id into v_student from public.school_students
    where portal_access and user_id is null and email <> '' and lower(email) = lower(new.email)
    order by id limit 1;
    if v_student is not null then
      update public.school_students set user_id = new.id where id = v_student;
      return new;
    end if;
  end if;
  insert into public.teachers (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 80))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_teacher on auth.users;
create trigger on_auth_user_created_teacher
  after insert on auth.users
  for each row execute function public.handle_new_teacher();

revoke all on function public.handle_new_teacher() from public, anon, authenticated;

-- Accounts that already existed before this script are teachers too
-- (but never a student portal account).
do $$
begin
  if to_regclass('public.school_students') is null then
    insert into public.teachers (id) select id from auth.users on conflict (id) do nothing;
  else
    insert into public.teachers (id) select u.id from auth.users u
    where not exists (select 1 from public.school_students st where st.user_id = u.id)
    on conflict (id) do nothing;
  end if;
end $$;

-- ---------- classes and everything in them ----------
create table if not exists public.classes (
  id          bigint      generated always as identity primary key,
  -- "restrict": a teacher who still has classes can't be deleted by mistake.
  -- Move their classes to another teacher first (change teacher_id).
  teacher_id  uuid        not null default auth.uid() references public.teachers (id) on delete restrict,
  name        text        not null check (char_length(btrim(name)) between 1 and 80),
  level       text        check (level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'Mixed')),
  schedule    text        not null default '' check (char_length(schedule) <= 120),
  room        text        not null default '' check (char_length(room) <= 300),
  notes       text        not null default '' check (char_length(notes) <= 2000),
  archived    boolean     not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists classes_teacher_idx on public.classes (teacher_id);

create table if not exists public.students (
  id          bigint      generated always as identity primary key,
  class_id    bigint      not null references public.classes (id) on delete cascade,
  full_name   text        not null check (char_length(btrim(full_name)) between 1 and 80),
  level       text        check (level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  email       text        not null default '' check (char_length(email) <= 120),
  phone       text        not null default '' check (char_length(phone) <= 40),
  notes       text        not null default '' check (char_length(notes) <= 1000),
  active      boolean     not null default true,
  created_at  timestamptz not null default now()
);
create index if not exists students_class_idx on public.students (class_id);

create table if not exists public.lessons (
  id          bigint      generated always as identity primary key,
  class_id    bigint      not null references public.classes (id) on delete cascade,
  lesson_date date        not null,
  start_time  time,
  topic       text        not null check (char_length(btrim(topic)) between 1 and 120),
  objectives  text        not null default '' check (char_length(objectives) <= 2000),
  plan        text        not null default '' check (char_length(plan) <= 5000),
  materials   text        not null default '' check (char_length(materials) <= 1000),
  status      text        not null default 'planned' check (status in ('planned', 'taught', 'cancelled')),
  created_at  timestamptz not null default now()
);
create index if not exists lessons_class_idx on public.lessons (class_id, lesson_date);

create table if not exists public.attendance (
  lesson_id   bigint      not null references public.lessons (id) on delete cascade,
  student_id  bigint      not null references public.students (id) on delete cascade,
  status      text        not null check (status in ('present', 'late', 'absent', 'excused')),
  note        text        not null default '' check (char_length(note) <= 200),
  primary key (lesson_id, student_id)
);
create index if not exists attendance_student_idx on public.attendance (student_id);

create table if not exists public.homework (
  id          bigint       generated always as identity primary key,
  class_id    bigint       not null references public.classes (id) on delete cascade,
  title       text         not null check (char_length(btrim(title)) between 1 and 120),
  details     text         not null default '' check (char_length(details) <= 3000),
  due_date    date,
  max_score   numeric(6,2) not null default 100 check (max_score > 0),
  created_at  timestamptz  not null default now()
);
create index if not exists homework_class_idx on public.homework (class_id);

create table if not exists public.marks (
  homework_id bigint       not null references public.homework (id) on delete cascade,
  student_id  bigint       not null references public.students (id) on delete cascade,
  score       numeric(6,2) check (score >= 0),
  submitted   boolean      not null default false,
  comment     text         not null default '' check (char_length(comment) <= 500),
  primary key (homework_id, student_id)
);
create index if not exists marks_student_idx on public.marks (student_id);

-- ---------- helper checks used by the rules ----------
create or replace function public.is_teacher()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from teachers where id = auth.uid()); $$;

create or replace function public.is_school_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select coalesce((select is_admin from teachers where id = auth.uid()), false); $$;

-- Admin or office staff.
create or replace function public.is_school_staff()
returns boolean language sql stable security definer set search_path = public
as $$ select coalesce((select is_admin or is_office from teachers where id = auth.uid()), false); $$;

create or replace function public.can_use_class(p_class bigint)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from classes c
    where c.id = p_class and (c.teacher_id = auth.uid() or public.is_school_staff())
  );
$$;

-- A lesson and a student (or homework and a student) must belong to the same class,
-- and that class must be one this teacher can use.
create or replace function public.can_use_lesson_student(p_lesson bigint, p_student bigint)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from lessons l join students s on s.class_id = l.class_id
    where l.id = p_lesson and s.id = p_student and public.can_use_class(l.class_id)
  );
$$;

create or replace function public.can_use_homework_student(p_homework bigint, p_student bigint)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from homework h join students s on s.class_id = h.class_id
    where h.id = p_homework and s.id = p_student and public.can_use_class(h.class_id)
  );
$$;

revoke all on function public.is_teacher()                                from public;
revoke all on function public.is_school_admin()                           from public;
revoke all on function public.is_school_staff()                           from public;
revoke all on function public.can_use_class(bigint)                       from public;
revoke all on function public.can_use_lesson_student(bigint, bigint)      from public;
revoke all on function public.can_use_homework_student(bigint, bigint)    from public;
grant execute on function public.is_teacher()                             to authenticated;
grant execute on function public.is_school_admin()                        to authenticated;
grant execute on function public.is_school_staff()                        to authenticated;
grant execute on function public.can_use_class(bigint)                    to authenticated;
grant execute on function public.can_use_lesson_student(bigint, bigint)   to authenticated;
grant execute on function public.can_use_homework_student(bigint, bigint) to authenticated;

-- ---------- rules (row level security) ----------
alter table public.teachers   enable row level security;
alter table public.classes    enable row level security;
alter table public.students   enable row level security;
alter table public.lessons    enable row level security;
alter table public.attendance enable row level security;
alter table public.homework   enable row level security;
alter table public.marks      enable row level security;

drop policy if exists "teachers: see self, admins see all" on public.teachers;
drop policy if exists "teachers: see self, staff see all" on public.teachers;
create policy "teachers: see self, staff see all" on public.teachers
  for select to authenticated using (id = auth.uid() or public.is_school_staff());

drop policy if exists "teachers: edit own name" on public.teachers;
create policy "teachers: edit own name" on public.teachers
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "classes: own or admin" on public.classes;
drop policy if exists "classes: own or staff" on public.classes;
create policy "classes: own or staff" on public.classes
  for all to authenticated
  using (teacher_id = auth.uid() or public.is_school_staff())
  with check ((teacher_id = auth.uid() and public.is_teacher()) or public.is_school_staff());

drop policy if exists "students: in my classes" on public.students;
create policy "students: in my classes" on public.students
  for all to authenticated using (public.can_use_class(class_id)) with check (public.can_use_class(class_id));

drop policy if exists "lessons: in my classes" on public.lessons;
create policy "lessons: in my classes" on public.lessons
  for all to authenticated using (public.can_use_class(class_id)) with check (public.can_use_class(class_id));

drop policy if exists "homework: in my classes" on public.homework;
create policy "homework: in my classes" on public.homework
  for all to authenticated using (public.can_use_class(class_id)) with check (public.can_use_class(class_id));

drop policy if exists "attendance: in my classes" on public.attendance;
create policy "attendance: in my classes" on public.attendance
  for all to authenticated
  using (public.can_use_lesson_student(lesson_id, student_id))
  with check (public.can_use_lesson_student(lesson_id, student_id));

drop policy if exists "marks: in my classes" on public.marks;
create policy "marks: in my classes" on public.marks
  for all to authenticated
  using (public.can_use_homework_student(homework_id, student_id))
  with check (public.can_use_homework_student(homework_id, student_id));

-- ---------- who may use the tables at all ----------
revoke all on public.teachers, public.classes, public.students, public.lessons,
              public.attendance, public.homework, public.marks from anon;
revoke all on public.teachers from authenticated;
grant select on public.teachers to authenticated;
grant update (full_name) on public.teachers to authenticated;   -- teachers can't make themselves admin
grant select, insert, update, delete on public.classes, public.students, public.lessons,
                                        public.attendance, public.homework, public.marks to authenticated;

-- =========================================================
-- Instructor profiles on the website (instructors.html)
-- Each teacher writes their own public profile in the portal
-- ("My website profile"). Anyone can read a profile once its
-- teacher turns on "Show on the website"; only that teacher
-- (or a school admin) can change it.
-- =========================================================
create table if not exists public.instructor_profiles (
  teacher_id     uuid        primary key default auth.uid() references public.teachers (id) on delete cascade,
  -- The profile's address on the page: instructors.html#slug.
  -- A profile whose slug matches a card already written into instructors.html replaces that card.
  slug           text        not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 2 and 40),
  display_name   text        not null check (char_length(btrim(display_name)) between 1 and 60),
  role           text        not null default '' check (char_length(role) <= 80),
  location       text        not null default '' check (char_length(location) <= 80),
  flag           text        not null default '' check (flag in ('', 'mm')),
  colour         text        not null default '#E50920' check (colour ~ '^#[0-9A-Fa-f]{6}$'),
  -- Photo file in the instructor-photos storage bucket: "<teacher id>/<file>".
  photo_path     text        not null default '' check (photo_path = '' or photo_path ~ '^[0-9a-f-]{36}/[A-Za-z0-9._-]{1,80}$'),
  about          text        not null default '' check (char_length(about) <= 3000),
  stats          jsonb       not null default '[]' check (jsonb_typeof(stats) = 'array' and jsonb_array_length(stats) <= 4 and char_length(stats::text) <= 1000),
  qualifications jsonb       not null default '[]' check (jsonb_typeof(qualifications) = 'array' and jsonb_array_length(qualifications) <= 10 and char_length(qualifications::text) <= 6000),
  courses        text[]      not null default '{}' check (cardinality(courses) <= 20),
  published      boolean     not null default false,
  sort_order     integer     not null default 100,
  updated_at     timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public
as $$ begin new.updated_at := now(); return new; end; $$;

drop trigger if exists instructor_profiles_touch on public.instructor_profiles;
create trigger instructor_profiles_touch
  before update on public.instructor_profiles
  for each row execute function public.touch_updated_at();

alter table public.instructor_profiles enable row level security;

drop policy if exists "profiles: public sees published" on public.instructor_profiles;
create policy "profiles: public sees published" on public.instructor_profiles
  for select to anon, authenticated using (published);

drop policy if exists "profiles: own or admin" on public.instructor_profiles;
create policy "profiles: own or admin" on public.instructor_profiles
  for all to authenticated
  using (teacher_id = auth.uid() or public.is_school_admin())
  with check ((teacher_id = auth.uid() and public.is_teacher()) or public.is_school_admin());

revoke all on public.instructor_profiles from anon, authenticated;
-- Visitors read the public columns only (not which account wrote it).
grant select (slug, display_name, role, location, flag, colour, photo_path, about, stats,
              qualifications, courses, published, sort_order, updated_at) on public.instructor_profiles to anon;
grant select, insert, update, delete on public.instructor_profiles to authenticated;

-- ---------- profile photos ----------
-- A public bucket: anyone can view a photo, only its teacher can add or change it.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('instructor-photos', 'instructor-photos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "instructor photos: teacher reads own" on storage.objects;
create policy "instructor photos: teacher reads own" on storage.objects
  for select to authenticated
  using (bucket_id = 'instructor-photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "instructor photos: teacher adds own" on storage.objects;
create policy "instructor photos: teacher adds own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'instructor-photos' and (storage.foldername(name))[1] = auth.uid()::text and public.is_teacher());

drop policy if exists "instructor photos: teacher changes own" on storage.objects;
create policy "instructor photos: teacher changes own" on storage.objects
  for update to authenticated
  using (bucket_id = 'instructor-photos' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'instructor-photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "instructor photos: teacher removes own" on storage.objects;
create policy "instructor photos: teacher removes own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'instructor-photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- =========================================================
-- Fees and payments (teachers.html → "Fees"; school admins only)
--   class_fees    the course fee of each class, in Myanmar kyat (MMK)
--   student_fees  a discount for one student (for example a sibling discount)
--   payments      every payment received; its receipt number is YE- and the id
--                 (payment 123 → receipt YE-000123)
--
-- Money records are never deleted. A wrong payment is marked "void" with a
-- reason, so the history stays complete. A student (or class) with payments
-- can't be deleted either: mark the student as left, or archive the class.
-- Only school staff (admin or office) can see or change any of this.
-- This section can be run on its own.
-- =========================================================
create table if not exists public.class_fees (
  class_id    bigint        primary key references public.classes (id) on delete cascade,
  fee_mmk     numeric(12,0) not null default 0 check (fee_mmk >= 0 and fee_mmk <= 100000000),
  updated_at  timestamptz   not null default now()
);

create table if not exists public.student_fees (
  student_id   bigint        primary key references public.students (id) on delete cascade,
  discount_mmk numeric(12,0) not null default 0 check (discount_mmk >= 0 and discount_mmk <= 100000000),
  note         text          not null default '' check (char_length(note) <= 200),
  updated_at   timestamptz   not null default now()
);

create table if not exists public.payments (
  id           bigint        generated always as identity primary key,
  -- "restrict": a student with payments can't be deleted by mistake.
  student_id   bigint        not null references public.students (id) on delete restrict,
  amount_mmk   numeric(12,0) not null check (amount_mmk > 0 and amount_mmk <= 100000000),
  paid_on      date          not null default current_date,
  method       text          not null check (method in ('cash', 'kbzpay', 'wavepay', 'ayapay', 'cbpay', 'bank', 'other')),
  reference    text          not null default '' check (char_length(reference) <= 60),
  note         text          not null default '' check (char_length(note) <= 200),
  void         boolean       not null default false,
  void_reason  text          not null default '' check (char_length(void_reason) <= 200),
  recorded_by  uuid          default auth.uid() references public.teachers (id) on delete set null,
  created_at   timestamptz   not null default now(),
  constraint payments_void_needs_reason check (not void or char_length(btrim(void_reason)) > 0)
);
create index if not exists payments_student_idx on public.payments (student_id);
create index if not exists payments_paid_on_idx on public.payments (paid_on);

-- A voided payment stays void, with the same reason.
create or replace function public.payments_keep_void()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.void and (not new.void or new.void_reason is distinct from old.void_reason) then
    raise exception 'A voided payment can''t be changed back. Record a new payment instead.';
  end if;
  return new;
end $$;
drop trigger if exists payments_keep_void on public.payments;
create trigger payments_keep_void before update on public.payments
  for each row execute function public.payments_keep_void();

drop trigger if exists class_fees_touch on public.class_fees;
create trigger class_fees_touch before update on public.class_fees
  for each row execute function public.touch_updated_at();
drop trigger if exists student_fees_touch on public.student_fees;
create trigger student_fees_touch before update on public.student_fees
  for each row execute function public.touch_updated_at();

alter table public.class_fees   enable row level security;
alter table public.student_fees enable row level security;
alter table public.payments     enable row level security;

drop policy if exists "class fees: admins" on public.class_fees;
drop policy if exists "class fees: staff" on public.class_fees;
create policy "class fees: staff" on public.class_fees
  for all to authenticated using (public.is_school_staff()) with check (public.is_school_staff());

drop policy if exists "student fees: admins" on public.student_fees;
drop policy if exists "student fees: staff" on public.student_fees;
create policy "student fees: staff" on public.student_fees
  for all to authenticated using (public.is_school_staff()) with check (public.is_school_staff());

drop policy if exists "payments: admins read" on public.payments;
drop policy if exists "payments: staff read" on public.payments;
create policy "payments: staff read" on public.payments
  for select to authenticated using (public.is_school_staff());

-- The person recording a payment is always the signed-in staff member.
drop policy if exists "payments: admins record" on public.payments;
drop policy if exists "payments: staff record" on public.payments;
create policy "payments: staff record" on public.payments
  for insert to authenticated with check (public.is_school_staff() and recorded_by = auth.uid());

drop policy if exists "payments: admins void" on public.payments;
drop policy if exists "payments: staff void" on public.payments;
create policy "payments: staff void" on public.payments
  for update to authenticated using (public.is_school_staff()) with check (public.is_school_staff());

-- No delete rights on payments for anyone, and after saving only the note
-- and the void mark can change (not the amount, date, method or student).
revoke all on public.class_fees, public.student_fees, public.payments from anon, authenticated;
grant select, insert, update, delete on public.class_fees, public.student_fees to authenticated;
grant select on public.payments to authenticated;
grant insert (student_id, amount_mmk, paid_on, method, reference, note, recorded_by) on public.payments to authenticated;
grant update (note, void, void_reason) on public.payments to authenticated;

-- =========================================================
-- Whole-school system
--   school_students  one record per student for the whole school: contact
--                    details, admissions stage, placement level, office notes
--                    and portal access. A student's place in a class is still
--                    a row in "students", linked by students.school_student_id.
--   lessons          + duration_min, for the school timetable
--   reports          term reports (attendance, homework, level, comment);
--                    "completed" + "published" gives a certificate
--   announcements    messages to the whole school, to staff or to one class
--   audit_log        who changed what and when (school admins only; entries
--                    can't be changed or deleted from the portal)
--   student_portal() everything a signed-in student may see about themselves
--   join_lesson()    the student's "Join class" button: gives the class link at
--                    lesson time and marks them present or late (see the end)
--
-- Privacy: office notes, teacher notes on students, attendance notes and
-- staff announcements are never shown to students. This section can be run
-- on its own after the parts above.
-- =========================================================

-- ---------- one record per student ----------
create table if not exists public.school_students (
  id             bigint      generated always as identity primary key,
  full_name      text        not null check (char_length(btrim(full_name)) between 1 and 80),
  email          text        not null default '' check (char_length(email) <= 120),
  phone          text        not null default '' check (char_length(phone) <= 40),
  is_minor       boolean     not null default false,          -- under 18: keep a parent or guardian contact
  guardian_name  text        not null default '' check (char_length(guardian_name) <= 80),
  guardian_phone text        not null default '' check (char_length(guardian_phone) <= 40),
  status         text        not null default 'enquiry'
                 check (status in ('enquiry', 'applicant', 'active', 'paused', 'finished', 'left')),
  source         text        not null default '' check (char_length(source) <= 60),     -- how they found us
  interest       text        not null default '' check (char_length(interest) <= 120),  -- course they want
  level          text        check (level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),     -- placement level
  next_step      text        not null default '' check (char_length(next_step) <= 200),
  next_step_on   date,
  notes          text        not null default '' check (char_length(notes) <= 2000),    -- office only
  portal_access  boolean     not null default false,
  user_id        uuid        unique references auth.users (id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists school_students_status_idx on public.school_students (status);

drop trigger if exists school_students_touch on public.school_students;
create trigger school_students_touch before update on public.school_students
  for each row execute function public.touch_updated_at();

alter table public.students add column if not exists school_student_id bigint references public.school_students (id) on delete set null;
create index if not exists students_school_student_idx on public.students (school_student_id);

-- Only school staff can link a class place to a school record.
-- (The SQL Editor and other trusted tools have no signed-in user and may.)
create or replace function public.students_link_guard()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_before bigint;
begin
  if tg_op = 'UPDATE' then v_before := old.school_student_id; end if;
  if new.school_student_id is distinct from v_before and auth.uid() is not null and not public.is_school_staff() then
    raise exception 'Only school staff can link a student to a school record.';
  end if;
  return new;
end $$;
revoke all on function public.students_link_guard() from public, anon, authenticated;
drop trigger if exists students_link_guard on public.students;
create trigger students_link_guard before insert or update on public.students
  for each row execute function public.students_link_guard();

-- ---------- timetable ----------
alter table public.lessons add column if not exists duration_min smallint not null default 90
  check (duration_min between 15 and 300);

-- ---------- term reports and certificates ----------
create table if not exists public.reports (
  id             bigint      generated always as identity primary key,
  student_id     bigint      not null references public.students (id) on delete cascade,
  term           text        not null check (char_length(btrim(term)) between 1 and 40),
  attendance_pct smallint    check (attendance_pct between 0 and 100),
  homework_pct   smallint    check (homework_pct between 0 and 100),
  level_reached  text        check (level_reached in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  comment        text        not null default '' check (char_length(comment) <= 2000),
  completed      boolean     not null default false,   -- finished the course: certificate
  published      boolean     not null default false,   -- the student can see it
  written_by     uuid        default auth.uid() references public.teachers (id) on delete set null,
  updated_at     timestamptz not null default now(),
  unique (student_id, term)
);
-- Secret check code printed on certificates (yorkedu.study/verify, see certificate-check.sql).
alter table public.reports add column if not exists cert_code text not null default upper(substr(md5(gen_random_uuid()::text), 1, 10));
drop trigger if exists reports_touch on public.reports;
create trigger reports_touch before update on public.reports
  for each row execute function public.touch_updated_at();

create or replace function public.can_use_student(p_student bigint)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from students s where s.id = p_student and public.can_use_class(s.class_id)); $$;
revoke all on function public.can_use_student(bigint) from public;
grant execute on function public.can_use_student(bigint) to authenticated;

-- ---------- announcements ----------
create table if not exists public.announcements (
  id          bigint      generated always as identity primary key,
  audience    text        not null check (audience in ('school', 'staff', 'class')),
  class_id    bigint      references public.classes (id) on delete cascade,
  title       text        not null check (char_length(btrim(title)) between 1 and 120),
  body        text        not null default '' check (char_length(body) <= 3000),
  pinned      boolean     not null default false,
  created_by  uuid        default auth.uid() references public.teachers (id) on delete set null,
  created_at  timestamptz not null default now(),
  constraint announcements_class check ((audience = 'class') = (class_id is not null))
);
create index if not exists announcements_class_idx on public.announcements (class_id);

-- ---------- change log ----------
create table if not exists public.audit_log (
  id          bigint      generated always as identity primary key,
  at          timestamptz not null default now(),
  actor       uuid,
  table_name  text        not null,
  row_id      text        not null default '',
  action      text        not null check (action in ('insert', 'update', 'delete')),
  changes     jsonb       not null default '{}'
);
create index if not exists audit_log_at_idx on public.audit_log (at desc);

-- Records the row (insert / delete) or only the changed columns (update).
create or replace function public.audit_row()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_row jsonb;
  v_changes jsonb;
begin
  if tg_op = 'DELETE' then v_row := to_jsonb(old); else v_row := to_jsonb(new); end if;
  if tg_op = 'UPDATE' then
    select coalesce(jsonb_object_agg(n.key, jsonb_build_array(o.value, n.value)), '{}') into v_changes
    from jsonb_each(to_jsonb(new)) n join jsonb_each(to_jsonb(old)) o using (key)
    where n.value is distinct from o.value and n.key <> 'updated_at';
    if v_changes = '{}' then return new; end if;
  else
    v_changes := v_row;
  end if;
  insert into public.audit_log (actor, table_name, row_id, action, changes)
  values (auth.uid(), tg_table_name,
          coalesce(v_row ->> 'id', v_row ->> 'class_id', v_row ->> 'student_id', ''),
          lower(tg_op), v_changes);
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
revoke all on function public.audit_row() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['teachers', 'classes', 'students', 'school_students', 'reports',
                           'announcements', 'class_fees', 'student_fees', 'payments'] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop trigger if exists %I on public.%I', t || '_audit', t);
      execute format('create trigger %I after insert or update or delete on public.%I
                      for each row execute function public.audit_row()', t || '_audit', t);
    end if;
  end loop;
end $$;

-- ---------- staff roles (admins only) ----------
create or replace function public.set_staff_role(p_teacher uuid, p_role text)
returns void language plpgsql security definer set search_path = public as $$
begin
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
end $$;
revoke all on function public.set_staff_role(uuid, text) from public, anon;
grant execute on function public.set_staff_role(uuid, text) to authenticated;

-- ---------- the student portal ----------
-- Everything a signed-in student may see, and nothing else: their classes,
-- lessons, attendance (no notes), homework marks and comments, published
-- reports, school and class announcements, and their own receipts.
-- The class link itself is never sent here, only whether there is one
-- (has_link); join_lesson() gives it out at lesson time (see the end).
create or replace function public.student_portal()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me public.school_students;
  v_places bigint[];
  v_classes bigint[];
begin
  select * into me from public.school_students where user_id = auth.uid() and portal_access;
  if me.id is null then return null; end if;
  select coalesce(array_agg(s.id), '{}'), coalesce(array_agg(distinct s.class_id), '{}') into v_places, v_classes
  from public.students s join public.classes c on c.id = s.class_id
  where s.school_student_id = me.id and s.active and not c.archived;

  return jsonb_build_object(
    'student', jsonb_build_object('full_name', me.full_name, 'level', me.level, 'status', me.status),
    'classes', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'level', c.level,
                  'schedule', c.schedule, 'teacher', coalesce(t.full_name, ''),
                  'has_link', btrim(c.room) ~* '^https?://\S+$') order by c.name), '[]')
                from public.classes c left join public.teachers t on t.id = c.teacher_id where c.id = any (v_classes)),
    'lessons', (select coalesce(jsonb_agg(jsonb_build_object('id', l.id, 'class_id', l.class_id, 'date', l.lesson_date,
                  'start', l.start_time, 'minutes', l.duration_min, 'topic', l.topic, 'status', l.status)
                  order by l.lesson_date, l.start_time), '[]')
                from public.lessons l where l.class_id = any (v_classes)
                  and l.lesson_date between current_date - 60 and current_date + 45),
    'attendance', (select coalesce(jsonb_agg(jsonb_build_object('class_id', l.class_id, 'date', l.lesson_date,
                  'topic', l.topic, 'status', a.status) order by l.lesson_date desc), '[]')
                from public.attendance a join public.lessons l on l.id = a.lesson_id where a.student_id = any (v_places)),
    'homework', (select coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'class_id', h.class_id, 'title', h.title,
                  'details', h.details, 'due', h.due_date, 'max', h.max_score, 'score', m.score,
                  'submitted', coalesce(m.submitted, false), 'comment', coalesce(m.comment, ''))
                  order by h.due_date desc nulls last), '[]')
                from public.homework h
                left join public.marks m on m.homework_id = h.id and m.student_id = any (v_places)
                where h.class_id = any (v_classes)),
    'reports', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'class', c.name, 'term', r.term,
                  'attendance_pct', r.attendance_pct, 'homework_pct', r.homework_pct, 'level', r.level_reached,
                  'comment', r.comment, 'completed', r.completed, 'teacher', coalesce(t.full_name, ''),
                  'date', r.updated_at::date, 'code', case when r.completed then r.cert_code end) order by r.updated_at desc), '[]')
                from public.reports r join public.students s on s.id = r.student_id
                join public.classes c on c.id = s.class_id left join public.teachers t on t.id = r.written_by
                where s.school_student_id = me.id and r.published),
    'announcements', (select coalesce(jsonb_agg(jsonb_build_object('title', a.title, 'body', a.body,
                  'pinned', a.pinned, 'date', a.created_at::date, 'class', coalesce(c.name, ''))
                  order by a.pinned desc, a.created_at desc), '[]')
                from (select * from public.announcements
                      where audience = 'school' or (audience = 'class' and class_id = any (v_classes))
                      order by pinned desc, created_at desc limit 30) a
                left join public.classes c on c.id = a.class_id),
    'payments', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'date', p.paid_on, 'amount', p.amount_mmk,
                  'method', p.method, 'class', c.name, 'void', p.void) order by p.paid_on desc, p.id desc), '[]')
                from public.payments p join public.students s on s.id = p.student_id
                join public.classes c on c.id = s.class_id where s.school_student_id = me.id)
  );
end $$;
revoke all on function public.student_portal() from public, anon;
grant execute on function public.student_portal() to authenticated;

-- ---------- rules ----------
alter table public.school_students enable row level security;
alter table public.reports         enable row level security;
alter table public.announcements   enable row level security;
alter table public.audit_log       enable row level security;

drop policy if exists "school students: staff" on public.school_students;
create policy "school students: staff" on public.school_students
  for all to authenticated using (public.is_school_staff()) with check (public.is_school_staff());

drop policy if exists "reports: my classes" on public.reports;
create policy "reports: my classes" on public.reports
  for all to authenticated using (public.can_use_student(student_id)) with check (public.can_use_student(student_id));

drop policy if exists "announcements: read" on public.announcements;
create policy "announcements: read" on public.announcements
  for select to authenticated
  using (public.is_teacher() and (audience in ('school', 'staff') or public.can_use_class(class_id)));

drop policy if exists "announcements: staff write" on public.announcements;
create policy "announcements: staff write" on public.announcements
  for all to authenticated using (public.is_school_staff()) with check (public.is_school_staff());

drop policy if exists "announcements: teachers write to own classes" on public.announcements;
create policy "announcements: teachers write to own classes" on public.announcements
  for all to authenticated
  using (created_by = auth.uid() and audience = 'class' and public.can_use_class(class_id))
  with check (created_by = auth.uid() and audience = 'class' and public.can_use_class(class_id));

drop policy if exists "audit log: admins read" on public.audit_log;
create policy "audit log: admins read" on public.audit_log
  for select to authenticated using (public.is_school_admin());

revoke all on public.school_students, public.reports, public.announcements, public.audit_log from anon, authenticated;
grant select, insert, update, delete on public.school_students, public.reports, public.announcements to authenticated;
grant select on public.audit_log to authenticated;   -- written only by the audit trigger

-- =========================================================
-- Join class (Zoom, Google Meet …) and automatic attendance
--
-- Put the class link (for example a Zoom link) in the class's "Class link or
-- room" field. Students then see a "Join class" button in the
-- student portal, from 15 minutes before the lesson until it ends.
-- Pressing it opens the link and marks them:
--   present  joined up to 10 minutes after the start
--   late     joined later than that
-- A teacher's own mark is never changed: if the teacher has already marked
-- the student, the button only opens the link. When a teacher changes a
-- mark, it becomes the teacher's mark (source = 'teacher').
-- Lesson dates and times are Myanmar time (Asia/Yangon).
-- =========================================================
alter table public.attendance add column if not exists source text not null default 'teacher'
  check (source in ('teacher', 'join'));
alter table public.attendance add column if not exists joined_at timestamptz;

-- Only join_lesson() can write a "join" mark or a joined_at time.
create or replace function public.attendance_source()
returns trigger language plpgsql set search_path = public as $$
begin
  if coalesce(current_setting('york.join', true), '') = '1' then
    new.source := 'join';
  else
    new.source := 'teacher';
    if tg_op = 'UPDATE' then new.joined_at := old.joined_at; else new.joined_at := null; end if;
  end if;
  return new;
end $$;
revoke all on function public.attendance_source() from public, anon, authenticated;
drop trigger if exists attendance_source on public.attendance;
create trigger attendance_source before insert or update on public.attendance
  for each row execute function public.attendance_source();

create or replace function public.join_lesson(p_lesson bigint)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  me public.school_students;
  l public.lessons;
  v_room text;
  v_place bigint;
  v_start timestamptz;
  v_end timestamptz;
  v_status text;
begin
  select * into me from public.school_students where user_id = auth.uid() and portal_access;
  if me.id is null then raise exception 'Please sign in to the student portal.'; end if;

  select * into l from public.lessons where id = p_lesson;
  select s.id, btrim(c.room) into v_place, v_room
  from public.students s join public.classes c on c.id = s.class_id
  where s.class_id = l.class_id and s.school_student_id = me.id and s.active and not c.archived
  limit 1;
  if l.id is null or v_place is null then raise exception 'This lesson isn''t in your classes.'; end if;
  if l.status = 'cancelled' then raise exception 'This lesson is cancelled.'; end if;
  if l.start_time is null then raise exception 'This lesson has no start time yet. Please ask your teacher.'; end if;
  if v_room !~* '^https?://\S+$' then raise exception 'Your teacher hasn''t added a class link yet.'; end if;

  v_start := (l.lesson_date + l.start_time) at time zone 'Asia/Yangon';
  v_end := v_start + make_interval(mins => l.duration_min);
  if now() < v_start - interval '15 minutes' then
    raise exception 'The class opens 15 minutes before it starts. Please come back then.';
  end if;
  if now() > v_end then raise exception 'This lesson has finished.'; end if;

  perform set_config('york.join', '1', true);
  insert into public.attendance (lesson_id, student_id, status, note, joined_at)
  values (l.id, v_place, case when now() <= v_start + interval '10 minutes' then 'present' else 'late' end, '', now())
  on conflict (lesson_id, student_id) do nothing;
  perform set_config('york.join', '', true);

  select status into v_status from public.attendance where lesson_id = l.id and student_id = v_place;
  return jsonb_build_object('url', v_room, 'status', v_status);
end $$;
revoke all on function public.join_lesson(bigint) from public, anon;
grant execute on function public.join_lesson(bigint) to authenticated;
