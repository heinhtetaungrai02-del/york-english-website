-- =========================================================
-- YORK ENGLISH: live quiz game
-- (run once in Supabase → SQL Editor; safe to run again)
--
-- A teacher starts a game in the teacher portal (js/live-quiz.js)
-- and shows the 6-digit PIN on the class screen. Students open
-- yorkedu.study/play (js/play.js), type the PIN and a name, and
-- answer on their phones. No student account is needed: each player
-- gets a secret token when they join, and every player action goes
-- through the quiz_join / quiz_play_* functions below. The game
-- tables themselves can't be read directly.
-- =========================================================

-- Quizzes teachers write and save.
create table if not exists public.quiz_sets (
  id bigint generated always as identity primary key,
  teacher_id uuid not null default auth.uid() references public.teachers (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  seconds int not null default 20 check (seconds between 5 and 120),
  questions jsonb not null default '[]'::jsonb check (jsonb_typeof(questions) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists quiz_sets_teacher on public.quiz_sets (teacher_id);
alter table public.quiz_sets enable row level security;
drop policy if exists "quiz sets: own" on public.quiz_sets;
create policy "quiz sets: own" on public.quiz_sets for all to authenticated
  using (teacher_id = (select auth.uid()) and (select public.is_teacher()))
  with check (teacher_id = (select auth.uid()) and (select public.is_teacher()));
drop policy if exists "known device" on public.quiz_sets;
create policy "known device" on public.quiz_sets as restrictive for all to authenticated
  using ((select public.device_ok())) with check ((select public.device_ok()));

-- Games, players and answers: only through the functions below.
create table if not exists public.quiz_games (
  id bigint generated always as identity primary key,
  pin text not null,
  host_id uuid not null references public.teachers (id) on delete cascade,
  title text not null,
  questions jsonb not null,            -- [{ q, a: [2–4 answers], c: correct index, x: explanation }]
  seconds int not null default 20,
  status text not null default 'lobby' check (status in ('lobby', 'question', 'reveal', 'finished')),
  q_index int not null default -1,
  q_started_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists quiz_games_live_pin on public.quiz_games (pin) where status <> 'finished';
create index if not exists quiz_games_host on public.quiz_games (host_id);

create table if not exists public.quiz_players (
  id bigint generated always as identity primary key,
  game_id bigint not null references public.quiz_games (id) on delete cascade,
  name text not null,
  avatar jsonb not null default '{}'::jsonb,  -- { type, eyes, mouth, hat, glasses, bg } from js/avatar.js
  token uuid not null default gen_random_uuid() unique,
  score int not null default 0,
  removed boolean not null default false,
  joined_at timestamptz not null default now()
);
alter table public.quiz_players add column if not exists avatar jsonb not null default '{}'::jsonb;
create unique index if not exists quiz_players_name on public.quiz_players (game_id, lower(name)) where not removed;

create table if not exists public.quiz_answers (
  player_id bigint not null references public.quiz_players (id) on delete cascade,
  game_id bigint not null references public.quiz_games (id) on delete cascade,
  q_index int not null,
  choice int not null,
  correct boolean not null,
  points int not null default 0,
  answered_at timestamptz not null default now(),
  primary key (player_id, q_index)
);
create index if not exists quiz_answers_game on public.quiz_answers (game_id, q_index);

alter table public.quiz_games enable row level security;
alter table public.quiz_players enable row level security;
alter table public.quiz_answers enable row level security;
revoke all on public.quiz_games, public.quiz_players, public.quiz_answers from anon, authenticated;

-- ---------- teacher (host) ----------

-- The host's own game (and a known device), or an error.
create or replace function public.quiz_my_game(p_game bigint)
returns public.quiz_games
language plpgsql
stable
security definer
set search_path = ''
as $$
declare g public.quiz_games;
begin
  if not public.device_ok() then raise exception 'Please sign in again and type the code from your email.'; end if;
  select * into g from public.quiz_games where id = p_game and host_id = (select auth.uid());
  if not found then raise exception 'Game not found.'; end if;
  return g;
end $$;

create or replace function public.quiz_host_create(p_title text, p_questions jsonb, p_seconds int default 20)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare g public.quiz_games; v_pin text; v_tries int := 0;
begin
  if not public.is_teacher() then raise exception 'Only teachers can start a live quiz.'; end if;
  if not public.device_ok() then raise exception 'Please sign in again and type the code from your email.'; end if;
  if jsonb_typeof(p_questions) is distinct from 'array' or jsonb_array_length(p_questions) = 0 then raise exception 'Add at least one question.'; end if;
  if jsonb_array_length(p_questions) > 100 then raise exception 'A live quiz can have up to 100 questions.'; end if;
  -- tidy up: old games end, and games older than 30 days are deleted
  update public.quiz_games set status = 'finished'
   where status <> 'finished' and (created_at < now() - interval '6 hours' or host_id = (select auth.uid()));
  delete from public.quiz_games where created_at < now() - interval '30 days';
  loop
    v_pin := lpad(floor(random() * 1000000)::int::text, 6, '0');
    exit when not exists (select 1 from public.quiz_games where pin = v_pin and status <> 'finished');
    v_tries := v_tries + 1;
    if v_tries > 50 then raise exception 'Please try again.'; end if;
  end loop;
  insert into public.quiz_games (pin, host_id, title, questions, seconds)
  values (v_pin, (select auth.uid()), left(coalesce(nullif(trim(p_title), ''), 'Live quiz'), 120), p_questions,
          greatest(5, least(120, coalesce(p_seconds, 20))))
  returning * into g;
  return json_build_object('id', g.id, 'pin', g.pin);
end $$;

-- p_action: 'next' (start / next question, or finish after the last), 'reveal', 'end'.
-- p_from: the question number the host is looking at, so a double click can't skip one.
create or replace function public.quiz_host_step(p_game bigint, p_action text, p_from int default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare g public.quiz_games;
begin
  g := public.quiz_my_game(p_game);
  if p_from is not null and p_from <> g.q_index then return; end if;
  if p_action = 'next' and g.status in ('lobby', 'reveal') then
    if g.q_index + 1 >= jsonb_array_length(g.questions) then
      update public.quiz_games set status = 'finished' where id = g.id;
    else
      update public.quiz_games set status = 'question', q_index = g.q_index + 1, q_started_at = now() where id = g.id;
    end if;
  elsif p_action = 'reveal' and g.status = 'question' then
    update public.quiz_games set status = 'reveal' where id = g.id;
  elsif p_action = 'end' then
    update public.quiz_games set status = 'finished' where id = g.id;
  end if;
end $$;

create or replace function public.quiz_host_kick(p_game bigint, p_player bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare g public.quiz_games;
begin
  g := public.quiz_my_game(p_game);
  update public.quiz_players set removed = true where id = p_player and game_id = g.id;
end $$;

create or replace function public.quiz_host_state(p_game bigint)
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
declare g public.quiz_games;
begin
  g := public.quiz_my_game(p_game);
  return json_build_object(
    'id', g.id, 'pin', g.pin, 'title', g.title, 'status', g.status, 'index', g.q_index,
    'total', jsonb_array_length(g.questions), 'seconds', g.seconds,
    'left', case when g.status = 'question'
                 then greatest(0, extract(epoch from (g.q_started_at + make_interval(secs => g.seconds) - now()))) end,
    'question', case when g.q_index >= 0 then g.questions -> g.q_index end,
    'players', coalesce((
      select json_agg(json_build_object('id', p.id, 'name', p.name, 'score', p.score, 'avatar', p.avatar) order by p.score desc, p.joined_at)
      from public.quiz_players p where p.game_id = g.id and not p.removed), '[]'::json),
    'counts', (
      select json_agg(coalesce(c.n, 0) order by i.i)
      from generate_series(0, 3) i(i)
      left join (
        select a.choice, count(*) as n from public.quiz_answers a
        join public.quiz_players p on p.id = a.player_id and not p.removed
        where a.game_id = g.id and a.q_index = g.q_index group by a.choice
      ) c on c.choice = i.i),
    'answered', (
      select count(*) from public.quiz_answers a
      join public.quiz_players p on p.id = a.player_id and not p.removed
      where a.game_id = g.id and a.q_index = g.q_index)
  );
end $$;

-- ---------- students (players, no account) ----------

drop function if exists public.quiz_join(text, text);
create or replace function public.quiz_join(p_pin text, p_name text, p_avatar jsonb default '{}'::jsonb)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare g public.quiz_games; pl public.quiz_players;
        v_name text := regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g');
        v_avatar jsonb := '{}'::jsonb;
begin
  -- keep only the known avatar parts, each a short plain word
  if jsonb_typeof(p_avatar) = 'object' then
    select coalesce(jsonb_object_agg(e.k, e.v), '{}'::jsonb) into v_avatar
    from jsonb_each_text(p_avatar) e(k, v)
    where e.k in ('type', 'eyes', 'mouth', 'hat', 'glasses', 'bg') and e.v ~ '^[a-z0-9_-]{1,20}$';
  end if;
  select * into g from public.quiz_games
   where pin = trim(coalesce(p_pin, '')) and status <> 'finished' and created_at > now() - interval '6 hours'
   order by id desc limit 1;
  if not found then raise exception 'No game with that PIN. Check the number on the screen.'; end if;
  if char_length(v_name) < 1 or char_length(v_name) > 20 then raise exception 'Please type your name (up to 20 letters).'; end if;
  if (select count(*) from public.quiz_players where game_id = g.id and not removed) >= 100 then raise exception 'This game is full.'; end if;
  if exists (select 1 from public.quiz_players where game_id = g.id and not removed and lower(name) = lower(v_name)) then
    raise exception 'Someone in this game already has that name. Please add a letter or number.';
  end if;
  insert into public.quiz_players (game_id, name, avatar) values (g.id, v_name, v_avatar) returning * into pl;
  return json_build_object('token', pl.token, 'name', pl.name, 'title', g.title, 'avatar', pl.avatar);
end $$;

create or replace function public.quiz_play_state(p_token uuid)
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
declare pl public.quiz_players; g public.quiz_games; q jsonb; my public.quiz_answers; v_rank int;
        v_hide boolean; v_score int;
begin
  select * into pl from public.quiz_players where token = p_token;
  if not found then raise exception 'Game not found.'; end if;
  if pl.removed then return json_build_object('status', 'removed'); end if;
  select * into g from public.quiz_games where id = pl.game_id;
  q := case when g.q_index >= 0 and g.status in ('question', 'reveal') then g.questions -> g.q_index end;
  select * into my from public.quiz_answers where player_id = pl.id and q_index = g.q_index;
  -- while a question is open, keep this question's result secret (shown at the reveal)
  v_hide := g.status = 'question';
  v_score := pl.score - case when v_hide then coalesce(my.points, 0) else 0 end;
  select count(*) + 1 into v_rank from public.quiz_players where game_id = g.id and not removed and score > pl.score;
  return json_build_object(
    'status', g.status, 'title', g.title, 'name', pl.name, 'avatar', pl.avatar, 'index', g.q_index,
    'total', jsonb_array_length(g.questions), 'seconds', g.seconds,
    'left', case when g.status = 'question'
                 then greatest(0, extract(epoch from (g.q_started_at + make_interval(secs => g.seconds) - now()))) end,
    'question', case when q is not null then jsonb_build_object('q', q -> 'q', 'a', q -> 'a') end,
    'correct', case when g.status = 'reveal' then (q ->> 'c')::int end,
    'answered', my.player_id is not null, 'choice', my.choice,
    'right', case when v_hide then null else my.correct end,
    'points', case when v_hide then null else my.points end,
    'score', v_score, 'rank', case when v_hide then null else v_rank end,
    'players', (select count(*) from public.quiz_players where game_id = g.id and not removed),
    'top', case when g.status = 'finished' then (
      select json_agg(json_build_object('name', t.name, 'score', t.score, 'avatar', t.avatar) order by t.score desc, t.joined_at)
      from (select name, score, avatar, joined_at from public.quiz_players
            where game_id = g.id and not removed order by score desc, joined_at limit 3) t) end
  );
end $$;

-- Points: 500 for a right answer, plus up to 500 more for answering quickly.
create or replace function public.quiz_play_answer(p_token uuid, p_index int, p_choice int)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare pl public.quiz_players; g public.quiz_games; v_left numeric; v_ok boolean; v_pts int;
begin
  select * into pl from public.quiz_players where token = p_token and not removed;
  if not found then raise exception 'Game not found.'; end if;
  select * into g from public.quiz_games where id = pl.game_id;
  if g.status <> 'question' or g.q_index <> p_index then raise exception 'Too late: this question has closed.'; end if;
  v_left := extract(epoch from (g.q_started_at + make_interval(secs => g.seconds) - now()));
  if v_left < -1 then raise exception 'Too late: time is up.'; end if;
  if p_choice is null or p_choice < 0 or p_choice >= jsonb_array_length(g.questions -> p_index -> 'a') then
    raise exception 'Please choose an answer.';
  end if;
  v_ok := p_choice = (g.questions -> p_index ->> 'c')::int;
  v_pts := case when v_ok then 500 + round(500 * greatest(0, least(1, v_left / g.seconds)))::int else 0 end;
  insert into public.quiz_answers (player_id, game_id, q_index, choice, correct, points)
  values (pl.id, g.id, p_index, p_choice, v_ok, v_pts)
  on conflict (player_id, q_index) do nothing;
  if found then update public.quiz_players set score = score + v_pts where id = pl.id; end if;
  return json_build_object('ok', true);
end $$;

revoke all on function public.quiz_my_game(bigint), public.quiz_host_create(text, jsonb, int),
  public.quiz_host_step(bigint, text, int), public.quiz_host_kick(bigint, bigint), public.quiz_host_state(bigint),
  public.quiz_join(text, text, jsonb), public.quiz_play_state(uuid), public.quiz_play_answer(uuid, int, int) from public, anon;
grant execute on function public.quiz_my_game(bigint), public.quiz_host_create(text, jsonb, int),
  public.quiz_host_step(bigint, text, int), public.quiz_host_kick(bigint, bigint), public.quiz_host_state(bigint)
  to authenticated;
grant execute on function public.quiz_join(text, text, jsonb), public.quiz_play_state(uuid), public.quiz_play_answer(uuid, int, int)
  to anon, authenticated;
