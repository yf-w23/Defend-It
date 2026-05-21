alter table public.user_profiles add column if not exists theme text not null default 'dark' check (theme in ('light', 'dark'));
