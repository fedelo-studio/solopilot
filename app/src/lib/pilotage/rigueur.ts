import { isOverdue, type StudioProject } from "./index";

/** The studio's "système de rigueur" (9 November 2026), turned into checks
 *  Pilote runs on the data it already holds. A check that fails is something
 *  for Felipe to decide: it never fixes anything by itself. */

export const MAX_CLIENT_PROJECTS = 3;
export const SILENT_AFTER_DAYS = 14;
export const STALE_COLLECT_HOURS = 36;

export interface RigueurItem {
  label: string;
  href: string;
  note?: string;
}

export interface RigueurCheck {
  id: "production" | "next-step" | "overdue" | "paused" | "silent" | "expenses" | "collect";
  title: string;
  /** The rule behind the check, in one sentence. */
  rule: string;
  ok: boolean;
  /** Short result, e.g. "5 projets clients en cours". */
  result: string;
  items: RigueurItem[];
}

export interface RigueurInput {
  projects: StudioProject[];
  /** Latest journal date (YYYY-MM-DD) per project slug. */
  lastJournal: Record<string, string>;
  /** Expenses still marked "à vérifier". */
  unclassifiedExpenses: number;
  /** Today in Zurich, YYYY-MM-DD. */
  today: string;
  now?: Date;
}

const projectHref = (p: StudioProject) => `/studio/${p.id}`;
const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

export function runRigueur({
  projects,
  lastJournal,
  unclassifiedExpenses,
  today,
  now = new Date(),
}: RigueurInput): RigueurCheck[] {
  const running = projects.filter((p) => p.status === "En cours");
  const active = projects.filter((p) => p.status === "En cours" || p.status === "Récurrent");
  const paused = projects.filter((p) => p.status === "En veille");
  const empty = (p: StudioProject) => p.nextStep.trim() === "";

  const clients = running.filter((p) => p.category === "Client");
  const noStep = active.filter(empty);
  const late = [...active, ...paused].filter((p) => isOverdue(p.dueDate, today));
  const pausedNoStep = paused.filter(empty);
  const silent = running.filter((p) => {
    const last = lastJournal[p.id];
    return !last || daysBetween(last, today) > SILENT_AFTER_DAYS;
  });

  const newest = projects.reduce<string>((acc, p) => (p.collectedAt > acc ? p.collectedAt : acc), "");
  const collectAge = newest ? (now.getTime() - Date.parse(newest)) / 3_600_000 : Infinity;
  const collectOk = collectAge <= STALE_COLLECT_HOURS;

  return [
    {
      id: "production",
      title: "Projets clients en production",
      rule: `${MAX_CLIENT_PROJECTS} projets clients en cours à la fois, pas plus. Les autres passent en veille avec une date de reprise.`,
      ok: clients.length <= MAX_CLIENT_PROJECTS,
      result: plural(clients.length, "projet client en cours", "projets clients en cours"),
      items: clients.length > MAX_CLIENT_PROJECTS ? clients.map((p) => ({ label: p.name, href: projectHref(p) })) : [],
    },
    {
      id: "next-step",
      title: "Prochaine étape écrite",
      rule: "Un projet actif sans prochaine étape n’avance pas.",
      ok: noStep.length === 0,
      result: noStep.length === 0 ? "Tous les projets actifs en ont une" : plural(noStep.length, "projet sans prochaine étape", "projets sans prochaine étape"),
      items: noStep.map((p) => ({ label: p.name, href: projectHref(p) })),
    },
    {
      id: "overdue",
      title: "Échéances dépassées",
      rule: "Une échéance passée se fait, se redate ou se supprime.",
      ok: late.length === 0,
      result: late.length === 0 ? "Aucune échéance dépassée" : plural(late.length, "échéance dépassée", "échéances dépassées"),
      items: late.map((p) => ({ label: p.name, href: projectHref(p), note: p.dueDate })),
    },
    {
      id: "paused",
      title: "Projets en veille",
      rule: "Un projet en veille garde une reprise écrite, sinon il se ferme.",
      ok: pausedNoStep.length === 0,
      result: pausedNoStep.length === 0 ? plural(paused.length, "projet en veille, reprise écrite", "projets en veille, reprise écrite") : plural(pausedNoStep.length, "projet en veille sans reprise", "projets en veille sans reprise"),
      items: pausedNoStep.map((p) => ({ label: p.name, href: projectHref(p) })),
    },
    {
      id: "silent",
      title: "Journal tenu",
      rule: `Un projet en cours laisse une ligne au journal au moins tous les ${SILENT_AFTER_DAYS} jours.`,
      ok: silent.length === 0,
      result: silent.length === 0 ? "Tous les journaux sont à jour" : plural(silent.length, "projet sans ligne récente", "projets sans ligne récente"),
      items: silent.map((p) => ({ label: p.name, href: projectHref(p), note: lastJournal[p.id] })),
    },
    {
      id: "expenses",
      title: "Dépenses classées",
      rule: "Chaque dépense est au studio ou perso. « À vérifier » n’est qu’une étape.",
      ok: unclassifiedExpenses === 0,
      result: unclassifiedExpenses === 0 ? "Tout est classé" : plural(unclassifiedExpenses, "dépense à vérifier", "dépenses à vérifier"),
      items: unclassifiedExpenses === 0 ? [] : [{ label: "Classer les dépenses", href: "/depenses?usage=a_verifier" }],
    },
    {
      id: "collect",
      title: "Collecte du matin",
      rule: "Les projets sont relus chaque matin à 8 h sur le Mac.",
      ok: collectOk,
      result: collectOk ? "Collecte à jour" : newest ? "La dernière collecte date de plus de 36 heures" : "Aucune collecte reçue",
      items: [],
    },
  ];
}

/** "Une info, un seul endroit". */
export const SINGLE_SOURCES: Array<{ question: string; place: string; by: string }> = [
  { question: "Qu’est-ce que je dois faire, et pour quand ?", place: "Asana", by: "Toi, ou Claude quand tu le demandes" },
  { question: "Où en est le projet ?", place: "Pilotage (projets.json et journal)", by: "Claude en fin de session, toi le lundi" },
  { question: "Que sait-on du client ?", place: "CLIENT.md, à la racine du dossier client", by: "Claude" },
  { question: "Où est le fichier ?", place: "fedelo.studio.clients, rangement standard", by: "Toi et Claude" },
  { question: "Où est le design ?", place: "Figma, dans le dossier du client", by: "Toi et Claude" },
  { question: "Comment on produit ce livrable ?", place: "fedelo.studio.process", by: "Toi" },
];

export const RULES: Array<{ title: string; text: string }> = [
  { title: "Pas de tâche sans projet ni date.", text: "Une tâche sans date va dans la section « Un jour » de son projet, relue une fois par mois." },
  { title: "Un projet actif, c’est cinq éléments.", text: "Un dossier rangé, un dossier Figma, un projet Asana, une fiche Pilotage, un CLIENT.md. S’il en manque un, le projet n’est pas ouvert." },
  { title: "Le même nom partout.", text: "Un identifiant court pour le dossier, la fiche et le journal. Dans Asana, un préfixe par catégorie : Client, Studio, Produit, Perso." },
  { title: "Rien ne dort dans « Claude outputs ».", text: "Ce que Claude produit va à l’étape concernée du dossier client. Le reste passe par un seul dossier _inbox, vidé le lundi." },
  { title: "Trois projets clients en production à la fois.", text: "Les autres sont en veille avec une date de reprise écrite, ou refusés." },
];

export const RITUALS: Array<{ when: string; what: string }> = [
  { when: "Fin de chaque session", what: "Cocher dans Asana. Le journal, Claude l’écrit déjà." },
  { when: "Lundi matin", what: "Le point de la semaine : tâches en retard, tâches sans projet ou sans date, projets sans prochaine étape, fichiers dans _inbox. Tu tranches : redater, déléguer ou supprimer." },
  { when: "Fin de mois", what: "Projets en veille à relancer ou fermer, section « Un jour »." },
  { when: "Ouverture d’un projet", what: "Créer les cinq éléments d’un coup." },
  { when: "Clôture d’un projet", what: "PDF final dans chaque étape, CLIENT.md à jour, accord pour l’étude de cas demandé, projet Asana archivé, statut « Livré », dossier dans _Archive." },
  { when: "Avant une absence", what: "Clients prévenus, réponses automatiques, tâches redatées après le retour." },
];
