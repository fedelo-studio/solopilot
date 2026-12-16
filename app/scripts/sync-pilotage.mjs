#!/usr/bin/env node
// Pushes fedelo.studio.pilotage (out/projets.json + journaux/*.md) to Pilote.
//
//   node sync-pilotage.mjs [dossier-pilotage]
//
// Reads, from <dossier>/.pilote-sync.env (never committed, chmod 600):
//   PILOTE_SUPABASE_URL=https://<ref>.supabase.co
//   PILOTE_SUPABASE_ANON_KEY=<public anon key>
//   PILOTE_SYNC_KEY=<random key; only its SHA-256 lives in the database>
// The key can only replace the studio projects and their journal.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.resolve(process.argv[2] ?? path.dirname(fileURLToPath(import.meta.url)));
const env = Object.fromEntries(
  fs
    .readFileSync(path.join(dir, ".pilote-sync.env"), "utf8")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
for (const k of ["PILOTE_SUPABASE_URL", "PILOTE_SUPABASE_ANON_KEY", "PILOTE_SYNC_KEY"]) {
  if (!env[k]) throw new Error(`${k} manque dans .pilote-sync.env`);
}

const EXCLUDED = new Set(["aleks"]); // side work, never listed as a studio client
const SLUG = /^[a-z0-9][a-z0-9-]{0,63}$/;
const source = JSON.parse(fs.readFileSync(path.join(dir, "out", "projets.json"), "utf8"));

const projects = source
  .filter((p) => SLUG.test(p.id) && !EXCLUDED.has(p.id))
  .map((p) => ({
    slug: p.id,
    name: p.nom,
    client: p.client ?? "",
    category: p.categorie,
    status: p.statut,
    phase: p.phase ?? "",
    next_step: p.prochaine_etape ?? "",
    link: /^https?:\/\//.test(p.lien ?? "") ? p.lien : "",
    due_date: /^\d{4}-\d{2}-\d{2}$/.test(p.echeance ?? "") ? p.echeance : null,
    asana_project: p.asana ?? "",
  }));

const LINE = /^- (\d{4}-\d{2}-\d{2})(?: \d{2}:\d{2})?\s*[:·]?\s*(.+)$/;
const journal = [];
for (const p of projects) {
  const file = path.join(dir, "journaux", `${p.slug}.md`);
  if (!fs.existsSync(file)) continue;
  const entries = fs
    .readFileSync(file, "utf8")
    .split("\n")
    .map((l) => LINE.exec(l.trim()))
    .filter(Boolean)
    .slice(-40);
  for (const m of entries) journal.push({ project_slug: p.slug, entry_date: m[1], text: m[2].trim() });
}

const res = await fetch(`${env.PILOTE_SUPABASE_URL}/rest/v1/rpc/pilote_sync`, {
  method: "POST",
  headers: {
    "content-type": "application/json",
    apikey: env.PILOTE_SUPABASE_ANON_KEY,
    authorization: `Bearer ${env.PILOTE_SUPABASE_ANON_KEY}`,
  },
  body: JSON.stringify({ p_key: env.PILOTE_SYNC_KEY, p_projects: projects, p_journal: journal }),
});
if (!res.ok) {
  console.error(`Pilote : synchronisation refusée (${res.status})`);
  process.exit(1);
}
const out = await res.json();
console.log(`Pilote : ${out.projects} projets, ${out.journal} lignes de journal envoyés`);
