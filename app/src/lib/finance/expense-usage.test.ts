import { describe, expect, it } from "vitest";
import type { Expense } from "@/types/domain";
import { isExpenseUsage, recurringTotal, studioExpenses, summarizeUsage } from "./expense-usage";

function expense(overrides: Partial<Expense> = {}): Expense {
  return {
    id: "e",
    userId: "u",
    date: "2026-03-10",
    vendor: "Vendor",
    amount: 10,
    currency: "CHF",
    link: { type: "none" },
    billable: false,
    usage: "studio",
    recurring: false,
    createdAt: "2026-03-10T00:00:00Z",
    ...overrides,
  };
}

describe("isExpenseUsage", () => {
  it("accepts the three known values only", () => {
    expect(isExpenseUsage("studio")).toBe(true);
    expect(isExpenseUsage("a_verifier")).toBe(true);
    expect(isExpenseUsage("admin")).toBe(false);
    expect(isExpenseUsage(undefined)).toBe(false);
  });
});

describe("summarizeUsage", () => {
  const list = [
    expense({ amount: 10.1 }),
    expense({ amount: 20.2 }),
    expense({ amount: 5, usage: "perso" }),
    expense({ amount: 7, usage: "a_verifier", date: "2025-12-31" }),
  ];

  it("counts and totals each usage", () => {
    const s = summarizeUsage(list);
    expect(s.studio).toEqual({ count: 2, total: 30.3 });
    expect(s.perso).toEqual({ count: 1, total: 5 });
    expect(s.a_verifier).toEqual({ count: 1, total: 7 });
  });

  it("keeps one year when asked", () => {
    const s = summarizeUsage(list, "2026");
    expect(s.a_verifier).toEqual({ count: 0, total: 0 });
    expect(s.studio.count).toBe(2);
  });
});

describe("recurringTotal", () => {
  it("adds the month's subscriptions and leaves personal ones out", () => {
    const list = [
      expense({ amount: 9.08, recurring: true }),
      expense({ amount: 20, recurring: true, usage: "perso" }),
      expense({ amount: 100 }),
      expense({ amount: 30, recurring: true, date: "2026-04-01" }),
    ];
    expect(recurringTotal(list, "2026-03")).toBe(9.08);
  });
});

describe("studioExpenses", () => {
  it("drops personal expenses and keeps studio and unsorted ones", () => {
    const list = [
      expense({ id: "a", usage: "studio" }),
      expense({ id: "b", usage: "perso" }),
      expense({ id: "c", usage: "a_verifier" }),
    ];
    expect(studioExpenses(list).map((e) => e.id)).toEqual(["a", "c"]);
  });
});
