-- PostgreSQL / Supabase schema for the scalable authenticated phase.
-- The current MVP works without a database (guest profile in localStorage).

create extension if not exists pgcrypto;

create type public.sensitivity_level as enum ('low', 'medium', 'high');
create type public.alert_level as enum ('moderate', 'high', 'very_high');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  default_lat double precision,
  default_lon double precision,
  location_label text,
  timezone text default 'Europe/Madrid',
  alert_from public.alert_level not null default 'high',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_allergies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  pollen_key text not null check (
    pollen_key in (
      'alder_pollen','birch_pollen','grass_pollen',
      'mugwort_pollen','olive_pollen','ragweed_pollen'
    )
  ),
  sensitivity public.sensitivity_level not null default 'medium',
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  unique(user_id, pollen_key)
);

create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create table public.alert_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  pollen_key text not null,
  level public.alert_level not null,
  concentration numeric,
  forecast_for timestamptz not null,
  sent_at timestamptz,
  provider text not null default 'open-meteo-cams',
  dedupe_key text not null unique,
  created_at timestamptz not null default now()
);

create index alert_events_user_forecast_idx
  on public.alert_events(user_id, forecast_for desc);

alter table public.profiles enable row level security;
alter table public.user_allergies enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.alert_events enable row level security;

create policy "profiles_own_rows"
on public.profiles for all
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "allergies_own_rows"
on public.user_allergies for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "push_own_rows"
on public.push_subscriptions for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "alerts_read_own_rows"
on public.alert_events for select
using (auth.uid() = user_id);
