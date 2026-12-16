import { EXPENSE_USAGES, type Expense, type ExpenseUsage } from "@/types/domain";

/** Labels in sentence case (never capitals, studio rule). */
export const USAGE_LABEL: Record<ExpenseUsage, string> = {
  studio: "Studio",
  perso: "Perso",
  a_verifier: "À vérifier",
};

export function isExpenseUsage(value: unknown): value is ExpenseUsage {
  return typeof value === "string" && (EXPENSE_USAGES as readonly string[]).includes(value);
}

export interface UsageSummary {
  count: number;
  total: number;
}

/** Count and total per usage, optionally for one calendar year ("2026"). */
export function summarizeUsage(
  expenses: Expense[],
  year?: string,
): Record<ExpenseUsage, UsageSummary> {
  const out = Object.fromEntries(
    EXPENSE_USAGES.map((u) => [u, { count: 0, total: 0 }]),
  ) as Record<ExpenseUsage, UsageSummary>;
  for (const e of expenses) {
    if (year && !e.date.startsWith(`${year}-`)) continue;
    out[e.usage].count += 1;
    out[e.usage].total += e.amount;
  }
  for (const u of EXPENSE_USAGES) out[u].total = Math.round(out[u].total * 100) / 100;
  return out;
}

/** What a month of subscriptions costs: recurring studio expenses of the
 *  given month ("2026-12"). */
export function recurringTotal(expenses: Expense[], month: string): number {
  const sum = expenses
    .filter((e) => e.recurring && e.usage !== "perso" && e.date.startsWith(month))
    .reduce((acc, e) => acc + e.amount, 0);
  return Math.round(sum * 100) / 100;
}

/** The expenses that count in the studio's figures (overview, budgets, cash
 *  flow, reports, alerts): everything except what is marked personal.
 *  "À vérifier" stays in until it is sorted, so nothing drops out unseen. */
export function studioExpenses(expenses: Expense[]): Expense[] {
  return expenses.filter((e) => e.usage !== "perso");
}
