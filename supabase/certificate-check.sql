-- =========================================================
-- YORK ENGLISH — Certificate check (yorkedu.study/verify)
--
-- Run after teacher-portal.sql. Safe to run again.
--
-- Every report gets a secret 10-character check code (cert_code). A
-- certificate shows its number (YEC- and the report id), the check code and
-- a QR code for https://www.yorkedu.study/verify?c=YEC-000123&k=ABCDE12345
-- (js/cert-qr.js). Anyone, without signing in, can check a certificate with
-- verify_certificate(number, code). It answers only when both match a
-- finished course, and gives only what is printed on the certificate:
-- name, course, level, term, teacher and date. Without the code, numbers
-- can't be tried one after another to find students.
-- =========================================================

-- (teacher-portal.sql adds the column too; a new column with this default gives every row its own code)
alter table public.reports add column if not exists cert_code text not null default upper(substr(md5(gen_random_uuid()::text), 1, 10));
create unique index if not exists reports_cert_code on public.reports (cert_code);

-- The code is made by the database and never changes, whatever the portal sends.
create or replace function public.reports_keep_cert_code()
returns trigger language plpgsql set search_path = public
as $$
begin
  if tg_op = 'INSERT' then new.cert_code := upper(substr(md5(gen_random_uuid()::text), 1, 10));
  else new.cert_code := old.cert_code; end if;
  return new;
end $$;
revoke all on function public.reports_keep_cert_code() from public, anon, authenticated;
drop trigger if exists reports_keep_cert_code on public.reports;
create trigger reports_keep_cert_code before insert or update on public.reports
  for each row execute function public.reports_keep_cert_code();

create or replace function public.verify_certificate(p_no text, p_code text)
returns jsonb language plpgsql stable security definer set search_path = public
as $$
declare
  v_id bigint;
  v_code text := upper(regexp_replace(coalesce(p_code, ''), '[^0-9A-Fa-f]', '', 'g'));
  r record;
begin
  if coalesce(p_no, '') !~* '^\s*(YEC)?[\s-]*0*[0-9]{1,12}\s*$' or length(v_code) <> 10 then
    return jsonb_build_object('valid', false);
  end if;
  v_id := regexp_replace(p_no, '[^0-9]', '', 'g')::bigint;
  select s.full_name, c.name as course, rp.level_reached, rp.term, rp.updated_at::date as day, coalesce(t.full_name, '') as teacher
    into r
    from reports rp
    join students s on s.id = rp.student_id
    join classes c on c.id = s.class_id
    left join teachers t on t.id = rp.written_by
   where rp.id = v_id and rp.cert_code = v_code and rp.completed;
  if not found then return jsonb_build_object('valid', false); end if;
  return jsonb_build_object('valid', true, 'number', 'YEC-' || lpad(v_id::text, 6, '0'), 'name', r.full_name,
    'course', r.course, 'level', r.level_reached, 'term', r.term, 'date', r.day, 'teacher', r.teacher);
end $$;

revoke all on function public.verify_certificate(text, text) from public;
grant execute on function public.verify_certificate(text, text) to anon, authenticated;

-- The student portal prints certificates too, so student_portal() returns the
-- check code of finished courses ('code' in reports; see teacher-portal.sql).
