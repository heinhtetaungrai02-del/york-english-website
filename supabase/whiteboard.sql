-- =========================================================
-- YORK ENGLISH: shared York Whiteboard
-- (run once in Supabase → SQL Editor; safe to run again)
--
-- A teacher starts a shared board in the teacher portal
-- (js/whiteboard-host.js) and gets a 6-digit code. The board opens on
-- yorkedu.study/whiteboard?code=… (js/whiteboard.js). Students type the
-- code on the same page and draw on the same board. No student account
-- is needed: each person gets a secret token when they join, and every
-- action goes through the wb_* functions below. The tables themselves
-- can't be read directly.
--
-- The teacher's token is the "host" token: only it can lock the board
-- (view only for students), clear it for everyone, undo anyone's mark,
-- or end the board. Boards end after 12 hours and are deleted after 7 days.
-- =========================================================

create table if not exists public.wb_boards (
  id bigint generated always as identity primary key,
  pin text not null,
  host_id uuid not null references public.teachers (id) on delete cascade,
  status text not null default 'live' check (status in ('live', 'ended')),
  locked boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index if not exists wb_boards_live_pin on public.wb_boards (pin) where status = 'live';
create index if not exists wb_boards_host on public.wb_boards (host_id);

create table if not exists public.wb_members (
  id bigint generated always as identity primary key,
  board_id bigint not null references public.wb_boards (id) on delete cascade,
  token uuid not null default gen_random_uuid() unique,
  is_host boolean not null default false,
  last_seen timestamptz not null default now(),
  joined_at timestamptz not null default now()
);
create index if not exists wb_members_board on public.wb_members (board_id);

-- One mark on the board: { t: pen|hl|eraser|line|rect|ellipse|text, c, w, p, s }
-- or { t: 'clear' } (host) or { t: 'del', ref: id } (undo a mark).
create table if not exists public.wb_items (
  id bigint generated always as identity primary key,
  board_id bigint not null references public.wb_boards (id) on delete cascade,
  member_id bigint not null references public.wb_members (id) on delete cascade,
  item jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists wb_items_board on public.wb_items (board_id, id);
create index if not exists wb_items_member on public.wb_items (member_id, created_at);

alter table public.wb_boards enable row level security;
alter table public.wb_members enable row level security;
alter table public.wb_items enable row level security;
revoke all on public.wb_boards, public.wb_members, public.wb_items from anon, authenticated;

-- ---------- teacher ----------

create or replace function public.wb_host_create()
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare b public.wb_boards; m public.wb_members; v_pin text; v_tries int := 0;
begin
  if not public.is_teacher() then raise exception 'Only teachers can start a shared board.'; end if;
  if not public.device_ok() then raise exception 'Please sign in again and type the code from your email.'; end if;
  -- tidy up: boards end after 12 hours, and are deleted after 7 days
  update public.wb_boards set status = 'ended' where status = 'live' and created_at < now() - interval '12 hours';
  delete from public.wb_boards where created_at < now() - interval '7 days';
  if (select count(*) from public.wb_boards where host_id = (select auth.uid()) and status = 'live') >= 5 then
    raise exception 'You already have 5 shared boards open. Please end one first.';
  end if;
  loop
    v_pin := lpad(floor(random() * 1000000)::int::text, 6, '0');
    exit when not exists (select 1 from public.wb_boards where pin = v_pin and status = 'live')
          and not exists (select 1 from public.quiz_games where pin = v_pin and status <> 'finished');
    v_tries := v_tries + 1;
    if v_tries > 50 then raise exception 'Please try again.'; end if;
  end loop;
  insert into public.wb_boards (pin, host_id) values (v_pin, (select auth.uid())) returning * into b;
  insert into public.wb_members (board_id, is_host) values (b.id, true) returning * into m;
  return json_build_object('pin', b.pin, 'token', m.token);
end $$;

-- ---------- everyone on a board (token from wb_join or wb_host_create) ----------

create or replace function public.wb_join(p_pin text)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare b public.wb_boards; m public.wb_members;
begin
  select * into b from public.wb_boards
   where pin = regexp_replace(coalesce(p_pin, ''), '\D', '', 'g') and status = 'live'
     and created_at > now() - interval '12 hours'
   order by id desc limit 1;
  if not found then raise exception 'No board with that code. Check the code on the class screen.'; end if;
  if (select count(*) from public.wb_members where board_id = b.id) >= 300 then raise exception 'This board is full.'; end if;
  insert into public.wb_members (board_id) values (b.id) returning * into m;
  return json_build_object('pin', b.pin, 'token', m.token);
end $$;

-- New marks after p_after (500 at a time), and the board's state.
create or replace function public.wb_state(p_token uuid, p_after bigint default 0)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare m public.wb_members; b public.wb_boards; v_items json; v_last bigint;
begin
  select * into m from public.wb_members where token = p_token;
  if not found then raise exception 'Board not found.'; end if;
  select * into b from public.wb_boards where id = m.board_id;
  if b.status = 'live' and b.created_at < now() - interval '12 hours' then
    update public.wb_boards set status = 'ended' where id = b.id returning * into b;
  end if;
  if m.last_seen < now() - interval '10 seconds' then
    update public.wb_members set last_seen = now() where id = m.id;
  end if;
  select json_agg(json_build_object('id', t.id, 'i', t.item, 'm', t.member_id = m.id) order by t.id), max(t.id)
    into v_items, v_last
    from (select id, item, member_id from public.wb_items
           where board_id = b.id and id > coalesce(p_after, 0) order by id limit 500) t;
  return json_build_object(
    'pin', b.pin, 'status', b.status, 'locked', b.locked, 'host', m.is_host,
    'people', (select count(*) from public.wb_members where board_id = b.id and last_seen > now() - interval '25 seconds'),
    'items', coalesce(v_items, '[]'::json),
    'more', v_last is not null and exists (select 1 from public.wb_items where board_id = b.id and id > v_last)
  );
end $$;

-- Add one mark. Only known fields are kept, and sizes are limited.
create or replace function public.wb_add(p_token uuid, p_item jsonb)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare m public.wb_members; b public.wb_boards; v_t text; v_item jsonb; v_id bigint; v_ref bigint; v_p jsonb;
begin
  select * into m from public.wb_members where token = p_token;
  if not found then raise exception 'Board not found.'; end if;
  select * into b from public.wb_boards where id = m.board_id;
  if b.status <> 'live' or b.created_at < now() - interval '12 hours' then raise exception 'This board has ended.'; end if;
  if b.locked and not m.is_host then raise exception 'The teacher has locked the board.'; end if;
  if jsonb_typeof(p_item) is distinct from 'object' or octet_length(p_item::text) > 40000 then raise exception 'That mark is too big.'; end if;
  if (select count(*) from public.wb_items where member_id = m.id and created_at > now() - interval '10 seconds') >= 40 then
    raise exception 'Slow down a little, please.';
  end if;
  if (select count(*) from public.wb_items where board_id = b.id) >= 8000 then
    raise exception 'This board is full. Ask the teacher to clear it or start a new one.';
  end if;

  v_t := p_item ->> 't';
  if v_t = 'clear' then
    if not m.is_host then raise exception 'Only the teacher can clear the board.'; end if;
    v_item := jsonb_build_object('t', 'clear');
  elsif v_t = 'del' then
    v_ref := case when jsonb_typeof(p_item -> 'ref') = 'number' then (p_item ->> 'ref')::bigint end;
    if v_ref is null or not exists (
      select 1 from public.wb_items where id = v_ref and board_id = b.id and (member_id = m.id or m.is_host)
    ) then raise exception 'That mark can''t be undone.'; end if;
    v_item := jsonb_build_object('t', 'del', 'ref', v_ref);
  elsif v_t in ('pen', 'hl', 'eraser', 'line', 'rect', 'ellipse', 'text') then
    v_p := p_item -> 'p';
    if coalesce(p_item ->> 'c', '') !~ '^#[0-9A-Fa-f]{6}$'
       or jsonb_typeof(p_item -> 'w') is distinct from 'number' or (p_item ->> 'w')::numeric not between 1 and 120
       or jsonb_typeof(v_p) is distinct from 'array' or jsonb_array_length(v_p) not between 2 and 8000
       or jsonb_array_length(v_p) % 2 <> 0
       or (v_t in ('line', 'rect', 'ellipse') and jsonb_array_length(v_p) <> 4)
       or (v_t = 'text' and jsonb_array_length(v_p) <> 2)
       or exists (select 1 from jsonb_array_elements(v_p) e
                   where jsonb_typeof(e) <> 'number' or (e #>> '{}')::numeric not between -2000 and 4000)
    then raise exception 'That mark could not be saved.'; end if;
    v_item := jsonb_build_object('t', v_t, 'c', p_item -> 'c', 'w', p_item -> 'w', 'p', v_p);
    if v_t = 'text' then
      if jsonb_typeof(p_item -> 's') is distinct from 'string' or char_length(p_item ->> 's') not between 1 and 500 then
        raise exception 'Text can be up to 500 letters.';
      end if;
      v_item := v_item || jsonb_build_object('s', p_item -> 's');
    end if;
  else
    raise exception 'That mark could not be saved.';
  end if;

  insert into public.wb_items (board_id, member_id, item) values (b.id, m.id, v_item) returning id into v_id;
  return json_build_object('id', v_id);
end $$;

-- Teacher only: 'lock', 'unlock' or 'end'.
create or replace function public.wb_host_set(p_token uuid, p_action text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare m public.wb_members;
begin
  select * into m from public.wb_members where token = p_token and is_host;
  if not found then raise exception 'Only the teacher can do that.'; end if;
  if p_action = 'lock' then update public.wb_boards set locked = true where id = m.board_id;
  elsif p_action = 'unlock' then update public.wb_boards set locked = false where id = m.board_id;
  elsif p_action = 'end' then update public.wb_boards set status = 'ended' where id = m.board_id;
  else raise exception 'Unknown action.';
  end if;
end $$;

revoke all on function public.wb_host_create(), public.wb_join(text), public.wb_state(uuid, bigint),
  public.wb_add(uuid, jsonb), public.wb_host_set(uuid, text) from public, anon;
grant execute on function public.wb_host_create() to authenticated;
grant execute on function public.wb_join(text), public.wb_state(uuid, bigint), public.wb_add(uuid, jsonb),
  public.wb_host_set(uuid, text) to anon, authenticated;
