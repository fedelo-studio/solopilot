import { describe, expect, it } from "vitest";
import {
  countByStatus,
  isOverdue,
  isProjectSlug,
  mostUrgent,
  sortProjects,
  upcomingSteps,
  type StudioProject,
} from "./index";
import { longNowInZurich, todayInZurich } from "./dates";

const base: Omit<StudioProject, "id" | "name" | "status"> = {
  client: "",
  category: "Client",
  phase: "",
  nextStep: "Faire quelque chose",
  collectedAt: "2026-12-16T00:00:00Z",
};
const p = (id: string, status: StudioProject["status"], extra: Partial<StudioProject> = {}): StudioProject => ({
  ...base,
  id,
  name: id,
  status,
  ...extra,
});

describe("pilotage", () => {
  it("accepts only clean slugs", () => {
    expect(isProjectSlug("tax-app")).toBe(true);
    expect(isProjectSlug("../etc")).toBe(false);
    expect(isProjectSlug("a b")).toBe(false);
    expect(isProjectSlug("Tax")).toBe(false);
    expect(isProjectSlug("")).toBe(false);
  });

  it("counts by status", () => {
    const c = countByStatus([p("a", "En cours"), p("b", "En cours"), p("c", "Livré")]);
    expect(c["En cours"]).toBe(2);
    expect(c["Livré"]).toBe(1);
    expect(c["Refusé"]).toBe(0);
  });

  it("sorts active first, then by deadline", () => {
    const out = sortProjects([
      p("z", "Livré"),
      p("b", "En cours"),
      p("a", "En cours", { dueDate: "2026-12-20" }),
      p("c", "En cours", { dueDate: "2026-12-10" }),
    ]).map((x) => x.id);
    expect(out).toEqual(["c", "a", "b", "z"]);
  });

  it("drops vague next steps and closed projects", () => {
    const out = upcomingSteps([
      p("a", "En cours", { nextStep: "À définir" }),
      p("b", "Livré"),
      p("c", "En veille"),
      p("d", "En cours", { nextStep: "" }),
    ]).map((x) => x.id);
    expect(out).toEqual(["c"]);
  });

  it("picks the overdue decision first", () => {
    const d = mostUrgent(
      [
        { id: "1", projectId: "a", title: "", detail: "", dueDate: "2026-12-23" },
        { id: "2", projectId: "b", title: "", detail: "", dueDate: "2026-12-15" },
        { id: "3", projectId: "c", title: "", detail: "" },
      ],
      "2026-12-16",
    );
    expect(d?.id).toBe("2");
    expect(isOverdue("2026-12-15", "2026-12-16")).toBe(true);
    expect(isOverdue(undefined, "2026-12-16")).toBe(false);
  });

  it("uses Zurich time", () => {
    const late = new Date("2026-12-16T23:30:00Z"); // 00:30 on the 17th in Zurich
    expect(todayInZurich(late)).toBe("2026-12-17");
    expect(longNowInZurich(new Date("2026-12-16T14:40:00Z"))).toBe("Mercredi 16 décembre, 15:40");
  });
});
