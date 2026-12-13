-- Amanar database. Run once in Supabase: SQL Editor > New query > paste > Run.
-- Everything is in one transaction: if any line fails, nothing is changed.

begin;

-- ============================================================ TABLES

create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 2 and 40),
  home_base    text not null default '' check (char_length(home_base) <= 60),
  bio          text not null default '' check (char_length(bio) <= 400),
  interests    text[] not null default '{}'
               check (interests <@ array['hiking','surf','food','desert','culture','nightlife']),
  -- Path inside the "avatars" bucket; always in the member's own folder.
  avatar_path  text check (avatar_path is null or avatar_path like id::text || '/%'),
  created_at   timestamptz not null default now()
);

-- Who may post experiences. Not writable through the website at all:
-- add people from the SQL editor (see SETUP.md).
create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.cities (
  slug          text primary key check (slug ~ '^[a-z0-9-]+$'),
  name          text not null,
  kicker        text not null default '',
  tagline       text not null default '',
  intro         text[] not null default '{}',
  highlights    jsonb not null default '[]',   -- [{"title": "...", "text": "..."}]
  best_time     text not null default '',
  getting_there text not null default '',
  budget        text not null default '',
  photo         text not null default '',
  sort          int  not null default 0
);

create table public.experiences (
  id             uuid primary key default gen_random_uuid(),
  title          text not null check (char_length(btrim(title)) between 4 and 90),
  summary        text not null default '' check (char_length(summary) <= 300),
  description    text not null default '' check (char_length(description) <= 4000),
  city_slug      text not null references public.cities (slug) on update cascade,
  activity       text not null
                 check (activity in ('hiking','surf','food','desert','culture','nightlife')),
  starts_at      timestamptz not null,
  duration_label text not null check (char_length(duration_label) between 1 and 30),
  group_size     int  not null check (group_size between 2 and 30),
  -- Kept up to date by a trigger on bookings. The check below is what makes
  -- overbooking impossible, whatever the website does.
  spots_taken    int  not null default 0,
  price_mad      int  not null check (price_mad between 0 and 50000),
  badge          text not null default '' check (char_length(badge) <= 30),
  included       text[] not null default '{}',
  host_name      text not null check (char_length(btrim(host_name)) between 2 and 60),
  host_bio       text not null default '' check (char_length(host_bio) <= 400),
  photo          text not null default '',
  status         text not null default 'draft' check (status in ('draft','published','cancelled')),
  is_sample      boolean not null default false,
  featured_until timestamptz,
  created_by     uuid default auth.uid() references auth.users (id) on delete set null,
  created_at     timestamptz not null default now(),
  constraint spots_within_group check (spots_taken between 0 and group_size)
);
create index experiences_upcoming on public.experiences (starts_at) where status = 'published';
create index experiences_city on public.experiences (city_slug);

-- Separate table so the exact place is shown only to people who joined.
create table public.meeting_points (
  experience_id uuid primary key references public.experiences (id) on delete cascade,
  details       text not null check (char_length(details) between 1 and 500)
);

create table public.bookings (
  experience_id uuid not null references public.experiences (id) on delete cascade,
  user_id       uuid not null references public.profiles (id) on delete cascade,
  party_size    int  not null default 1 check (party_size between 1 and 5),
  joined_at     timestamptz not null default now(),
  primary key (experience_id, user_id)
);
create index bookings_user on public.bookings (user_id);

create table public.messages (
  id            bigint generated always as identity primary key,
  experience_id uuid not null references public.experiences (id) on delete cascade,
  user_id       uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body          text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at    timestamptz not null default now()
);
create index messages_thread on public.messages (experience_id, id);
create index messages_user on public.messages (user_id, created_at);

-- Contact form, host applications and app waiting list.
create table public.enquiries (
  id         bigint generated always as identity primary key,
  kind       text not null check (kind in ('contact','host','app')),
  name       text not null default '' check (char_length(name) <= 80),
  email      text not null check (char_length(email) <= 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  city       text not null default '' check (char_length(city) <= 80),
  message    text not null default '' check (char_length(message) <= 3000),
  handled    boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================ FUNCTIONS

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

create function public.has_joined(p_experience uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.bookings
    where experience_id = p_experience and user_id = auth.uid()
  );
$$;

-- Every new account gets a profile.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := left(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 40);
begin
  if char_length(v_name) < 2 then v_name := 'Traveler'; end if;
  insert into public.profiles (id, display_name) values (new.id, v_name);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.sync_spots_taken() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op <> 'INSERT' then
    update public.experiences set spots_taken = spots_taken - old.party_size
    where id = old.experience_id;
  end if;
  if tg_op <> 'DELETE' then
    update public.experiences set spots_taken = spots_taken + new.party_size
    where id = new.experience_id;
  end if;
  return null;
end $$;
create trigger bookings_sync_spots after insert or update or delete on public.bookings
  for each row execute function public.sync_spots_taken();

create function public.join_experience(p_experience uuid, p_party int default 1) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_exp public.experiences;
  v_left int;
begin
  if v_uid is null then raise exception 'Please log in to join.'; end if;
  if p_party is null or p_party not between 1 and 5 then
    raise exception 'You can join with 1 to 5 people.';
  end if;
  -- Row lock: two people going for the last spot are handled one after the other.
  select * into v_exp from public.experiences where id = p_experience for update;
  if not found or v_exp.status <> 'published' then
    raise exception 'This experience is not open for joining.';
  end if;
  if v_exp.starts_at <= now() then raise exception 'This experience has already started.'; end if;
  if exists (select 1 from public.bookings where experience_id = p_experience and user_id = v_uid) then
    raise exception 'You have already joined this group.';
  end if;
  v_left := v_exp.group_size - v_exp.spots_taken;
  if v_left <= 0 then raise exception 'This group is full.'; end if;
  if p_party > v_left then
    raise exception 'Only % % left in this group.', v_left, case when v_left = 1 then 'spot' else 'spots' end;
  end if;
  insert into public.bookings (experience_id, user_id, party_size)
  values (p_experience, v_uid, p_party);
end $$;

create function public.leave_experience(p_experience uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Please log in first.'; end if;
  if exists (select 1 from public.experiences where id = p_experience and starts_at <= now()) then
    raise exception 'This experience has already started.';
  end if;
  delete from public.bookings where experience_id = p_experience and user_id = auth.uid();
  if not found then raise exception 'You are not in this group.'; end if;
end $$;

-- Experience of the week: runs until the next Sunday 20:00, Morocco time
-- (the one after, if that is less than a day away).
create function public.set_weekly_pick(p_experience uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_local timestamp := now() at time zone 'Africa/Casablanca';
  v_end   timestamp := date_trunc('week', now() at time zone 'Africa/Casablanca')
                       + interval '6 days 20 hours';
begin
  if not public.is_admin() then raise exception 'Admins only.'; end if;
  if v_end <= v_local + interval '1 day' then v_end := v_end + interval '7 days'; end if;
  update public.experiences set featured_until = null where featured_until is not null;
  update public.experiences set featured_until = v_end at time zone 'Africa/Casablanca'
  where id = p_experience;
end $$;

create function public.limit_message_rate() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.messages
      where user_id = new.user_id and created_at > now() - interval '1 minute') >= 10 then
    raise exception 'You are sending messages too quickly. Wait a moment and try again.';
  end if;
  return new;
end $$;
create trigger messages_rate_limit before insert on public.messages
  for each row execute function public.limit_message_rate();

-- ============================================================ ACCESS RULES
-- The website's publishable key is visible to everyone. These rules are the
-- security: nothing below may be loosened without thinking about strangers.

alter table public.profiles       enable row level security;
alter table public.admins         enable row level security;
alter table public.cities         enable row level security;
alter table public.experiences    enable row level security;
alter table public.meeting_points enable row level security;
alter table public.bookings       enable row level security;
alter table public.messages       enable row level security;
alter table public.enquiries      enable row level security;

revoke all on public.profiles, public.admins, public.cities, public.experiences,
  public.meeting_points, public.bookings, public.messages, public.enquiries
  from anon, authenticated;

-- Profiles: members see members, and edit only themselves.
grant select on public.profiles to authenticated;
grant update (display_name, home_base, bio, interests, avatar_path) on public.profiles to authenticated;
create policy "members read profiles" on public.profiles for select to authenticated using (true);
create policy "edit own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Cities: public to read, admins edit.
grant select on public.cities to anon, authenticated;
grant insert, update, delete on public.cities to authenticated;
create policy "anyone reads cities" on public.cities for select to anon, authenticated using (true);
create policy "admins add cities" on public.cities for insert to authenticated with check ((select public.is_admin()));
create policy "admins edit cities" on public.cities for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins delete cities" on public.cities for delete to authenticated using ((select public.is_admin()));

-- Experiences: drafts are admin-only. spots_taken and featured_until are not
-- in the column lists, so even an admin can only change them via the functions.
grant select on public.experiences to anon, authenticated;
grant insert (title, summary, description, city_slug, activity, starts_at, duration_label, group_size,
  price_mad, badge, included, host_name, host_bio, photo, status, is_sample) on public.experiences to authenticated;
grant update (title, summary, description, city_slug, activity, starts_at, duration_label, group_size,
  price_mad, badge, included, host_name, host_bio, photo, status, is_sample) on public.experiences to authenticated;
grant delete on public.experiences to authenticated;
create policy "anyone reads posted experiences" on public.experiences for select to anon, authenticated
  using (status <> 'draft');
create policy "admins read all experiences" on public.experiences for select to authenticated
  using ((select public.is_admin()));
create policy "admins post experiences" on public.experiences for insert to authenticated
  with check ((select public.is_admin()));
create policy "admins edit experiences" on public.experiences for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins delete experiences" on public.experiences for delete to authenticated
  using ((select public.is_admin()));

grant select, insert, update, delete on public.meeting_points to authenticated;
create policy "crew reads meeting point" on public.meeting_points for select to authenticated
  using (public.has_joined(experience_id) or (select public.is_admin()));
create policy "admins add meeting point" on public.meeting_points for insert to authenticated
  with check ((select public.is_admin()));
create policy "admins edit meeting point" on public.meeting_points for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins delete meeting point" on public.meeting_points for delete to authenticated
  using ((select public.is_admin()));

-- Bookings: created only by join_experience(). Members see who is going to
-- upcoming groups, but not where other people have been in the past.
grant select, delete on public.bookings to authenticated;
create policy "read own or upcoming bookings" on public.bookings for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.is_admin())
    or exists (select 1 from public.experiences e
               where e.id = experience_id and e.status = 'published' and e.starts_at > now())
  );
create policy "admins remove bookings" on public.bookings for delete to authenticated
  using ((select public.is_admin()));

-- Group chat: any member can read and ask before joining.
grant select, delete on public.messages to authenticated;
grant insert (experience_id, body) on public.messages to authenticated;
create policy "members read chat" on public.messages for select to authenticated
  using (exists (select 1 from public.experiences e where e.id = experience_id));
create policy "members write chat" on public.messages for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.experiences e where e.id = experience_id and e.status = 'published')
  );
create policy "delete own message or admin" on public.messages for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

-- Enquiries: anyone can send, only admins can read.
grant insert (kind, name, email, city, message) on public.enquiries to anon, authenticated;
grant select, delete, update (handled) on public.enquiries to authenticated;
create policy "anyone sends enquiries" on public.enquiries for insert to anon, authenticated with check (true);
create policy "admins read enquiries" on public.enquiries for select to authenticated using ((select public.is_admin()));
create policy "admins update enquiries" on public.enquiries for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins delete enquiries" on public.enquiries for delete to authenticated using ((select public.is_admin()));

revoke execute on function public.is_admin(), public.has_joined(uuid), public.handle_new_user(),
  public.sync_spots_taken(), public.join_experience(uuid, int), public.leave_experience(uuid),
  public.set_weekly_pick(uuid), public.limit_message_rate()
  from public, anon, authenticated;
grant execute on function public.is_admin(), public.has_joined(uuid), public.join_experience(uuid, int),
  public.leave_experience(uuid), public.set_weekly_pick(uuid) to authenticated;

-- ============================================================ PHOTO STORAGE

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('avatars', 'avatars', true, 2097152, array['image/jpeg','image/png','image/webp']),
  ('experience-photos', 'experience-photos', true, 5242880, array['image/jpeg','image/png','image/webp']);

create policy "members read own avatar files" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "members upload own avatar" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "members delete own avatar" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "admins read experience photo files" on storage.objects for select to authenticated
  using (bucket_id = 'experience-photos' and (select public.is_admin()));
create policy "admins upload experience photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'experience-photos' and (select public.is_admin()));
create policy "admins delete experience photos" on storage.objects for delete to authenticated
  using (bucket_id = 'experience-photos' and (select public.is_admin()));

-- Live chat updates.
alter publication supabase_realtime add table public.messages;

commit;
