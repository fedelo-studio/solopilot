-- 0010 — Expense classification from the former cockpit
--
-- `usage` says whose expense it is: the studio's, a personal one, or not yet
-- decided ("à vérifier"). `recurring` marks subscriptions. `external_id`
-- keeps the id of an imported line (cockpit "d001", Magic Heidi…) so an
-- import can run twice without creating duplicates.

alter table public.expenses
  add column if not exists usage text not null default 'studio'
    check (usage in ('studio', 'perso', 'a_verifier')),
  add column if not exists recurring boolean not null default false,
  add column if not exists external_id text
    check (external_id is null or char_length(external_id) between 1 and 80);

create unique index if not exists expenses_external_idx
  on public.expenses (user_id, external_id) where external_id is not null;
create index if not exists expenses_usage_idx on public.expenses (user_id, usage);
