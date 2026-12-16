-- 0009 — Daily sync from fedelo.studio.pilotage (the Mac) into Pilote
--
-- The Mac holds one random key. Only its SHA-256 is stored here, in a schema
-- the API does not expose. `pilote_sync` is the single entry point: it checks
-- the key, then replaces the owner's studio projects and journal with the
-- payload. It cannot read anything back and touches no other table.

create schema if not exists private;
revoke all on schema private from anon, authenticated;

create table if not exists private.sync_keys (
  key_hash   text primary key check (key_hash ~ '^[0-9a-f]{64}$'),
  user_id    uuid not null references auth.users(id) on delete cascade,
  label      text not null default '',
  created_at timestamptz not null default now(),
  last_used  timestamptz
);
revoke all on private.sync_keys from anon, authenticated;

create or replace function public.pilote_sync(p_key text, p_projects jsonb, p_journal jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid;
  v_projects int;
  v_journal int;
begin
  if p_key is null or char_length(p_key) < 32 then
    raise exception 'invalid key' using errcode = '28000';
  end if;

  select user_id into v_user
    from private.sync_keys
   where key_hash = encode(extensions.digest(p_key, 'sha256'), 'hex');
  if v_user is null then
    perform pg_sleep(1); -- slow down guessing
    raise exception 'invalid key' using errcode = '28000';
  end if;

  if jsonb_typeof(p_projects) <> 'array' or jsonb_typeof(p_journal) <> 'array'
     or jsonb_array_length(p_projects) > 500 or jsonb_array_length(p_journal) > 5000 then
    raise exception 'invalid payload' using errcode = '22023';
  end if;

  insert into public.studio_projects
    (user_id, slug, name, client, category, status, phase, next_step, link, due_date, asana_project, collected_at)
  select v_user, x.slug, x.name, coalesce(x.client, ''), x.category, x.status,
         left(coalesce(x.phase, ''), 2000), left(coalesce(x.next_step, ''), 2000),
         nullif(x.link, ''), x.due_date, nullif(x.asana_project, ''), now()
    from jsonb_to_recordset(p_projects) as x(
      slug text, name text, client text, category text, status text, phase text,
      next_step text, link text, due_date date, asana_project text)
  on conflict (user_id, slug) do update set
    name = excluded.name, client = excluded.client, category = excluded.category,
    status = excluded.status, phase = excluded.phase, next_step = excluded.next_step,
    link = excluded.link, due_date = excluded.due_date,
    asana_project = excluded.asana_project, collected_at = excluded.collected_at;
  get diagnostics v_projects = row_count;

  -- Projects gone from the source disappear here too (journal follows by cascade).
  delete from public.studio_projects p
   where p.user_id = v_user
     and not exists (
       select 1 from jsonb_to_recordset(p_projects) as x(slug text) where x.slug = p.slug);

  delete from public.studio_journal where user_id = v_user;
  insert into public.studio_journal (user_id, project_slug, entry_date, text)
  select v_user, x.project_slug, x.entry_date, left(x.text, 4000)
    from jsonb_to_recordset(p_journal) as x(project_slug text, entry_date date, text text)
   where exists (
     select 1 from public.studio_projects p where p.user_id = v_user and p.slug = x.project_slug);
  get diagnostics v_journal = row_count;

  update private.sync_keys set last_used = now()
   where key_hash = encode(extensions.digest(p_key, 'sha256'), 'hex');

  return jsonb_build_object('projects', v_projects, 'journal', v_journal);
end;
$$;

revoke all on function public.pilote_sync(text, jsonb, jsonb) from public;
grant execute on function public.pilote_sync(text, jsonb, jsonb) to anon;
