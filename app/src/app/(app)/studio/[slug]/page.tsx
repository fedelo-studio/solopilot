import { notFound } from "next/navigation";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import { BackLink } from "@/components/shared/back-link";
import { PageHeader } from "@/components/shared/page-header";
import { StudioStatusPill } from "@/components/pilotage/status-pill";
import { getJournal, getStudioProject } from "@/lib/data";
import { isOverdue } from "@/lib/pilotage";
import { journalDate, shortDate, todayInZurich } from "@/lib/pilotage/dates";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function StudioProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = await getStudioProject(slug);
  if (!project) notFound();
  const journal = await getJournal(project.id);
  const today = todayInZurich();
  const late = isOverdue(project.dueDate, today);
  const safeLink = project.link && /^https?:\/\//.test(project.link) ? project.link : undefined;

  return (
    <div className="space-y-8">
      <BackLink href="/studio">Projets</BackLink>
      <PageHeader
        title={project.name}
        description={project.client}
        actions={<StudioStatusPill status={project.status} />}
        className="mb-0"
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Fact label="Phase">{project.phase || "Non renseignée"}</Fact>
        <Fact label="Prochaine étape">
          {project.nextStep || "Rien de prévu"}
          {project.dueDate ? (
            <span className={late ? "mt-1 block font-medium text-hot-ink" : "mt-1 block text-muted-foreground"}>
              {late ? "En retard, échéance le " : "Échéance le "}
              {shortDate(project.dueDate)}
            </span>
          ) : null}
        </Fact>
        {project.asanaProject ? <Fact label="Asana">{project.asanaProject}</Fact> : null}
        {safeLink ? (
          <Fact label="En ligne">
            <a
              href={safeLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:underline"
            >
              {safeLink.replace(/^https?:\/\//, "").replace(/\/$/, "")}
              <ArrowUpRightIcon size={14} weight="light" aria-hidden />
            </a>
          </Fact>
        ) : null}
      </div>

      <section aria-labelledby="journal" className="space-y-3">
        <h2 id="journal" className="text-base font-medium">Journal</h2>
        {journal.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucune entrée pour ce projet.</p>
        ) : (
          <ol className="divide-y divide-border">
            {journal.map((e) => (
              <li key={e.id} className="grid grid-cols-[4.5rem_1fr] gap-4 py-3 text-sm">
                <time dateTime={e.date} className="tabular-nums text-muted-foreground">
                  {journalDate(e.date)}
                </time>
                <span className="text-ink-2">{e.text}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-card bg-muted/50 p-5">
      <div className="text-meta text-muted-foreground">{label}</div>
      <div className="mt-1.5 text-sm">{children}</div>
    </div>
  );
}
