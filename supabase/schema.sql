-- ϣⲡⲏⲣⲉ Me — lightweight single-user schema. Run in Supabase SQL editor.
create table if not exists public.lms_state (
  id text primary key default 'muhammad',
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.lms_state enable row level security;
-- Single-user personal app: anon can read/write only the one row.
create policy "lms_state anon rw" on public.lms_state
  for all to anon using (id='muhammad') with check (id='muhammad');
