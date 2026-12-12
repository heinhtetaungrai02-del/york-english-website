-- =========================================================
-- YORK ENGLISH — Online courses (a small LMS)
--
-- Run after teacher-portal.sql and teacher-device-check.sql. Safe to run
-- again: every part checks what is already there.
--
--   lms_courses         a course: title, summary, level, published or not
--   lms_course_classes  which classes can see a course (all their students do)
--   lms_lessons         the lessons of a course, in order: a video, reading
--                       text and a short quiz (any of the three)
--   lms_progress        each student's finished lessons and best quiz score
--
-- Teachers build courses in the teacher portal (js/courses.js). Students
-- see them in the student portal (js/student.js) only through the three
-- checked functions at the end:
--   lms_my_courses()    my published courses, their lessons and my progress
--   lms_lesson(id)      one lesson, only when every earlier lesson is done.
--                       Quiz answers are never sent to the student's browser.
--   lms_submit(id, [])  marks the quiz here on the server and records the
--                       result; a score of at least pass_pct finishes the lesson
-- =========================================================

-- ---------- tables ----------
create table if not exists public.lms_courses (
  id          bigint      generated always as identity primary key,
  title       text        not null check (char_length(btrim(title)) between 1 and 120),
  summary     text        not null default '' check (char_length(summary) <= 600),
  level       text        not null default '' check (char_length(level) <= 20),
  published   boolean     not null default false,
  created_by  uuid        default auth.uid() references public.teachers (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.lms_course_classes (
  course_id   bigint      not null references public.lms_courses (id) on delete cascade,
  class_id    bigint      not null references public.classes (id) on delete cascade,
  primary key (course_id, class_id)
);
create index if not exists lms_course_classes_class on public.lms_course_classes (class_id);

-- A quiz is a list of questions: [{ "q": "...", "options": ["...", "..."], "answer": 0 }]
-- with 2–6 options each and answer = the position of the right option.
create or replace function public.lms_quiz_ok(p jsonb)
returns boolean language sql immutable set search_path = public
as $$
  select jsonb_typeof(p) = 'array' and jsonb_array_length(p) <= 30 and not exists (
    select 1 from jsonb_array_elements(p) e
    where jsonb_typeof(e) <> 'object'
       or jsonb_typeof(e -> 'q') <> 'string' or char_length(e ->> 'q') not between 1 and 300
       or jsonb_typeof(e -> 'options') <> 'array' or jsonb_array_length(e -> 'options') not between 2 and 6
       or jsonb_typeof(e -> 'answer') <> 'number'
       or (e ->> 'answer')::numeric not in (select generate_series(0, jsonb_array_length(e -> 'options') - 1))
       or exists (select 1 from jsonb_array_elements(e -> 'options') o
                  where jsonb_typeof(o) <> 'string' or char_length(o #>> '{}') not between 1 and 200)
  );
$$;

create table if not exists public.lms_lessons (
  id          bigint      generated always as identity primary key,
  course_id   bigint      not null references public.lms_courses (id) on delete cascade,
  position    integer     not null default 0,
  title       text        not null check (char_length(btrim(title)) between 1 and 120),
  -- a video on this website (assets/video/….mp4) or a link (https://…, e.g. YouTube)
  video       text        not null default '' check (video = '' or video ~ '^assets/video/[a-z0-9-]+\.mp4$' or video ~ '^https://[^\s<>"]{4,400}$'),
  body        text        not null default '' check (char_length(body) <= 8000),
  quiz        jsonb       not null default '[]'::jsonb check (public.lms_quiz_ok(quiz)),
  pass_pct    integer     not null default 70 check (pass_pct between 0 and 100),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists lms_lessons_course on public.lms_lessons (course_id, position, id);

create table if not exists public.lms_progress (
  school_student_id bigint      not null references public.school_students (id) on delete cascade,
  lesson_id         bigint      not null references public.lms_lessons (id) on delete cascade,
  attempts          integer     not null default 0,
  score_pct         integer     check (score_pct between 0 and 100),   -- best score; null when the lesson has no quiz
  done_at           timestamptz,                                       -- when the lesson was finished
  last_at           timestamptz not null default now(),
  primary key (school_student_id, lesson_id)
);
create index if not exists lms_progress_lesson on public.lms_progress (lesson_id);

drop trigger if exists lms_courses_touch on public.lms_courses;
create trigger lms_courses_touch before update on public.lms_courses
  for each row execute function public.touch_updated_at();
drop trigger if exists lms_lessons_touch on public.lms_lessons;
create trigger lms_lessons_touch before update on public.lms_lessons
  for each row execute function public.touch_updated_at();

-- ---------- who may change a course ----------
-- The teacher who made it, or school staff (admin and office).
create or replace function public.lms_can_edit(p_course bigint)
returns boolean language sql stable security definer set search_path = public
as $$
  select public.is_teacher() and exists (
    select 1 from lms_courses c
    where c.id = p_course and (c.created_by = auth.uid() or public.is_school_staff())
  );
$$;

-- A teacher may see a student's progress when the student is in one of their classes.
create or replace function public.lms_can_see_student(p_school_student bigint)
returns boolean language sql stable security definer set search_path = public
as $$
  select public.is_school_staff() or exists (
    select 1 from students s join classes c on c.id = s.class_id
    where s.school_student_id = p_school_student and c.teacher_id = auth.uid()
  );
$$;

revoke all on function public.lms_quiz_ok(jsonb), public.lms_can_edit(bigint), public.lms_can_see_student(bigint) from public, anon;
grant execute on function public.lms_quiz_ok(jsonb), public.lms_can_edit(bigint), public.lms_can_see_student(bigint) to authenticated;

-- ---------- rules (row level security) ----------
alter table public.lms_courses        enable row level security;
alter table public.lms_course_classes enable row level security;
alter table public.lms_lessons        enable row level security;
alter table public.lms_progress       enable row level security;

-- Every teacher can see every course (to reuse them); only the owner or staff change one.
drop policy if exists "courses: teachers read" on public.lms_courses;
create policy "courses: teachers read" on public.lms_courses
  for select to authenticated using ((select public.is_teacher()));
drop policy if exists "courses: teachers add" on public.lms_courses;
create policy "courses: teachers add" on public.lms_courses
  for insert to authenticated with check ((select public.is_teacher()) and created_by = (select auth.uid()));
drop policy if exists "courses: owner or staff change" on public.lms_courses;
create policy "courses: owner or staff change" on public.lms_courses
  for update to authenticated using (public.lms_can_edit(id)) with check (public.lms_can_edit(id));
drop policy if exists "courses: owner or staff delete" on public.lms_courses;
create policy "courses: owner or staff delete" on public.lms_courses
  for delete to authenticated using (public.lms_can_edit(id));

drop policy if exists "course classes: teachers read" on public.lms_course_classes;
create policy "course classes: teachers read" on public.lms_course_classes
  for select to authenticated using ((select public.is_teacher()));
drop policy if exists "course classes: owner adds my classes" on public.lms_course_classes;
create policy "course classes: owner adds my classes" on public.lms_course_classes
  for insert to authenticated with check (public.lms_can_edit(course_id) and public.can_use_class(class_id));
drop policy if exists "course classes: owner removes" on public.lms_course_classes;
create policy "course classes: owner removes" on public.lms_course_classes
  for delete to authenticated using (public.lms_can_edit(course_id) and public.can_use_class(class_id));

drop policy if exists "lessons: teachers read" on public.lms_lessons;
create policy "lessons: teachers read" on public.lms_lessons
  for select to authenticated using ((select public.is_teacher()));
drop policy if exists "lessons: owner or staff change" on public.lms_lessons;
create policy "lessons: owner or staff change" on public.lms_lessons
  for all to authenticated using (public.lms_can_edit(course_id)) with check (public.lms_can_edit(course_id));

-- Progress: teachers read their own students' progress. Only lms_submit() writes it.
drop policy if exists "progress: teachers read their students" on public.lms_progress;
create policy "progress: teachers read their students" on public.lms_progress
  for select to authenticated using (public.lms_can_see_student(school_student_id));

-- The "known device" check (teacher-device-check.sql) on these tables too.
do $$
declare t text;
begin
  foreach t in array array['lms_courses', 'lms_course_classes', 'lms_lessons', 'lms_progress'] loop
    execute format('drop policy if exists "known device" on public.%I', t);
    execute format(
      'create policy "known device" on public.%I as restrictive for all to authenticated using ((select public.device_ok())) with check ((select public.device_ok()))', t);
  end loop;
end $$;

revoke all on public.lms_courses, public.lms_course_classes, public.lms_lessons, public.lms_progress from anon;
grant select, insert, update, delete on public.lms_courses, public.lms_course_classes, public.lms_lessons to authenticated;
grant select on public.lms_progress to authenticated;
revoke insert, update, delete on public.lms_progress from authenticated;

-- ---------- for students ----------
-- The signed-in student (with portal access), or null.
create or replace function public.lms_me()
returns bigint language sql stable security definer set search_path = public
as $$ select id from school_students where user_id = auth.uid() and portal_access limit 1; $$;

-- Courses this student can see: published, and linked to a class they are in now.
create or replace function public.lms_visible(p_me bigint, p_course bigint)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from lms_courses co
    join lms_course_classes cc on cc.course_id = co.id
    join classes c on c.id = cc.class_id and not c.archived
    join students s on s.class_id = c.id and s.active
    where co.id = p_course and co.published and s.school_student_id = p_me
  );
$$;

-- Is every lesson before this one finished?
create or replace function public.lms_unlocked(p_me bigint, p_lesson bigint)
returns boolean language sql stable security definer set search_path = public
as $$
  select not exists (
    select 1 from lms_lessons l join lms_lessons e on e.course_id = l.course_id
    where l.id = p_lesson and (e.position, e.id) < (l.position, l.id)
      and not exists (select 1 from lms_progress p where p.lesson_id = e.id and p.school_student_id = p_me and p.done_at is not null)
  );
$$;

create or replace function public.lms_my_courses()
returns jsonb language plpgsql stable security definer set search_path = public
as $$
declare v_me bigint := public.lms_me();
begin
  if v_me is null then return null; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', co.id, 'title', co.title, 'summary', co.summary, 'level', co.level,
      'lessons', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', l.id, 'title', l.title,
          'video', l.video <> '', 'reading', l.body <> '', 'questions', jsonb_array_length(l.quiz),
          'done', p.done_at is not null, 'score', p.score_pct, 'attempts', coalesce(p.attempts, 0)
        ) order by l.position, l.id)
        from lms_lessons l
        left join lms_progress p on p.lesson_id = l.id and p.school_student_id = v_me
        where l.course_id = co.id), '[]'::jsonb)
    ) order by co.title)
    from lms_courses co
    where public.lms_visible(v_me, co.id)
  ), '[]'::jsonb);
end $$;

create or replace function public.lms_lesson(p_lesson bigint)
returns jsonb language plpgsql stable security definer set search_path = public
as $$
declare
  v_me bigint := public.lms_me();
  l lms_lessons;
  p lms_progress;
begin
  if v_me is null then raise exception 'Please sign in to the student portal.'; end if;
  select * into l from lms_lessons where id = p_lesson;
  if not found or not public.lms_visible(v_me, l.course_id) then raise exception 'This lesson is not available.'; end if;
  if not public.lms_unlocked(v_me, l.id) then raise exception 'Finish the lessons before this one first.'; end if;
  select * into p from lms_progress where lesson_id = l.id and school_student_id = v_me;
  return jsonb_build_object(
    'id', l.id, 'course_id', l.course_id, 'title', l.title, 'video', l.video, 'body', l.body,
    'pass_pct', l.pass_pct,
    -- questions and options only: the right answers stay on the server
    'quiz', coalesce((select jsonb_agg(jsonb_build_object('q', e -> 'q', 'options', e -> 'options') order by n)
                      from jsonb_array_elements(l.quiz) with ordinality as x(e, n)), '[]'::jsonb),
    'done', p.done_at is not null, 'score', p.score_pct, 'attempts', coalesce(p.attempts, 0)
  );
end $$;

create or replace function public.lms_submit(p_lesson bigint, p_answers jsonb default '[]'::jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public
as $$
declare
  v_me bigint := public.lms_me();
  l lms_lessons;
  v_total int;
  v_right int := 0;
  v_score int;
  v_pass boolean;
  v_marks jsonb := '[]'::jsonb;
  i int;
begin
  if v_me is null then raise exception 'Please sign in to the student portal.'; end if;
  select * into l from lms_lessons where id = p_lesson;
  if not found or not public.lms_visible(v_me, l.course_id) then raise exception 'This lesson is not available.'; end if;
  if not public.lms_unlocked(v_me, l.id) then raise exception 'Finish the lessons before this one first.'; end if;
  if jsonb_typeof(coalesce(p_answers, '[]'::jsonb)) <> 'array' then raise exception 'Please answer the questions.'; end if;

  v_total := jsonb_array_length(l.quiz);
  if v_total = 0 then
    v_score := null; v_pass := true;
  else
    if jsonb_array_length(p_answers) <> v_total then raise exception 'Please answer every question.'; end if;
    for i in 0 .. v_total - 1 loop
      if (p_answers -> i) = (l.quiz -> i -> 'answer') then
        v_right := v_right + 1;
        v_marks := v_marks || jsonb_build_array(true);
      else
        v_marks := v_marks || jsonb_build_array(false);
      end if;
    end loop;
    v_score := round(v_right * 100.0 / v_total);
    v_pass := v_score >= l.pass_pct;
  end if;

  insert into lms_progress as pr (school_student_id, lesson_id, attempts, score_pct, done_at, last_at)
  values (v_me, l.id, 1, v_score, case when v_pass then now() end, now())
  on conflict (school_student_id, lesson_id) do update set
    attempts  = pr.attempts + 1,
    score_pct = case when pr.score_pct is null then excluded.score_pct else greatest(pr.score_pct, excluded.score_pct) end,
    done_at   = coalesce(pr.done_at, excluded.done_at),
    last_at   = now();

  return jsonb_build_object(
    'passed', v_pass, 'score', v_score, 'right', v_right, 'total', v_total, 'pass_pct', l.pass_pct,
    'marks', v_marks,
    -- the right answers are shown only once the student has passed
    'answers', case when v_pass then coalesce((select jsonb_agg(e -> 'answer' order by n) from jsonb_array_elements(l.quiz) with ordinality as x(e, n)), '[]'::jsonb) end,
    'next', (select n.id from lms_lessons n where n.course_id = l.course_id and (n.position, n.id) > (l.position, l.id) order by n.position, n.id limit 1)
  );
end $$;

revoke all on function public.lms_me(), public.lms_visible(bigint, bigint), public.lms_unlocked(bigint, bigint) from public, anon, authenticated;
revoke all on function public.lms_my_courses(), public.lms_lesson(bigint), public.lms_submit(bigint, jsonb) from public, anon;
grant execute on function public.lms_my_courses(), public.lms_lesson(bigint), public.lms_submit(bigint, jsonb) to authenticated;
