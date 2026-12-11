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
