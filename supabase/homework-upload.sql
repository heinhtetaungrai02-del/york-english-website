-- =========================================================
-- YORK ENGLISH — Homework upload
--
-- Run after teacher-portal.sql and courses.sql (it uses lms_me() from
-- courses.sql). Safe to run again.
--
-- Students hand in homework in the student portal (js/student.js): a
-- photo of their work, a file (PDF, Word) or a voice recording. Files go
-- to the private storage bucket "homework-files", in a folder
--   <school student id>/<homework id>/<time>-<file name>
-- and one row per file goes into homework_files. Handing in a file ticks
-- "Handed in" in the teacher's mark sheet. Teachers see and play the files
-- in the teacher portal (js/teachers.js, Homework & marks) and mark as usual.
--
--   homework_files   one row per handed-in file (read by teachers of the class)
--   hw_my_files()    the signed-in student's own files
--   hw_submit(...)   records a file the student has just uploaded
--   hw_remove(id)    takes a file back (only before the homework is marked)
--
-- Nobody but the student and the teachers of that class (and school staff)
-- can open the files. Deleting a homework task removes its rows here; the
-- stored files stay in the bucket until removed in Storage.
-- =========================================================

-- ---------- storage bucket (private, 15 MB a file) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('homework-files', 'homework-files', false, 15728640, array[
  'image/jpeg', 'image/png', 'image/webp',
  'application/pdf', 'text/plain',
  'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/wav', 'audio/x-m4a', 'audio/aac'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- ---------- one row per handed-in file ----------
create table if not exists public.homework_files (
  id                bigint      generated always as identity primary key,
  homework_id       bigint      not null references public.homework (id) on delete cascade,
  student_id        bigint      not null references public.students (id) on delete cascade,        -- the class place
  school_student_id bigint      not null references public.school_students (id) on delete cascade,
  path              text        not null unique check (char_length(path) <= 300),
  name              text        not null check (char_length(name) between 1 and 120),
  mime              text        not null check (char_length(mime) <= 100),
  size_bytes        integer     not null default 0 check (size_bytes >= 0),
  note              text        not null default '' check (char_length(note) <= 500),
  created_at        timestamptz not null default now()
);
create index if not exists homework_files_hw on public.homework_files (homework_id, student_id);
create index if not exists homework_files_me on public.homework_files (school_student_id);

alter table public.homework_files enable row level security;
drop policy if exists "homework files: teachers of the class read" on public.homework_files;
create policy "homework files: teachers of the class read" on public.homework_files
  for select to authenticated using (public.can_use_homework_student(homework_id, student_id));
drop policy if exists "known device" on public.homework_files;
create policy "known device" on public.homework_files as restrictive for all to authenticated
  using ((select public.device_ok())) with check ((select public.device_ok()));
revoke all on public.homework_files from anon, authenticated;
grant select on public.homework_files to authenticated;

-- ---------- checks used by the storage rules ----------
-- The signed-in student's folder name (their school student id), or null.
create or replace function public.hw_my_folder()
returns text language sql stable security definer set search_path = public
as $$ select public.lms_me()::text; $$;

-- May the signed-in student upload to this path? <me>/<homework in one of my classes>/<file>
create or replace function public.hw_upload_ok(p_name text)
returns boolean language plpgsql stable security definer set search_path = public
as $$
declare
  v_me bigint := public.lms_me();
  f text[] := storage.foldername(p_name);
begin
  if v_me is null or array_length(f, 1) <> 2 or f[1] <> v_me::text or f[2] !~ '^[0-9]{1,18}$' then return false; end if;
  return exists (
    select 1 from homework h
    join students s on s.class_id = h.class_id and s.active and s.school_student_id = v_me
    join classes c on c.id = h.class_id and not c.archived
    where h.id = f[2]::bigint
  );
end $$;

-- May the signed-in teacher open this stored file? Only a file handed in for their class.
create or replace function public.hw_teacher_can_read(p_name text)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from homework_files f
    where f.path = p_name and public.can_use_homework_student(f.homework_id, f.student_id)
  );
$$;

-- Is this stored file still handed in? (A handed-in file is taken back with hw_remove() first.)
create or replace function public.hw_path_recorded(p_name text)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from homework_files f where f.path = p_name); $$;

revoke all on function public.hw_my_folder(), public.hw_upload_ok(text), public.hw_teacher_can_read(text), public.hw_path_recorded(text) from public, anon;
grant execute on function public.hw_my_folder(), public.hw_upload_ok(text), public.hw_teacher_can_read(text), public.hw_path_recorded(text) to authenticated;

drop policy if exists "homework files: student uploads" on storage.objects;
create policy "homework files: student uploads" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'homework-files' and public.hw_upload_ok(name));

drop policy if exists "homework files: student reads own" on storage.objects;
create policy "homework files: student reads own" on storage.objects
  for select to authenticated
  using (bucket_id = 'homework-files' and (storage.foldername(name))[1] = public.hw_my_folder());

drop policy if exists "homework files: student removes own" on storage.objects;
create policy "homework files: student removes own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'homework-files' and (storage.foldername(name))[1] = public.hw_my_folder()
         and not public.hw_path_recorded(name));

drop policy if exists "homework files: teachers of the class read" on storage.objects;
create policy "homework files: teachers of the class read" on storage.objects
  for select to authenticated
  using (bucket_id = 'homework-files' and public.hw_teacher_can_read(name));

-- ---------- for students ----------
create or replace function public.hw_my_files()
returns jsonb language plpgsql stable security definer set search_path = public
as $$
declare v_me bigint := public.lms_me();
begin
  if v_me is null then return null; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', f.id, 'homework_id', f.homework_id, 'name', f.name, 'mime', f.mime,
             'size', f.size_bytes, 'note', f.note, 'at', f.created_at, 'path', f.path) order by f.created_at)
    from homework_files f where f.school_student_id = v_me), '[]'::jsonb);
end $$;

create or replace function public.hw_submit(p_homework bigint, p_path text, p_name text, p_mime text, p_size integer, p_note text default '')
returns jsonb language plpgsql volatile security definer set search_path = public
as $$
declare
  v_me bigint := public.lms_me();
  v_place bigint;
  r homework_files;
begin
  if v_me is null then raise exception 'Please sign in to the student portal.'; end if;
  select s.id into v_place from homework h
    join students s on s.class_id = h.class_id and s.active and s.school_student_id = v_me
    join classes c on c.id = h.class_id and not c.archived
    where h.id = p_homework limit 1;
  if v_place is null then raise exception 'This homework is not for your class.'; end if;
  if p_path is null or position(v_me || '/' || p_homework || '/' in p_path) <> 1 then raise exception 'Wrong file place.'; end if;
  if not exists (select 1 from storage.objects o where o.bucket_id = 'homework-files' and o.name = p_path) then
    raise exception 'The file did not arrive. Please try again.';
  end if;
  if (select count(*) from homework_files where homework_id = p_homework and school_student_id = v_me) >= 10 then
    raise exception 'You can hand in up to 10 files for one homework.';
  end if;
  insert into homework_files (homework_id, student_id, school_student_id, path, name, mime, size_bytes, note)
  values (p_homework, v_place, v_me, p_path, left(coalesce(nullif(btrim(p_name), ''), 'file'), 120), left(coalesce(p_mime, ''), 100),
          greatest(coalesce(p_size, 0), 0), left(coalesce(btrim(p_note), ''), 500))
  returning * into r;
  insert into marks (homework_id, student_id, submitted) values (p_homework, v_place, true)
  on conflict (homework_id, student_id) do update set submitted = true;
  return jsonb_build_object('id', r.id, 'homework_id', r.homework_id, 'name', r.name, 'mime', r.mime,
                            'size', r.size_bytes, 'note', r.note, 'at', r.created_at, 'path', r.path);
end $$;

create or replace function public.hw_remove(p_file bigint)
returns text language plpgsql volatile security definer set search_path = public
as $$
declare
  v_me bigint := public.lms_me();
  r homework_files;
begin
  if v_me is null then raise exception 'Please sign in to the student portal.'; end if;
  select * into r from homework_files where id = p_file and school_student_id = v_me;
  if not found then raise exception 'File not found.'; end if;
  if exists (select 1 from marks m where m.homework_id = r.homework_id and m.student_id = r.student_id and m.score is not null) then
    raise exception 'Your teacher has already marked this homework, so the file stays.';
  end if;
  delete from homework_files where id = r.id;
  if not exists (select 1 from homework_files where homework_id = r.homework_id and student_id = r.student_id) then
    update marks set submitted = false where homework_id = r.homework_id and student_id = r.student_id and score is null;
  end if;
  return r.path;   -- the portal then deletes the stored file
end $$;

revoke all on function public.hw_my_files(), public.hw_submit(bigint, text, text, text, integer, text), public.hw_remove(bigint) from public, anon;
grant execute on function public.hw_my_files(), public.hw_submit(bigint, text, text, text, integer, text), public.hw_remove(bigint) to authenticated;

-- The student portal needs each homework's id (to hand files in for it).
-- student_portal() in teacher-portal.sql includes 'id' in its homework list.
