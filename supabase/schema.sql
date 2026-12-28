-- ϣⲡⲏⲣⲉ Me — single-user schema. Run in Supabase SQL editor.
-- Login = Supabase Auth (email+password). Sirf logged-in user apna data parh/likh sakta hai.
create table if not exists public.lms_state (
  id text primary key default 'muhammad',
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.lms_state enable row level security;
drop policy if exists "lms_state anon rw" on public.lms_state;
drop policy if exists "lms_state auth rw" on public.lms_state;
create policy "lms_state auth rw" on public.lms_state
  for all to authenticated using (id='muhammad') with check (id='muhammad');
