import { describe, expect, it } from "vitest";
import type { StudioProject } from "./index";
import { runRigueur, type RigueurCheck } from "./rigueur";

const TODAY = "2026-12-16";
const NOW = new Date("2026-12-16T09:00:00Z");

function project(overrides: Partial<StudioProject> = {}): StudioProject {
  return {
    id: "p",
    name: "Projet",
    client: "Client",
    category: "Client",
    status: "En cours",
    phase: "",
    nextStep: "Livrer la maquette",
    collectedAt: "2026-12-16T07:00:00Z",
    ...overrides,
  };
}

function run(projects: StudioProject[], extra: Partial<Parameters<typeof runRigueur>[0]> = {}) {
  const lastJournal = Object.fromEntries(projects.map((p) => [p.id, "2026-12-15"]));
  const checks = runRigueur({ projects, lastJournal, unclassifiedExpenses: 0, today: TODAY, now: NOW, ...extra });
  return Object.fromEntries(checks.map((c) => [c.id, c])) as Record<RigueurCheck["id"], RigueurCheck>;
}

describe("runRigueur", () => {
  it("passes everything on a tidy studio", () => {
    const checks = run([project({ id: "a" }), project({ id: "b", status: "En veille" })]);
    expect(Object.values(checks).every((c) => c.ok)).toBe(true);
  });

  it("flags more than three client projects in production, not studio ones", () => {
    const four = ["a", "b", "c", "d"].map((id) => project({ id, name: id }));
    const checks = run([...four, project({ id: "s", category: "Studio" })]);
    expect(checks.production.ok).toBe(false);
    expect(checks.production.items).toHaveLength(4);
    expect(run(four.slice(0, 3)).production.ok).toBe(true);
  });

  it("flags active projects without a next step, and paused ones apart", () => {
    const checks = run([
      project({ id: "a", nextStep: "  " }),
      project({ id: "b", status: "En veille", nextStep: "" }),
      project({ id: "c", status: "Livré", nextStep: "" }),
    ]);
    expect(checks["next-step"].items.map((i) => i.href)).toEqual(["/studio/a"]);
    expect(checks.paused.items.map((i) => i.href)).toEqual(["/studio/b"]);
  });

  it("flags overdue deadlines only", () => {
    const checks = run([
      project({ id: "a", dueDate: "2026-12-15" }),
      project({ id: "b", dueDate: "2026-12-16" }),
    ]);
    expect(checks.overdue.items.map((i) => i.href)).toEqual(["/studio/a"]);
  });

  it("flags a running project whose journal is silent", () => {
    const projects = [project({ id: "a" }), project({ id: "b" }), project({ id: "c" })];
    const checks = run(projects, { lastJournal: { a: "2026-12-02", b: "2026-12-01" } });
    expect(checks.silent.items.map((i) => i.href)).toEqual(["/studio/b", "/studio/c"]);
  });

  it("points to the expenses still to check", () => {
    const checks = run([project()], { unclassifiedExpenses: 3 });
    expect(checks.expenses.ok).toBe(false);
    expect(checks.expenses.items[0].href).toBe("/depenses?usage=a_verifier");
  });

  it("flags a stale or missing collect", () => {
    expect(run([project({ collectedAt: "2026-12-14T07:00:00Z" })]).collect.ok).toBe(false);
    expect(run([]).collect.ok).toBe(false);
  });
});
