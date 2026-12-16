import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { StepsTable } from "@/components/pilotage/steps-table";
import { getStudioProjects } from "@/lib/data";
import { STUDIO_STATUSES, countByStatus, sortProjects, type StudioStatus } from "@/lib/pilotage";
import { todayInZurich } from "@/lib/pilotage/dates";
import { cn } from "@/lib/utils";

export const metadata = { title: "Projets du studio · Pilote" };
export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ statut?: string }>;
}

export default async function StudioProjectsPage({ searchParams }: Props) {
  const { statut } = await searchParams;
  // Only a known status filters; anything else shows everything.
  const filter = STUDIO_STATUSES.find((s) => s === statut) as StudioStatus | undefined;
  const projects = await getStudioProjects();
  const counts = countByStatus(projects);
  const shown = sortProjects(filter ? projects.filter((p) => p.status === filter) : projects);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projets"
        description="Lu dans projets.json et les journaux, chaque matin à 8 h"
        className="mb-0"
      />

      <nav aria-label="Filtrer par état" className="flex flex-wrap gap-2">
        <Chip href="/studio" active={!filter} label="Tous" count={projects.length} />
        {STUDIO_STATUSES.filter((s) => counts[s] > 0).map((s) => (
          <Chip
            key={s}
            href={`/studio?statut=${encodeURIComponent(s)}`}
            active={filter === s}
            label={s}
            count={counts[s]}
          />
        ))}
      </nav>

      <StepsTable projects={shown} today={todayInZurich()} withPhase />
    </div>
  );
}

function Chip({ href, active, label, count }: { href: string; active: boolean; label: string; count: number }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex h-8 items-center gap-2 rounded-full px-3 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
        active ? "bg-foreground text-background" : "bg-muted text-ink-2 hover:text-foreground",
      )}
    >
      {label}
      <span className="tabular-nums opacity-70">{count}</span>
    </Link>
  );
}
