-- Storage RLS: allow authenticated users to manage files under their own folder
-- Path format: {user_id}/{session_id}/{filename}

drop policy if exists "Users upload own files" on storage.objects;
drop policy if exists "Users read own files" on storage.objects;
drop policy if exists "Users update own files" on storage.objects;
drop policy if exists "Users delete own files" on storage.objects;

create policy "Users upload own files"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users read own files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users update own files"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users delete own files"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Fix INSERT policies missing WITH CHECK on related tables
drop policy if exists "Users access own document chunks" on public.document_chunks;
create policy "Users access own document chunks"
  on public.document_chunks for all
  to authenticated
  using (
    auth.uid() = (select user_id from public.documents where id = document_id)
  )
  with check (
    auth.uid() = (select user_id from public.documents where id = document_id)
  );

drop policy if exists "Users access own session analysis results" on public.session_analysis_results;
create policy "Users access own session analysis results"
  on public.session_analysis_results for all
  to authenticated
  using (
    auth.uid() = (select user_id from public.sessions where id = session_id)
  )
  with check (
    auth.uid() = (select user_id from public.sessions where id = session_id)
  );

drop policy if exists "Users access own session answers" on public.defense_answers;
create policy "Users access own session answers"
  on public.defense_answers for all
  to authenticated
  using (
    auth.uid() = (select user_id from public.sessions where id = session_id)
  )
  with check (
    auth.uid() = (select user_id from public.sessions where id = session_id)
  );
