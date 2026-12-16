import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { PageHeader } from "@/components/shared/page-header";
import { ActionPill } from "@/components/pilotage/status-pill";
import { StepsTable } from "@/components/pilotage/steps-table";
import { getRecentJournal, getStudioDecisions, getStudioProjects } from "@/lib/data";
import { countByStatus, isOverdue, mostUrgent, upcomingSteps } from "@/lib/pilotage";
import { journalDate, longNowInZurich, shortDate, todayInZurich } from "@/lib/pilotage/dates";

export const metadata = { title: "Aujourd’hui · Pilote" };
export const dynamic = "force-dynamic";

export default async function AujourdhuiPage() {
  const [projects, decisions, recent] = await Promise.all([
    getStudioProjects(),
    getStudioDecisions(),
    getRecentJournal(6),
  ]);
  const projectName = new Map(projects.map((p) => [p.id, p.name]));
  const today = todayInZurich();
  const counts = countByStatus(projects);
  const active = projects.filter((p) => p.status === "En cours");
  const activeClients = active.filter((p) => p.category === "Client").length;
  const names = (status: string) =>
    projects
      .filter((p) => p.status === status)
      .slice(0, 3)
      .map((p) => p.name)
      .join(", ");
  const urgent = mostUrgent(decisions, today);
  const urgentLate = urgent && isOverdue(urgent.dueDate, today);

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Pilote" title="Aujourd’hui" description={longNowInZurich()} className="mb-0" />

      {urgent && urgentLate ? (
        <p className="flex items-start gap-2.5 text-sm">
          <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-hot" />
          <span>
            <span className="font-medium">{urgent.title}</span>
            <span className="text-ink-2"> : l’échéance était le {shortDate(urgent.dueDate!)}.</span>
          </span>
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {decisions.length > 0 ? (
          <section aria-labelledby="decisions" className="rounded-card bg-muted/50 p-5">
            <h2 id="decisions" className="text-base font-medium">À toi de trancher</h2>
            <ul className="mt-3 divide-y divide-border">
              {decisions.map((d) => (
                <li key={d.id} className="flex items-start justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/studio/${d.projectId}`}
                      className="font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {d.title}
                    </Link>
                    <p className="text-meta text-muted-foreground">{d.detail}</p>
                  </div>
                  {d.id === urgent?.id ? <ActionPill /> : null}
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <section aria-labelledby="activite" className="rounded-card bg-muted/50 p-5">
            <h2 id="activite" className="text-base font-medium">Dernière activité</h2>
            {recent.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">Aucune entrée de journal pour l’instant.</p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {recent.map((e) => (
                  <li key={e.id} className="grid grid-cols-[4.5rem_1fr] gap-4 py-3 text-sm">
                    <time dateTime={e.date} className="tabular-nums text-muted-foreground">
                      {journalDate(e.date)}
                    </time>
                    <div className="min-w-0">
                      <Link
                        href={`/studio/${e.projectId}`}
                        className="font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {projectName.get(e.projectId) ?? e.projectId}
                      </Link>
                      <p className="text-ink-2">{e.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          <Kpi label="Projets en cours" value={counts["En cours"]} hint={`dont ${activeClients} clients actifs`} />
          <Kpi label="En veille" value={counts["En veille"]} hint={names("En veille")} />
          <Kpi label="Livrés" value={counts["Livré"]} hint={names("Livré")} />
        </div>
      </div>

      <section aria-labelledby="etapes" className="space-y-3">
        <div className="flex items-end justify-between gap-4">
          <h2 id="etapes" className="text-base font-medium">Prochaines étapes</h2>
          <Link
            href="/studio"
            className="inline-flex items-center gap-1.5 text-sm text-ink-2 hover:text-foreground"
          >
            Tous les projets
            <ArrowRightIcon size={16} weight="light" aria-hidden />
          </Link>
        </div>
        <StepsTable projects={upcomingSteps(projects)} today={today} />
      </section>
    </div>
  );
}

function Kpi({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div data-surface="card" className="surface-card rounded-card p-5">
      <div className="text-meta text-muted-foreground">{label}</div>
      <div className="t-display mt-1 text-4xl tabular-nums">{value}</div>
      {hint ? <div className="mt-1 truncate text-meta text-muted-foreground">{hint}</div> : null}
    </div>
  );
}
