import Link from "next/link";
import type { StudioProject } from "@/lib/pilotage";
import { isOverdue } from "@/lib/pilotage";
import { shortDate } from "@/lib/pilotage/dates";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Projet</TableHead>
          {withPhase && (
            <TableHead scope="col" className="hidden lg:table-cell">
              Phase
            </TableHead>
          )}
          <TableHead scope="col">Prochaine étape</TableHead>
          <TableHead scope="col" className="text-right">
            État
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {projects.map((p) => {
          const late = isOverdue(p.dueDate, today);
          return (
            <TableRow key={p.id}>
              <TableCell className="min-w-[11rem] align-top">
                <Link
                  href={`/studio/${p.id}`}
                  className="rounded-sm font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {p.name}
                </Link>
                <div className="text-xs text-muted-foreground">{p.client}</div>
              </TableCell>
              {withPhase && (
                <TableCell className="hidden max-w-xs align-top text-ink-2 lg:table-cell">{p.phase}</TableCell>
              )}
              <TableCell className="align-top text-ink-2">
                {p.nextStep || <span className="text-muted-foreground">Rien de prévu</span>}
                {p.dueDate ? (
                  <span
                    className={
                      late
                        ? "ml-2 whitespace-nowrap font-medium text-hot-ink"
                        : "ml-2 whitespace-nowrap text-muted-foreground"
                    }
                  >
                    {late ? "en retard, " : ""}
                    {shortDate(p.dueDate)}
                  </span>
                ) : null}
              </TableCell>
              <TableCell className="whitespace-nowrap text-right align-top">
                <StudioStatusPill status={p.status} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
