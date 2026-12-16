import Link from "next/link";
import { CreditCard, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { PageHeader } from "@/components/shared/page-header";
import { Money } from "@/components/shared/money";
import { MetricCard } from "@/components/shared/metric-card";
import { EmptyState } from "@/components/shared/empty-state";
import { NewExpenseDialog } from "@/components/expenses/new-expense-dialog";
import { ExpenseRowActions } from "@/components/expenses/expense-row-actions";
import { UsageSelect } from "@/components/expenses/usage-select";

import {
  getClients,
  getDeals,
  getExpenseCategories,
  getExpenses,
  getProjects,
} from "@/lib/data";
import { formatDate } from "@/lib/finance/format";
import { USAGE_LABEL, isExpenseUsage, recurringTotal, summarizeUsage } from "@/lib/finance/expense-usage";
import { todayInZurich } from "@/lib/pilotage/dates";
import { EXPENSE_USAGES } from "@/types/domain";
import { cn } from "@/lib/utils";
import { startOfMonth, isSameMonth, parseISO } from "date-fns";

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ usage?: string }>;
}

export default async function DepensesPage({ searchParams }: Props) {
  const { usage } = await searchParams;
  // Only a known usage filters; anything else shows everything.
  const filter = isExpenseUsage(usage) ? usage : undefined;
  const [clients, deals, categories, expenses, projects] = await Promise.all([
    getClients(),
    getDeals(),
    getExpenseCategories(),
    getExpenses(),
    getProjects(),
  ]);

  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const clientById = new Map(clients.map((c) => [c.id, c]));
  const projectById = new Map(projects.map((p) => [p.id, p]));
  const dealById = new Map(deals.map((d) => [d.id, d]));

  const today = new Date();
  const thisMonth = expenses.filter((e) => isSameMonth(parseISO(e.date), startOfMonth(today)));
  const monthlyTotal = thisMonth.reduce((acc, e) => acc + e.amount, 0);
  const todayIso = todayInZurich();
  const year = todayIso.slice(0, 4);
  const byUsage = summarizeUsage(expenses);
  const yearByUsage = summarizeUsage(expenses, year);
  const subscriptions = recurringTotal(expenses, todayIso.slice(0, 7));

  const sorted = [...(filter ? expenses.filter((e) => e.usage === filter) : expenses)].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        eyebrow="Finances"
        title="Dépenses"
        description="Classe chaque dépense : studio, perso ou à vérifier. Une dépense liée à un projet met sa marge à jour."
        actions={
          <NewExpenseDialog
            categories={categories}
            clients={clients}
            projects={projects}
            deals={deals}
          />
        }
      />

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <MetricCard label="Ce mois-ci" value={monthlyTotal} tone="neutral" hint={`${thisMonth.length} mouvements, dont ${Math.round(subscriptions)} CHF d’abonnements`} />
        <MetricCard
          label={`Studio en ${year}`}
          value={yearByUsage.studio.total}
          tone="neutral"
          hint={`${yearByUsage.studio.count} dépenses`}
        />
        <MetricCard
          label="À vérifier"
          value={byUsage.a_verifier.total}
          tone={byUsage.a_verifier.count > 0 ? "warning" : "neutral"}
          hint={`${byUsage.a_verifier.count} à classer`}
          icon={AlertCircle}
        />
      </div>

      <nav aria-label="Filtrer par usage" className="mb-4 flex flex-wrap gap-2">
        <UsageChip href="/depenses" active={!filter} label="Toutes" count={expenses.length} />
        {EXPENSE_USAGES.map((u) => (
          <UsageChip
            key={u}
            href={`/depenses?usage=${u}`}
            active={filter === u}
            label={USAGE_LABEL[u]}
            count={byUsage[u].count}
          />
        ))}
      </nav>

      <Card>
        <CardContent className="p-0">
          {sorted.length === 0 ? (
            <EmptyState
              icon={CreditCard}
              title={filter ? "Rien dans ce filtre" : "Aucune dépense enregistrée"}
              description={filter ? "Aucune dépense n’a cet usage pour l’instant." : "Ajoute tes premières dépenses pour suivre tes coûts par projet."}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Fournisseur</TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead>Usage</TableHead>
                  <TableHead>Lié à</TableHead>
                  <TableHead className="text-right">Montant</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {sorted.map((e) => {
                  const category = e.categoryId ? categoryById.get(e.categoryId) : null;
                  const linkLabel = (() => {
                    if (e.link.type === "none") return "";
                    if (e.link.type === "client") return clientById.get(e.link.id)?.name ?? "Client";
                    if (e.link.type === "project") return projectById.get(e.link.id)?.name ?? "Projet";
                    if (e.link.type === "deal") {
                      const d = dealById.get(e.link.id);
                      return d ? `Deal · ${d.title}` : "Deal";
                    }
                    return "";
                  })();
                  return (
                    <TableRow key={e.id}>
                      <TableCell className="text-muted-foreground">{formatDate(e.date)}</TableCell>
                      <TableCell>
                        <div className="font-medium">{e.vendor}</div>
                        {e.description ? (
                          <div className="max-w-md text-xs text-muted-foreground">{e.description}</div>
                        ) : null}
                        {e.recurring ? <div className="text-xs text-ink-2">Abonnement</div> : null}
                      </TableCell>
                      <TableCell>
                        {category ? (
                          <span className="inline-flex items-center gap-1.5 text-sm">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: category.color }}
                            />
                            {category.name}
                          </span>
                        ) : (
                          <Badge variant="warning">À catégoriser</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <UsageSelect expenseId={e.id} vendor={e.vendor} usage={e.usage} />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {linkLabel}
                        {e.billable ? <Badge variant="probable" className={linkLabel ? "ml-2" : undefined}>Refacturable</Badge> : null}
                      </TableCell>
                      <TableCell className="text-right">
                        <Money amount={e.amount} />
                      </TableCell>
                      <TableCell className="text-right">
                        <ExpenseRowActions expenseId={e.id} vendor={e.vendor} />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function UsageChip({ href, active, label, count }: { href: string; active: boolean; label: string; count: number }) {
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
