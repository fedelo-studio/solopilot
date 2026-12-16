"use client";

import { useState, useTransition } from "react";
import { setExpenseUsage } from "@/app/actions/expenses";
import { USAGE_LABEL, isExpenseUsage } from "@/lib/finance/expense-usage";
import { EXPENSE_USAGES, type ExpenseUsage } from "@/types/domain";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** Inline classification of one expense, on the shared Select. Orange only
 *  while it still waits for a decision ("à toi d'agir"). */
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
      <Select value={value} onValueChange={onChange} disabled={pending}>
        <SelectTrigger
          aria-label={`Usage de la dépense ${vendor}`}
          className={cn(
            "h-8 w-[8.5rem] gap-2 whitespace-nowrap",
            value === "a_verifier" && "border-transparent bg-hot-soft text-hot-ink",
          )}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {EXPENSE_USAGES.map((u) => (
            <SelectItem key={u} value={u}>
              {USAGE_LABEL[u]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error ? (
        <span role="alert" className="text-xs text-danger">
          {error}
        </span>
      ) : null}
    </div>
  );
}
