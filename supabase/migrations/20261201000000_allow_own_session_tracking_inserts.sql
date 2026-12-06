-- Allow an authenticated user to create only their own security activity rows.
-- Reads remain protected by the existing select policies, and the service role
-- is still required for privileged administration/deletion operations.

drop policy if exists "user_sessions_insert_own" on public.user_sessions;
drop policy if exists "login_activity_insert_own" on public.login_activity;

create policy "user_sessions_insert_own"
  on public.user_sessions
  for insert
  with check (user_id = auth.uid());

create policy "login_activity_insert_own"
  on public.login_activity
  for insert
  with check (user_id = auth.uid());
