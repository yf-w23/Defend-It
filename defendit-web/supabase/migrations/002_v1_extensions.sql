-- V1 extensions on existing DefendIt schema
alter table public.sessions add column if not exists readiness_score numeric(5,2);
alter table public.sessions add column if not exists confidence_level text;
alter table public.sessions add column if not exists locale text not null default 'zh';
alter table public.sessions add column if not exists current_question_index int not null default 0;

create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  locale text not null default 'zh' check (locale in ('zh', 'en')),
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_weak_spots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  weakness_tag text not null,
  count int not null default 1,
  last_seen_at timestamptz not null default now(),
  evidence_examples jsonb not null default '[]'::jsonb,
  unique (user_id, weakness_tag)
);

alter table public.user_profiles enable row level security;
alter table public.user_weak_spots enable row level security;

drop policy if exists "Users manage own profile" on public.user_profiles;
create policy "Users manage own profile" on public.user_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage own weak spots" on public.user_weak_spots;
create policy "Users manage own weak spots" on public.user_weak_spots
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists idx_user_weak_spots_user on public.user_weak_spots(user_id);
