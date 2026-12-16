import Link from "next/link";
import type { StudioProject } from "@/lib/pilotage";
import { isOverdue } from "@/lib/pilotage";
import { shortDate } from "@/lib/pilotage/dates";
import { StudioStatusPill } from "./status-pill";

interface Props {
  projects: StudioProject[];
  today: string;
  /** Show the phase column (Projets page) or not (Aujourd'hui). */
  withPhase?: boolean;
}

/** Project / next step / state table. Rows open the project page. */
export function StepsTable({ projects, today, withPhase = false }: Props) {
  return (
    <div className="w-full overflow-x-auto scrollbar-thin">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-meta text-muted-foreground">
            <th scope="col" className="py-2.5 pr-4 font-medium">Projet</th>
            {withPhase && <th scope="col" className="hidden py-2.5 pr-4 font-medium lg:table-cell">Phase</th>}
            <th scope="col" className="py-2.5 pr-4 font-medium">Prochaine étape</th>
            <th scope="col" className="py-2.5 text-right font-medium">État</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((p) => {
            const late = isOverdue(p.dueDate, today);
            return (
              <tr key={p.id} className="border-b border-border last:border-0">
                <th scope="row" className="py-3 pr-4 text-left align-top font-medium">
                  <Link
                    href={`/studio/${p.id}`}
                    className="rounded-sm outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {p.name}
                  </Link>
                  <div className="text-meta font-normal text-muted-foreground">{p.client}</div>
                </th>
                {withPhase && (
                  <td className="hidden max-w-xs py-3 pr-4 align-top text-ink-2 lg:table-cell">{p.phase}</td>
                )}
                <td className="py-3 pr-4 align-top text-ink-2">
                  {p.nextStep || <span className="text-muted-foreground">Rien de prévu</span>}
                  {p.dueDate ? (
                    <span className={late ? "ml-2 font-medium text-hot-ink" : "ml-2 text-muted-foreground"}>
                      {late ? "en retard, " : ""}
                      {shortDate(p.dueDate)}
                    </span>
                  ) : null}
                </td>
                <td className="py-3 text-right align-top">
                  <StudioStatusPill status={p.status} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
