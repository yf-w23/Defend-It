-- DefendIt V1 schema
create extension if not exists "pgcrypto";

-- User LLM settings (BYOK)
create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  llm_base_url text not null default 'https://api.deepseek.com',
  llm_api_key_encrypted text,
  llm_model text not null default 'deepseek-chat',
  locale text not null default 'zh' check (locale in ('zh', 'en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  code text,
  created_at timestamptz not null default now()
);

create table if not exists public.defense_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid references public.courses(id) on delete set null,
  assignment_title text not null,
  defense_style text not null default 'friendly_ta',
  mode text not null default 'general',
  status text not null default 'draft' check (status in ('draft', 'analyzing', 'ready', 'in_progress', 'completed')),
  pre_analysis jsonb,
  report jsonb,
  readiness_score numeric(5,2),
  confidence_level text,
  current_question_index int not null default 0,
  locale text not null default 'zh',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid not null references public.defense_sessions(id) on delete cascade,
  file_name text not null,
  file_type text not null,
  document_role text not null check (document_role in ('student_work', 'assignment_prompt', 'rubric', 'course_material', 'previous_feedback')),
  storage_path text,
  extracted_text text,
  created_at timestamptz not null default now()
);

create table if not exists public.document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id) on delete cascade,
  session_id uuid not null references public.defense_sessions(id) on delete cascade,
  chunk_index int not null,
  chunk_text text not null,
  page_number int,
  section_title text,
  created_at timestamptz not null default now()
);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.defense_sessions(id) on delete cascade,
  question_text text not null,
  purpose text,
  difficulty text,
  source_basis text[],
  concepts_tested text[],
  skills_tested text[],
  expected_answer_elements text[],
  follow_up_strategy text,
  order_index int not null,
  created_at timestamptz not null default now()
);

create table if not exists public.answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  session_id uuid not null references public.defense_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  answer_text text not null,
  is_follow_up boolean not null default false,
  parent_answer_id uuid references public.answers(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.evaluations (
  id uuid primary key default gen_random_uuid(),
  answer_id uuid not null references public.answers(id) on delete cascade,
  session_id uuid not null references public.defense_sessions(id) on delete cascade,
  correctness_score numeric(4,3),
  specificity_score numeric(4,3),
  mechanism_score numeric(4,3),
  rubric_alignment_score numeric(4,3),
  course_grounding_score numeric(4,3),
  follow_up_resilience_score numeric(4,3),
  feedback text,
  needs_follow_up boolean not null default false,
  follow_up_question text,
  weakness_tags text[],
  evidence_summary text,
  created_at timestamptz not null default now()
);

create table if not exists public.user_weak_spots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid references public.courses(id) on delete set null,
  weakness_tag text not null,
  count int not null default 1,
  last_seen_at timestamptz not null default now(),
  evidence_examples jsonb default '[]'::jsonb,
  unique (user_id, course_id, weakness_tag)
);

create index if not exists idx_defense_sessions_user on public.defense_sessions(user_id);
create index if not exists idx_documents_session on public.documents(session_id);
create index if not exists idx_questions_session on public.questions(session_id);
create index if not exists idx_answers_session on public.answers(session_id);
create index if not exists idx_user_weak_spots_user on public.user_weak_spots(user_id);

alter table public.user_settings enable row level security;
alter table public.courses enable row level security;
alter table public.defense_sessions enable row level security;
alter table public.documents enable row level security;
alter table public.document_chunks enable row level security;
alter table public.questions enable row level security;
alter table public.answers enable row level security;
alter table public.evaluations enable row level security;
alter table public.user_weak_spots enable row level security;

create policy "user_settings_own" on public.user_settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "courses_own" on public.courses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "defense_sessions_own" on public.defense_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "documents_own" on public.documents for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "document_chunks_own" on public.document_chunks for all using (
  exists (select 1 from public.defense_sessions s where s.id = document_chunks.session_id and s.user_id = auth.uid())
);
create policy "questions_own" on public.questions for all using (
  exists (select 1 from public.defense_sessions s where s.id = questions.session_id and s.user_id = auth.uid())
);
create policy "answers_own" on public.answers for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "evaluations_own" on public.evaluations for all using (
  exists (select 1 from public.defense_sessions s where s.id = evaluations.session_id and s.user_id = auth.uid())
);
create policy "user_weak_spots_own" on public.user_weak_spots for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Storage bucket for uploads
insert into storage.buckets (id, name, public)
values ('defense-uploads', 'defense-uploads', false)
on conflict (id) do nothing;

create policy "uploads_select_own" on storage.objects for select using (
  bucket_id = 'defense-uploads' and auth.uid()::text = (storage.foldername(name))[1]
);
create policy "uploads_insert_own" on storage.objects for insert with check (
  bucket_id = 'defense-uploads' and auth.uid()::text = (storage.foldername(name))[1]
);
create policy "uploads_delete_own" on storage.objects for delete using (
  bucket_id = 'defense-uploads' and auth.uid()::text = (storage.foldername(name))[1]
);
