"use client";

import { useState, useTransition } from "react";
import { setExpenseUsage } from "@/app/actions/expenses";
import { USAGE_LABEL, isExpenseUsage } from "@/lib/finance/expense-usage";
import { EXPENSE_USAGES, type ExpenseUsage } from "@/types/domain";
import { cn } from "@/lib/utils";

/** Inline classification of one expense. Orange only while it still waits
 *  for a decision ("à toi d'agir"). */
export function UsageSelect({
  expenseId,
  vendor,
  usage,
}: {
  expenseId: string;
  vendor: string;
  usage: ExpenseUsage;
}) {
  const [value, setValue] = useState<ExpenseUsage>(usage);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onChange(next: string) {
    if (!isExpenseUsage(next) || next === value) return;
    const previous = value;
    setValue(next);
    setError(null);
    startTransition(async () => {
      const result = await setExpenseUsage({ id: expenseId, usage: next });
      if (!result.ok) {
        setValue(previous);
        setError(result.error);
      }
    });
  }

  return (
    <div className="flex flex-col gap-1">
      <select
        aria-label={`Usage de la dépense ${vendor}`}
        value={value}
        disabled={pending}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "h-8 w-fit rounded-full border-0 px-3 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
          value === "a_verifier" ? "bg-hot-soft text-hot" : "bg-muted text-ink-2",
        )}
      >
        {EXPENSE_USAGES.map((u) => (
          <option key={u} value={u}>
            {USAGE_LABEL[u]}
          </option>
        ))}
      </select>
      {error ? (
        <span role="alert" className="text-xs text-danger">
          {error}
        </span>
      ) : null}
    </div>
  );
}
