/** Studio piloting (from the former cockpit): the studio's own projects,
 *  their next step, the decisions waiting on Felipe and the project journal.
 *  Fed by fedelo.studio.pilotage (projets.json + journaux) via collect.mjs. */

export const STUDIO_STATUSES = ["En cours", "Récurrent", "En veille", "Livré", "Refusé"] as const;
export type StudioStatus = (typeof STUDIO_STATUSES)[number];

export const STUDIO_CATEGORIES = ["Client", "Studio", "Produit"] as const;
export type StudioCategory = (typeof STUDIO_CATEGORIES)[number];

export interface StudioProject {
  /** Slug from projets.json, e.g. "tax-app". */
  id: string;
  name: string;
  client: string;
  category: StudioCategory;
  status: StudioStatus;
  phase: string;
  nextStep: string;
  link?: string;
  /** ISO date (YYYY-MM-DD) of the next step's deadline, if any. */
  dueDate?: string;
  /** Where the work is tracked in Asana, e.g. "Client · InTheZone". */
  asanaProject?: string;
  /** When collect.mjs last read the source files (ISO date-time). */
  collectedAt: string;
}

export interface StudioDecision {
  id: string;
  projectId: string;
  title: string;
  detail: string;
  dueDate?: string;
}

export interface JournalEntry {
  id: string;
  projectId: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  text: string;
}

/** Slugs are lowercase letters, digits and dashes: anything else is rejected
 *  before it reaches a query. */
export function isProjectSlug(value: string): boolean {
  return /^[a-z0-9][a-z0-9-]{0,63}$/.test(value);
}

export function countByStatus(projects: StudioProject[]): Record<StudioStatus, number> {
  const counts = Object.fromEntries(STUDIO_STATUSES.map((s) => [s, 0])) as Record<StudioStatus, number>;
  for (const p of projects) counts[p.status] += 1;
  return counts;
}

const STATUS_ORDER: Record<StudioStatus, number> = {
  "En cours": 0,
  Récurrent: 1,
  "En veille": 2,
  Livré: 3,
  Refusé: 4,
};

/** Active first, then by deadline (earliest first, none last), then by name. */
export function sortProjects(projects: StudioProject[]): StudioProject[] {
  return [...projects].sort((a, b) => {
    const s = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    if (s !== 0) return s;
    if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) return a.dueDate < b.dueDate ? -1 : 1;
    if (a.dueDate && !b.dueDate) return -1;
    if (!a.dueDate && b.dueDate) return 1;
    return a.name.localeCompare(b.name, "fr");
  });
}

/** Projects that have a concrete next step, for the "Prochaines étapes" table. */
export function upcomingSteps(projects: StudioProject[], limit = 6): StudioProject[] {
  const vague = /^(à (définir|confirmer|préciser))$/i;
  return sortProjects(projects)
    .filter((p) => p.status === "En cours" || p.status === "En veille")
    .filter((p) => p.nextStep.trim() !== "" && !vague.test(p.nextStep.trim()))
    .slice(0, limit);
}

export function isOverdue(dueDate: string | undefined, today: string): boolean {
  return Boolean(dueDate && dueDate < today);
}

/** The most urgent decision: overdue first, then the earliest deadline. */
export function mostUrgent(decisions: StudioDecision[], today: string): StudioDecision | undefined {
  return [...decisions].sort((a, b) => {
    const ao = isOverdue(a.dueDate, today) ? 0 : 1;
    const bo = isOverdue(b.dueDate, today) ? 0 : 1;
    if (ao !== bo) return ao - bo;
    return (a.dueDate ?? "9999") < (b.dueDate ?? "9999") ? -1 : 1;
  })[0];
}
