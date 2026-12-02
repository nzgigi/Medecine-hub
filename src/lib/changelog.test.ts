import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

interface Entry {
  id: string;
  date: string;
  tag: string;
  title: string;
  description: string;
}

const entries = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "public", "data", "changelog.json"), "utf8")
) as Entry[];

// Chaque entrée devient une notification (clé "maj:<id>") : un doublon d'identifiant ou une date
// mal écrite casserait la cloche ou le classement de la page des mises à jour.
describe("journal des mises à jour", () => {
  it("a des identifiants uniques", () => {
    const ids = entries.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(entries.map((entry) => [entry.id, entry] as const))("%s est complète", (_id, entry) => {
    expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(new Date(`${entry.date}T00:00:00`).getTime())).toBe(false);
    expect(["nouveaute", "amelioration", "correction"]).toContain(entry.tag);
    expect(entry.title.trim().length).toBeGreaterThan(5);
    expect(entry.description.trim().length).toBeGreaterThan(20);
    expect(entry.id.startsWith(entry.date)).toBe(true);
  });
});
