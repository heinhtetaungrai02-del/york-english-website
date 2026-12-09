-- =========================================================
-- YORK ENGLISH: comments and likes on student reviews
-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
--
-- What it makes
--   review_comments  public comments under each review (nickname + comment)
--   review_likes     one like per review per device (a random code, no names)
--
-- Safety
--   * Visitors can only ADD comments and likes. They cannot edit or delete
--     anyone's comment, or read the device codes.
--   * Length limits: nickname 1–30 characters, comment 1–500 characters.
--   * Any one device can post at most 5 comments in 10 minutes.
--   * To hide a comment: Table Editor → review_comments → set "hidden" to true.
--     Hidden comments disappear from the website straight away.
-- =========================================================

create table if not exists public.review_comments (
  id          bigint generated always as identity primary key,
  review_id   text        not null check (review_id ~ '^[a-z0-9-]{1,40}$'),
  name        text        not null check (char_length(btrim(name)) between 1 and 30),
  body        text        not null check (char_length(btrim(body)) between 1 and 500),
  device_id   uuid        not null,
  created_at  timestamptz not null default now(),
  hidden      boolean     not null default false
);
create index if not exists review_comments_review_idx on public.review_comments (review_id, created_at);

create table if not exists public.review_likes (
  review_id   text        not null check (review_id ~ '^[a-z0-9-]{1,40}$'),
  device_id   uuid        not null,
  created_at  timestamptz not null default now(),
  primary key (review_id, device_id)
);

alter table public.review_comments enable row level security;
alter table public.review_likes    enable row level security;

-- Nobody reads or writes the tables directly; the website uses the functions below.
revoke all on public.review_comments from anon, authenticated;
revoke all on public.review_likes    from anon, authenticated;

-- ---------- reading ----------
-- Comments and like counts for every review, without device codes.
create or replace function public.review_feed()
returns json
language sql
security definer
set search_path = public
as $$
  select json_build_object(
    'comments', coalesce((
      select json_agg(json_build_object('id', id, 'review_id', review_id, 'name', name, 'body', body, 'created_at', created_at) order by created_at)
      from review_comments where not hidden), '[]'::json),
    'likes', coalesce((
      select json_object_agg(review_id, n) from (select review_id, count(*) as n from review_likes group by review_id) t), '{}'::json)
  );
$$;

-- ---------- liking ----------
create or replace function public.toggle_review_like(p_review text, p_device uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare liked boolean;
begin
  if p_review !~ '^[a-z0-9-]{1,40}$' then raise exception 'bad review id'; end if;
  if exists (select 1 from review_likes where review_id = p_review and device_id = p_device) then
    delete from review_likes where review_id = p_review and device_id = p_device;
    liked := false;
  else
    insert into review_likes (review_id, device_id) values (p_review, p_device);
    liked := true;
  end if;
  return json_build_object('liked', liked, 'count', (select count(*) from review_likes where review_id = p_review));
end;
$$;

-- ---------- commenting ----------
create or replace function public.add_review_comment(p_review text, p_name text, p_body text, p_device uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare c review_comments;
begin
  if (select count(*) from review_comments
      where device_id = p_device and created_at > now() - interval '10 minutes') >= 5 then
    raise exception 'Please wait a few minutes before commenting again.';
  end if;
  insert into review_comments (review_id, name, body, device_id)
  values (p_review, btrim(p_name), btrim(p_body), p_device)
  returning * into c;
  return json_build_object('id', c.id, 'review_id', c.review_id, 'name', c.name, 'body', c.body, 'created_at', c.created_at);
end;
$$;

revoke all on function public.review_feed()                               from public;
revoke all on function public.toggle_review_like(text, uuid)               from public;
revoke all on function public.add_review_comment(text, text, text, uuid)   from public;
grant execute on function public.review_feed()                             to anon, authenticated;
grant execute on function public.toggle_review_like(text, uuid)            to anon, authenticated;
grant execute on function public.add_review_comment(text, text, text, uuid) to anon, authenticated;
