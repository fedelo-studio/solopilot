import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/* Garde-fou du design system (Fedelo Outils). Les surfaces et les ombres se
 * décident une fois, dans globals.css et src/components/ui : une page qui
 * invente un fond, une ombre ou un flou fait échouer ce test. */

const SRC = join(__dirname, "..");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.tsx$/.test(name) ? [path] : [];
  });
}

const RULES: { name: string; pattern: RegExp; why: string }[] = [
  { name: "flou", pattern: /\bbackdrop-blur/, why: "pas de verre ni de flou : voile plein (--scrim)" },
  { name: "ombre libre", pattern: /\bshadow-\[/, why: "cinq niveaux seulement : card, raised, pop, modal, panel" },
  { name: "blanc en dur", pattern: /\bbg-white\b|\bbg-black\b/, why: "passer par les tokens de surface" },
  { name: "couleur en dur", pattern: /\b(?:bg|text|border)-\[#/, why: "passer par les tokens" },
  { name: "select natif", pattern: /<select\b/, why: "utiliser Select de components/ui" },
  { name: "tiret cadratin", pattern: /\u2014/, why: "jamais de tiret cadratin" },
];

/** Natif voulu : le formulaire de facture garde trois <select> natifs. */
const ALLOW: Record<string, string[]> = {
  "select natif": ["invoice-edit-form.tsx", "new-invoice-form.tsx", "quote-edit-form.tsx", "new-quote-form.tsx"],
};

describe("design system", () => {
  const all = files(SRC);

  for (const rule of RULES) {
    it(`aucun écart : ${rule.name} (${rule.why})`, () => {
      const hits = all
        .filter((f) => !(ALLOW[rule.name] ?? []).some((a) => f.endsWith(a)))
        .filter((f) => rule.pattern.test(readFileSync(f, "utf8")))
        .map((f) => relative(SRC, f));
      expect(hits).toEqual([]);
    });
  }

  it("une carte blanche ne s'écrit pas à la main hors de components/ui", () => {
    const hits = all
      .filter((f) => !f.includes(`${join("components", "ui")}`) && !f.includes(join("components", "layout")))
      .filter((f) => /\bbg-card\b(?!\/)/.test(readFileSync(f, "utf8")))
      .map((f) => relative(SRC, f));
    expect(hits).toEqual([]);
  });
});
