import "server-only";
import { isLive } from "./_mode";
import { createServerSupabase } from "@/lib/supabase/server";
import { mockJournal, mockStudioDecisions, mockStudioProjects } from "@/lib/mock";
import {
  isProjectSlug,
  type JournalEntry,
  type StudioCategory,
  type StudioDecision,
  type StudioProject,
  type StudioStatus,
} from "@/lib/pilotage";

/* Live tables (migration 0008): studio_projects, studio_decisions,
 * studio_journal. RLS scopes every row to auth.uid(); the queries below
 * never trust an id from the URL without that scope. */

function rowToProject(row: Record<string, unknown>): StudioProject {
  return {
    id: row.slug as string,
    name: row.name as string,
    client: (row.client as string) ?? "",
    category: row.category as StudioCategory,
    status: row.status as StudioStatus,
    phase: (row.phase as string) ?? "",
    nextStep: (row.next_step as string) ?? "",
    link: (row.link as string) ?? undefined,
    dueDate: (row.due_date as string) ?? undefined,
    asanaProject: (row.asana_project as string) ?? undefined,
    collectedAt: row.collected_at as string,
  };
}

function rowToDecision(row: Record<string, unknown>): StudioDecision {
  return {
    id: row.id as string,
    projectId: row.project_slug as string,
    title: row.title as string,
    detail: (row.detail as string) ?? "",
    dueDate: (row.due_date as string) ?? undefined,
  };
}

function rowToJournal(row: Record<string, unknown>): JournalEntry {
  return {
    id: row.id as string,
    projectId: row.project_slug as string,
    date: row.entry_date as string,
    text: row.text as string,
  };
}

export async function getStudioProjects(): Promise<StudioProject[]> {
  if (!isLive) return mockStudioProjects;
  const supabase = await createServerSupabase();
  if (!supabase) return mockStudioProjects;
  const { data, error } = await supabase.from("studio_projects").select("*").order("name");
  if (error) throw error;
  return (data ?? []).map(rowToProject);
}

export async function getStudioProject(slug: string): Promise<StudioProject | null> {
  if (!isProjectSlug(slug)) return null;
  if (!isLive) return mockStudioProjects.find((p) => p.id === slug) ?? null;
  const supabase = await createServerSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("studio_projects")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return data ? rowToProject(data) : null;
}

/** Decisions still open (not done). */
export async function getStudioDecisions(): Promise<StudioDecision[]> {
  if (!isLive) return mockStudioDecisions;
  const supabase = await createServerSupabase();
  if (!supabase) return mockStudioDecisions;
  const { data, error } = await supabase
    .from("studio_decisions")
    .select("*")
    .is("done_at", null)
    .order("due_date", { ascending: true, nullsFirst: false });
  if (error) throw error;
  return (data ?? []).map(rowToDecision);
}

export async function getJournal(slug: string, limit = 12): Promise<JournalEntry[]> {
  if (!isProjectSlug(slug)) return [];
  if (!isLive) {
    return mockJournal
      .filter((e) => e.projectId === slug)
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .slice(0, limit);
  }
  const supabase = await createServerSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("studio_journal")
    .select("*")
    .eq("project_slug", slug)
    .order("entry_date", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []).map(rowToJournal);
}

/** Latest journal lines across every project, newest first. */
export async function getRecentJournal(limit = 6): Promise<JournalEntry[]> {
  if (!isLive) {
    return [...mockJournal].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, limit);
  }
  const supabase = await createServerSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("studio_journal")
    .select("*")
    .order("entry_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(Math.min(Math.max(limit, 1), 50));
  if (error) throw error;
  return (data ?? []).map(rowToJournal);
}

/** Date of the latest journal line per project slug. */
export async function getLastJournalDates(): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  const keep = (slug: string, date: string) => {
    if (!out[slug] || date > out[slug]) out[slug] = date;
  };
  if (!isLive) {
    for (const e of mockJournal) keep(e.projectId, e.date);
    return out;
  }
  const supabase = await createServerSupabase();
  if (!supabase) return out;
  const { data, error } = await supabase
    .from("studio_journal")
    .select("project_slug, entry_date")
    .order("entry_date", { ascending: false })
    .limit(5000);
  if (error) throw error;
  for (const row of data ?? []) keep(row.project_slug as string, row.entry_date as string);
  return out;
}
