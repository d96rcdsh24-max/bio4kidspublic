-- Sentieri della Natura: classifica asincrona tra famiglie.
-- Da incollare una volta nell'SQL Editor di Supabase (Project → SQL Editor → New query → Run).
-- Richiede "Allow anonymous sign-ins" attivo (Authentication → Sign In / Providers).
--
-- Sicurezza per bambini:
--  * nessun dato personale: ogni dispositivo è un utente anonimo; in classifica ci sono solo
--    un soprannome scelto da una lista fissa, un avatar da una lista fissa e i punteggi;
--  * le tabelle non sono leggibili né scrivibili direttamente: si passa solo dalle funzioni qui sotto;
--  * si entra in una classifica solo con il codice e dopo l'approvazione del genitore che l'ha creata;
--  * niente chat né testo libero dei bambini (il nome della classifica lo scrive un genitore).
-- Lo script si può rieseguire: non cancella i dati esistenti.

create table if not exists public.sn_players (
  id         uuid primary key references auth.users(id) on delete cascade,
  nick       text not null,
  avatar     text not null,
  total      int  not null default 0,
  stars      int  not null default 0,
  cards      int  not null default 0,
  visible    boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.sn_leagues (
  id         uuid primary key default gen_random_uuid(),
  owner      uuid not null unique references auth.users(id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 24),
  code       text not null unique check (code ~ '^[ABCDEFGHJKMNPQRSTUVWXYZ2-9]{6}$'),
  created_at timestamptz not null default now()
);

create table if not exists public.sn_members (
  league_id  uuid not null references public.sn_leagues(id) on delete cascade,
  player_id  uuid not null references auth.users(id) on delete cascade,
  status     text not null check (status in ('pending','approved','blocked')),
  created_at timestamptz not null default now(),
  primary key (league_id, player_id)
);
create index if not exists sn_members_player on public.sn_members(player_id);

-- Row Level Security on, and no policies: nobody can touch the tables directly through the API.
alter table public.sn_players enable row level security;
alter table public.sn_leagues enable row level security;
alter table public.sn_members enable row level security;
revoke all on public.sn_players, public.sn_leagues, public.sn_members from anon, authenticated;

-- ---------- helpers ----------
create or replace function public.sn_uid() returns uuid
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'not signed in' using errcode = '28000'; end if;
  return u;
end $$;

-- Nicknames and avatars must come from the same fixed lists the app uses.
create or replace function public.sn_nick_ok(p text) returns boolean
language sql immutable set search_path = public, pg_temp as $$
  select split_part(p, ' ', 1) = any (array['Volpe','Gufo','Lontra','Riccio','Panda','Tigre','Delfino','Koala','Lince','Tucano','Castoro','Farfalla'])
     and split_part(p, ' ', 2) = any (array['Blu','Verde','Viola','Rosa','Arancione','Celeste','Dorato','Argento'])
     and split_part(p, ' ', 3) = ''
$$;
create or replace function public.sn_avatar_ok(p text) returns boolean
language sql immutable set search_path = public, pg_temp as $$
  select p = any (array['🦊','🦉','🦦','🦔','🐼','🐯','🐬','🐨','🐱','🦜','🦫','🦋','🐢','🐙'])
$$;

-- Status of the caller in a league: owner, approved, pending, blocked or none.
create or replace function public.sn_status(p_league uuid, p_owner uuid, p_me uuid) returns text
language sql stable security definer set search_path = public, pg_temp as $$
  select case when p_owner = p_me then 'owner'
              else coalesce((select status from public.sn_members where league_id = p_league and player_id = p_me), 'none') end
$$;

-- ---------- API (called by the app) ----------

-- Save my public profile and scores. Scores are clamped to what the game can award.
create or replace function public.sn_save_me(p_nick text, p_avatar text, p_total int, p_stars int, p_cards int, p_visible boolean default true)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sn_uid();
begin
  if not public.sn_nick_ok(p_nick) then raise exception 'nickname not allowed' using errcode = '22023'; end if;
  if not public.sn_avatar_ok(p_avatar) then raise exception 'avatar not allowed' using errcode = '22023'; end if;
  insert into public.sn_players as p (id, nick, avatar, total, stars, cards, visible, updated_at)
  values (me, p_nick, p_avatar, least(greatest(coalesce(p_total,0),0),10000), least(greatest(coalesce(p_stars,0),0),60),
          least(greatest(coalesce(p_cards,0),0),200), coalesce(p_visible,true), now())
  on conflict (id) do update set nick = excluded.nick, avatar = excluded.avatar, total = excluded.total,
     stars = excluded.stars, cards = excluded.cards, visible = excluded.visible, updated_at = now();
end $$;

-- Create (or return) the league owned by this device. The code is generated here.
create or replace function public.sn_create_league(p_name text)
returns json language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sn_uid(); l public.sn_leagues; c text; n text := left(btrim(coalesce(p_name,'')), 24);
begin
  select * into l from public.sn_leagues where owner = me;
  if found then return json_build_object('name', l.name, 'code', l.code); end if;
  if n = '' then raise exception 'name required' using errcode = '22023'; end if;
  loop
    c := (select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + (get_byte(uuid_send(gen_random_uuid()), 0) % 31), 1), '') from generate_series(1,6));
    begin
      insert into public.sn_leagues(owner, name, code) values (me, n, c) returning * into l;
      exit;
    exception when unique_violation then
      if exists (select 1 from public.sn_leagues where owner = me) then raise; end if;
    end;
  end loop;
  return json_build_object('name', l.name, 'code', l.code);
end $$;

-- Look up a league by code (name and my status only).
create or replace function public.sn_find_league(p_code text)
returns json language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sn_uid(); l public.sn_leagues;
begin
  select * into l from public.sn_leagues where code = upper(btrim(p_code));
  if not found then return null; end if;
  return json_build_object('name', l.name, 'code', l.code, 'status', public.sn_status(l.id, l.owner, me));
end $$;

-- Ask to join a league. At most 10 leagues per device.
create or replace function public.sn_join(p_code text)
returns json language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sn_uid(); l public.sn_leagues;
begin
  select * into l from public.sn_leagues where code = upper(btrim(p_code));
  if not found then return null; end if;
  if l.owner <> me and not exists (select 1 from public.sn_members where league_id = l.id and player_id = me) then
    if (select count(*) from public.sn_members where player_id = me) >= 10 then
      raise exception 'too many leagues' using errcode = '22023'; end if;
    insert into public.sn_members(league_id, player_id, status) values (l.id, me, 'pending');
  end if;
  return json_build_object('name', l.name, 'code', l.code, 'status', public.sn_status(l.id, l.owner, me));
end $$;

-- Leave a league I joined (a blocked request stays blocked so it cannot be re-sent).
create or replace function public.sn_leave(p_code text)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sn_uid();
begin
  delete from public.sn_members m using public.sn_leagues l
   where m.league_id = l.id and l.code = upper(btrim(p_code)) and m.player_id = me and m.status <> 'blocked';
end $$;

-- All leagues I own or asked to join, with my status.
create or replace function public.sn_my_leagues()
returns json language sql security definer set search_path = public, pg_temp as $$
  select coalesce(json_agg(x order by x.ord, x.name), '[]'::json) from (
    select l.name, l.code, 'owner' as status, 0 as ord from public.sn_leagues l where l.owner = public.sn_uid()
    union all
    select l.name, l.code, m.status, 1 from public.sn_members m join public.sn_leagues l on l.id = m.league_id
     where m.player_id = public.sn_uid()
  ) x
$$;

-- Owner view of my league: pending requests and approved members.
create or replace function public.sn_my_league()
returns json language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sn_uid(); l public.sn_leagues;
begin
  select * into l from public.sn_leagues where owner = me;
  if not found then return null; end if;
  return json_build_object('name', l.name, 'code', l.code,
    'pending', (select coalesce(json_agg(json_build_object('id', m.player_id, 'nick', coalesce(p.nick,'Esploratore'), 'avatar', coalesce(p.avatar,'🐾')) order by m.created_at), '[]'::json)
                  from public.sn_members m left join public.sn_players p on p.id = m.player_id where m.league_id = l.id and m.status = 'pending'),
    'members', (select coalesce(json_agg(json_build_object('id', m.player_id, 'nick', coalesce(p.nick,'Esploratore'), 'avatar', coalesce(p.avatar,'🐾')) order by p.nick), '[]'::json)
                  from public.sn_members m left join public.sn_players p on p.id = m.player_id where m.league_id = l.id and m.status = 'approved'));
end $$;

-- Owner approves, blocks or removes a player (removing blocks, so the request cannot come back by itself).
create or replace function public.sn_set_member(p_player uuid, p_status text)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sn_uid(); l public.sn_leagues;
begin
  if p_status not in ('approved','blocked') then raise exception 'bad status' using errcode = '22023'; end if;
  select * into l from public.sn_leagues where owner = me;
  if not found then raise exception 'no league' using errcode = '42501'; end if;
  if p_status = 'approved' and (select count(*) from public.sn_members where league_id = l.id and status = 'approved') >= 39 then
    raise exception 'league full' using errcode = '22023'; end if;
  update public.sn_members set status = p_status where league_id = l.id and player_id = p_player;
end $$;

-- The leaderboard, only for the owner and approved members. No ids are returned.
create or replace function public.sn_board(p_code text)
returns json language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sn_uid(); l public.sn_leagues; st text;
begin
  select * into l from public.sn_leagues where code = upper(btrim(p_code));
  if not found then return null; end if;
  st := public.sn_status(l.id, l.owner, me);
  if st not in ('owner','approved') then return json_build_object('name', l.name, 'status', st, 'players', '[]'::json); end if;
  return json_build_object('name', l.name, 'status', st, 'players', (
    select coalesce(json_agg(json_build_object('nick', p.nick, 'avatar', p.avatar, 'total', p.total, 'stars', p.stars, 'cards', p.cards, 'me', p.id = me)
                    order by p.total desc, p.stars desc, p.nick), '[]'::json)
      from public.sn_players p
     where p.visible and (p.id = l.owner or p.id in (select player_id from public.sn_members where league_id = l.id and status = 'approved'))));
end $$;

-- Delete everything this device stored online (profile, requests, own league).
create or replace function public.sn_delete_me()
returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare me uuid := public.sn_uid();
begin
  delete from public.sn_leagues where owner = me;
  delete from public.sn_members where player_id = me;
  delete from public.sn_players where id = me;
end $$;

-- Internal helpers: nobody calls them through the API (Supabase grants new functions to its roles by default).
revoke all on function public.sn_uid(), public.sn_nick_ok(text), public.sn_avatar_ok(text), public.sn_status(uuid,uuid,uuid)
  from public, anon, authenticated;
-- API: only signed-in (anonymous) devices, never the bare public key.
revoke all on function public.sn_save_me(text,text,int,int,int,boolean), public.sn_create_league(text), public.sn_find_league(text),
  public.sn_join(text), public.sn_leave(text), public.sn_my_leagues(), public.sn_my_league(), public.sn_set_member(uuid,text),
  public.sn_board(text), public.sn_delete_me() from public, anon;
grant execute on function public.sn_save_me(text,text,int,int,int,boolean), public.sn_create_league(text), public.sn_find_league(text),
  public.sn_join(text), public.sn_leave(text), public.sn_my_leagues(), public.sn_my_league(), public.sn_set_member(uuid,text),
  public.sn_board(text), public.sn_delete_me() to authenticated;
