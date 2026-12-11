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
--                course fees and payments with receipt numbers (school admins only;
--                see "Fees and payments" at the end)
--
-- Who can see what
--   * Only signed-in teachers. Visitors to the website can't read anything.
--   * A teacher sees and changes only their own classes and everything in them.
--   * A school admin (is_admin = true) sees and changes every class.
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
  created_at  timestamptz not null default now()
);

-- Everyone invited in Authentication → Users becomes a teacher.
create or replace function public.handle_new_teacher()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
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

-- Accounts that already existed before this script are teachers too.
insert into public.teachers (id) select id from auth.users on conflict (id) do nothing;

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

create or replace function public.can_use_class(p_class bigint)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from classes c
    where c.id = p_class and (c.teacher_id = auth.uid() or public.is_school_admin())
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
revoke all on function public.can_use_class(bigint)                       from public;
revoke all on function public.can_use_lesson_student(bigint, bigint)      from public;
revoke all on function public.can_use_homework_student(bigint, bigint)    from public;
grant execute on function public.is_teacher()                             to authenticated;
grant execute on function public.is_school_admin()                        to authenticated;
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
create policy "teachers: see self, admins see all" on public.teachers
  for select to authenticated using (id = auth.uid() or public.is_school_admin());

drop policy if exists "teachers: edit own name" on public.teachers;
create policy "teachers: edit own name" on public.teachers
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "classes: own or admin" on public.classes;
create policy "classes: own or admin" on public.classes
  for all to authenticated
  using (teacher_id = auth.uid() or public.is_school_admin())
  with check ((teacher_id = auth.uid() and public.is_teacher()) or public.is_school_admin());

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
-- Only school admins (teachers.is_admin) can see or change any of this.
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
create policy "class fees: admins" on public.class_fees
  for all to authenticated using (public.is_school_admin()) with check (public.is_school_admin());

drop policy if exists "student fees: admins" on public.student_fees;
create policy "student fees: admins" on public.student_fees
  for all to authenticated using (public.is_school_admin()) with check (public.is_school_admin());

drop policy if exists "payments: admins read" on public.payments;
create policy "payments: admins read" on public.payments
  for select to authenticated using (public.is_school_admin());

-- The person recording a payment is always the signed-in admin.
drop policy if exists "payments: admins record" on public.payments;
create policy "payments: admins record" on public.payments
  for insert to authenticated with check (public.is_school_admin() and recorded_by = auth.uid());

drop policy if exists "payments: admins void" on public.payments;
create policy "payments: admins void" on public.payments
  for update to authenticated using (public.is_school_admin()) with check (public.is_school_admin());

-- No delete rights on payments for anyone, and after saving only the note
-- and the void mark can change (not the amount, date, method or student).
revoke all on public.class_fees, public.student_fees, public.payments from anon, authenticated;
grant select, insert, update, delete on public.class_fees, public.student_fees to authenticated;
grant select on public.payments to authenticated;
grant insert (student_id, amount_mmk, paid_on, method, reference, note, recorded_by) on public.payments to authenticated;
grant update (note, void, void_reason) on public.payments to authenticated;
