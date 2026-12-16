-- 0008 — Studio piloting (Pilote: former cockpit merged into Solo Pilot)
--
-- Three owner-only tables fed by fedelo.studio.pilotage/collect.mjs
-- (projets.json + journaux). Every row belongs to one auth user; RLS limits
-- reads and writes to that user. No column lets a user change who owns a row
-- (the update policy re-checks user_id), and nothing here touches roles,
-- tiers or organisations.

create table public.studio_projects (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade default auth.uid(),
  slug          text not null check (slug ~ '^[a-z0-9][a-z0-9-]{0,63}$'),
  name          text not null check (char_length(name) between 1 and 200),
  client        text not null default '' check (char_length(client) <= 200),
  category      text not null check (category in ('Client', 'Studio', 'Produit')),
  status        text not null check (status in ('En cours', 'Récurrent', 'En veille', 'Livré', 'Refusé')),
  phase         text not null default '' check (char_length(phase) <= 2000),
  next_step     text not null default '' check (char_length(next_step) <= 2000),
  link          text check (link is null or link ~ '^https?://'),
  due_date      date,
  asana_project text check (char_length(asana_project) <= 200),
  collected_at  timestamptz not null default now(),
  created_at    timestamptz not null default now(),
  unique (user_id, slug)
);

create table public.studio_decisions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade default auth.uid(),
  project_slug  text not null,
  title         text not null check (char_length(title) between 1 and 300),
  detail        text not null default '' check (char_length(detail) <= 1000),
  due_date      date,
  done_at       timestamptz,
  created_at    timestamptz not null default now(),
  foreign key (user_id, project_slug)
    references public.studio_projects (user_id, slug) on delete cascade
);

create table public.studio_journal (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade default auth.uid(),
  project_slug  text not null,
  entry_date    date not null,
  text          text not null check (char_length(text) between 1 and 4000),
  created_at    timestamptz not null default now(),
  foreign key (user_id, project_slug)
    references public.studio_projects (user_id, slug) on delete cascade
);

create index studio_decisions_open_idx on public.studio_decisions (user_id, due_date) where done_at is null;
create index studio_journal_project_idx on public.studio_journal (user_id, project_slug, entry_date desc);

alter table public.studio_projects  enable row level security;
alter table public.studio_decisions enable row level security;
alter table public.studio_journal   enable row level security;

create policy "own rows — studio_projects" on public.studio_projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own rows — studio_decisions" on public.studio_decisions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own rows — studio_journal" on public.studio_journal
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Grants come from 0005's `alter default privileges`; anon gets nothing.
revoke all on public.studio_projects, public.studio_decisions, public.studio_journal from anon;
