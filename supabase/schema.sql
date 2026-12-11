-- Winlator Community schema
-- Windows games on Android: compatibility, test reports, Winlator presets.
-- Run in the Supabase SQL editor. The app works without Supabase using localStorage.

create extension if not exists "pgcrypto";

do $$
begin
  create type public.compatibility_status as enum (
    'playable',
    'ingame',
    'problems',
    'menu',
    'broken',
    'unknown'
  );
exception
  when duplicate_object then
    alter type public.compatibility_status add value if not exists 'problems';
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 3 and 32),
  reputation integer not null default 0 check (reputation >= 0),
  color text not null default '#e7b96a',
  created_at timestamptz not null default now()
);

create table if not exists public.games (
  id text primary key,
  slug text not null unique,
  title text not null,
  cover text not null,
  genre text not null,
  year integer not null check (year between 1990 and 2100),
  status public.compatibility_status not null default 'unknown',
  score integer not null default 0 check (score between 0 and 100),
  description text not null default '',
  highlights text[] not null default '{}',
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.device_profiles (
  id text primary key,
  manufacturer text not null default '',
  model text not null default '',
  name text not null unique,
  soc text not null,
  chip text not null default '',
  cpu text not null default '',
  gpu text not null,
  ram text not null default '',
  android text not null,
  power numeric(4, 2) not null default 1.0,
  created_at timestamptz not null default now()
);

alter table public.device_profiles add column if not exists manufacturer text not null default '';
alter table public.device_profiles add column if not exists model text not null default '';
alter table public.device_profiles add column if not exists cpu text not null default '';
alter table public.device_profiles add column if not exists ram text not null default '';

create table if not exists public.compatibility_results (
  id text primary key,
  game_id text not null references public.games(id) on delete cascade,
  device_id text not null references public.device_profiles(id) on delete cascade,
  winlator_version text not null default '',
  wine text not null default '',
  box64 text not null default '',
  driver text not null default '',
  dxvk text not null default '',
  vkd3d text not null default '',
  container_resolution text not null default '1280x720',
  preset_id text,
  preset_title text not null default '',
  status public.compatibility_status not null,
  avg_fps integer not null default 0,
  low_1_fps integer not null default 0,
  min_fps integer not null default 0,
  max_fps integer not null default 0,
  temp_c integer,
  power_w numeric(4, 1),
  duration_seconds integer not null default 180,
  notes text not null default '',
  measured_at timestamptz not null default now()
);

alter table public.compatibility_results add column if not exists winlator_version text not null default '';
alter table public.compatibility_results add column if not exists wine text not null default '';
alter table public.compatibility_results add column if not exists box64 text not null default '';
alter table public.compatibility_results add column if not exists driver text not null default '';
alter table public.compatibility_results add column if not exists dxvk text not null default '';
alter table public.compatibility_results add column if not exists vkd3d text not null default '';
alter table public.compatibility_results add column if not exists container_resolution text not null default '1280x720';
alter table public.compatibility_results add column if not exists preset_id text;
alter table public.compatibility_results add column if not exists preset_title text not null default '';
alter table public.compatibility_results add column if not exists power_w numeric(4, 1);
alter table public.compatibility_results add column if not exists duration_seconds integer not null default 180;

create table if not exists public.tests (
  id text primary key,
  author_id uuid references public.profiles(id) on delete set null,
  game_id text not null references public.games(id) on delete cascade,
  device_id text references public.device_profiles(id) on delete set null,
  device_label text not null,
  manufacturer text not null default '',
  model text not null default '',
  cpu text not null default '',
  soc text not null default '',
  gpu text not null default '',
  ram text not null default '',
  android text not null default '',
  winlator_version text not null default '',
  wine text not null default '',
  box64 text not null default '',
  driver text not null default '',
  dxvk text not null default '',
  vkd3d text not null default '',
  components text not null default '',
  container_resolution text not null default '1280x720',
  fps_avg integer not null check (fps_avg between 1 and 240),
  fps_low_1 integer not null default 0 check (fps_low_1 >= 0),
  fps_min integer not null default 0 check (fps_min >= 0),
  fps_max integer not null default 0 check (fps_max >= 0),
  duration_seconds integer not null default 180 check (duration_seconds >= 30),
  temp_c integer,
  power_w numeric(4, 1),
  game_settings jsonb not null default '{}',
  device_settings jsonb not null default '{}',
  video_url text,
  notes text not null default '',
  verified boolean not null default false,
  demo boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.tests add column if not exists manufacturer text not null default '';
alter table public.tests add column if not exists model text not null default '';
alter table public.tests add column if not exists cpu text not null default '';
alter table public.tests add column if not exists ram text not null default '';
alter table public.tests add column if not exists winlator_version text not null default '';
alter table public.tests add column if not exists wine text not null default '';
alter table public.tests add column if not exists box64 text not null default '';
alter table public.tests add column if not exists driver text not null default '';
alter table public.tests add column if not exists dxvk text not null default '';
alter table public.tests add column if not exists vkd3d text not null default '';
alter table public.tests add column if not exists components text not null default '';
alter table public.tests add column if not exists container_resolution text not null default '1280x720';
alter table public.tests add column if not exists fps_max integer not null default 0;
alter table public.tests add column if not exists power_w numeric(4, 1);
alter table public.tests add column if not exists game_settings jsonb not null default '{}';
alter table public.tests add column if not exists device_settings jsonb not null default '{}';
alter table public.tests add column if not exists video_url text;

create table if not exists public.test_screenshots (
  id uuid primary key default gen_random_uuid(),
  test_id text not null references public.tests(id) on delete cascade,
  storage_path text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.presets (
  id text primary key,
  author_id uuid references public.profiles(id) on delete set null,
  game_id text not null references public.games(id) on delete cascade,
  title text not null,
  device_label text not null,
  soc text not null default '',
  cpu text not null default '',
  gpu text not null default '',
  ram text not null default '',
  winlator_version text not null default '',
  wine text not null default '',
  box64 text not null default '',
  driver text not null default '',
  dxvk text not null default '',
  vkd3d text not null default '',
  container_resolution text not null default '1280x720',
  confirmed_fps integer check (confirmed_fps is null or confirmed_fps between 1 and 240),
  version text not null default '1.0',
  description text not null default '',
  container_settings jsonb not null default '{}',
  game_settings jsonb not null default '{}',
  device_settings jsonb not null default '{}',
  tags text[] not null default '{}',
  file_path text,
  file_name text,
  file_size bigint,
  downloads integer not null default 0 check (downloads >= 0),
  rating numeric(3, 2) not null default 0 check (rating between 0 and 5),
  demo boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.presets add column if not exists cpu text not null default '';
alter table public.presets add column if not exists ram text not null default '';
alter table public.presets add column if not exists winlator_version text not null default '';
alter table public.presets add column if not exists wine text not null default '';
alter table public.presets add column if not exists box64 text not null default '';
alter table public.presets add column if not exists driver text not null default '';
alter table public.presets add column if not exists dxvk text not null default '';
alter table public.presets add column if not exists vkd3d text not null default '';
alter table public.presets add column if not exists container_resolution text not null default '1280x720';
alter table public.presets add column if not exists confirmed_fps integer;
alter table public.presets add column if not exists container_settings jsonb not null default '{}';
alter table public.presets add column if not exists game_settings jsonb not null default '{}';
alter table public.presets add column if not exists device_settings jsonb not null default '{}';
alter table public.presets add column if not exists file_path text;
alter table public.presets add column if not exists file_name text;
alter table public.presets add column if not exists file_size bigint;
alter table public.presets add column if not exists downloads integer not null default 0;

create table if not exists public.preset_ratings (
  user_id uuid not null references public.profiles(id) on delete cascade,
  preset_id text not null references public.presets(id) on delete cascade,
  value smallint not null check (value between 1 and 5),
  created_at timestamptz not null default now(),
  primary key (user_id, preset_id)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  test_id text references public.tests(id) on delete cascade,
  preset_id text references public.presets(id) on delete cascade,
  body text not null check (char_length(body) between 2 and 2000),
  created_at timestamptz not null default now(),
  check (num_nonnulls(test_id, preset_id) = 1)
);

create table if not exists public.likes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  test_id text references public.tests(id) on delete cascade,
  preset_id text references public.presets(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (num_nonnulls(test_id, preset_id) = 1),
  unique (user_id, test_id),
  unique (user_id, preset_id)
);

create table if not exists public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  game_id text references public.games(id) on delete cascade,
  preset_id text references public.presets(id) on delete cascade,
  test_id text references public.tests(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (num_nonnulls(game_id, preset_id, test_id) = 1),
  unique (user_id, game_id),
  unique (user_id, preset_id),
  unique (user_id, test_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null default '',
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists tests_game_idx on public.tests(game_id, created_at desc);
create index if not exists tests_author_idx on public.tests(author_id, created_at desc);
create index if not exists presets_game_idx on public.presets(game_id, created_at desc);
create index if not exists compatibility_game_idx on public.compatibility_results(game_id);
create index if not exists comments_test_idx on public.comments(test_id, created_at desc);
create index if not exists notifications_user_idx on public.notifications(user_id, created_at desc);
create index if not exists preset_ratings_preset_idx on public.preset_ratings(preset_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, color)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    '#e7b96a'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.games enable row level security;
alter table public.device_profiles enable row level security;
alter table public.compatibility_results enable row level security;
alter table public.tests enable row level security;
alter table public.test_screenshots enable row level security;
alter table public.presets enable row level security;
alter table public.preset_ratings enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;
alter table public.favorites enable row level security;
alter table public.notifications enable row level security;

create policy "Public catalog is readable" on public.games for select using (true);
create policy "Public devices are readable" on public.device_profiles for select using (true);
create policy "Public compatibility is readable" on public.compatibility_results for select using (true);
create policy "Public tests are readable" on public.tests for select using (true);
create policy "Public screenshots are readable" on public.test_screenshots for select using (true);
create policy "Public presets are readable" on public.presets for select using (true);
create policy "Public ratings are readable" on public.preset_ratings for select using (true);
create policy "Public comments are readable" on public.comments for select using (true);
create policy "Profiles are readable" on public.profiles for select using (true);

create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users insert own tests" on public.tests
  for insert with check (auth.uid() = author_id);
create policy "Authors update own tests" on public.tests
  for update using (auth.uid() = author_id) with check (auth.uid() = author_id);
create policy "Authors delete own tests" on public.tests
  for delete using (auth.uid() = author_id);

create policy "Users insert own presets" on public.presets
  for insert with check (auth.uid() = author_id);
create policy "Authors update own presets" on public.presets
  for update using (auth.uid() = author_id) with check (auth.uid() = author_id);
create policy "Authors delete own presets" on public.presets
  for delete using (auth.uid() = author_id);

create policy "Users insert own screenshots" on public.test_screenshots
  for insert with check (
    exists (select 1 from public.tests t where t.id = test_id and t.author_id = auth.uid())
  );
create policy "Authors delete own screenshots" on public.test_screenshots
  for delete using (
    exists (select 1 from public.tests t where t.id = test_id and t.author_id = auth.uid())
  );

create policy "Users upsert own ratings" on public.preset_ratings
  for insert with check (auth.uid() = user_id);
create policy "Users update own ratings" on public.preset_ratings
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own ratings" on public.preset_ratings
  for delete using (auth.uid() = user_id);

create policy "Users insert own comments" on public.comments
  for insert with check (auth.uid() = author_id);
create policy "Authors delete own comments" on public.comments
  for delete using (auth.uid() = author_id);

create policy "Users read own likes" on public.likes for select using (auth.uid() = user_id);
create policy "Users insert own likes" on public.likes for insert with check (auth.uid() = user_id);
create policy "Users delete own likes" on public.likes for delete using (auth.uid() = user_id);

create policy "Users read own favorites" on public.favorites for select using (auth.uid() = user_id);
create policy "Users insert own favorites" on public.favorites for insert with check (auth.uid() = user_id);
create policy "Users delete own favorites" on public.favorites for delete using (auth.uid() = user_id);

create policy "Users read own notifications" on public.notifications for select using (auth.uid() = user_id);
create policy "Users update own notifications" on public.notifications for update using (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values
  ('test-screenshots', 'test-screenshots', true),
  ('preset-files', 'preset-files', true)
on conflict (id) do nothing;

create policy "Public test screenshots" on storage.objects
  for select using (bucket_id = 'test-screenshots');

create policy "Users upload test screenshots" on storage.objects
  for insert with check (
    bucket_id = 'test-screenshots' and auth.uid() is not null
  );

create policy "Public preset files" on storage.objects
  for select using (bucket_id = 'preset-files');

create policy "Users upload preset files" on storage.objects
  for insert with check (
    bucket_id = 'preset-files' and auth.uid() is not null
  );
