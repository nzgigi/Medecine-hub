import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// La base SQLite se trouve dans <dossier courant>/data/db : on travaille dans un dossier temporaire
// pour ne jamais toucher à la vraie base.
const originalCwd = process.cwd();
const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "mh-encouragements-"));

type Modules = {
  users: typeof import("./userStore");
  encouragements: typeof import("./encouragements");
  monitoring: typeof import("./monitoring");
};
let m: Modules;

beforeAll(async () => {
  process.chdir(workDir);
  m = {
    users: await import("./userStore"),
    encouragements: await import("./encouragements"),
    monitoring: await import("./monitoring"),
  };

  m.users.upsertUser({ sub: "etu_a", name: "Alice Test", email: "alice@univ-tlse3.fr" });
  m.users.upsertUser({ sub: "etu_b", name: "Bruno Test", email: "bruno@univ-tlse3.fr" });
  m.encouragements.createEncouragement("etu_a", "Courage, on est avec toi !", true);
  m.encouragements.createEncouragement("etu_b", "Respire, une question à la fois.", false);
});

afterAll(() => {
  process.chdir(originalCwd);
});

describe("qui a écrit quel encouragement", () => {
  it("le monitoring montre l'auteur de chaque message, même anonyme", () => {
    const { encouragements } = m.monitoring.getMonitoringData();

    expect(encouragements.total).toBe(2);
    expect(encouragements.thisWeek).toBe(2);
    // Le plus récent d'abord.
    expect(encouragements.recent.map((item) => [item.message, item.userName, item.showProfile])).toEqual([
      ["Respire, une question à la fois.", "Bruno Test", false],
      ["Courage, on est avec toi !", "Alice Test", true],
    ]);
  });

  it("les autres étudiants ne voient pas l'auteur d'un message anonyme", () => {
    const visible = m.encouragements.listPublicEncouragements("etu_a");
    const anonymous = visible.find((item) => item.message.startsWith("Respire"));
    const signed = visible.find((item) => item.message.startsWith("Courage"));

    expect(anonymous?.author).toBeNull();
    expect(JSON.stringify(anonymous)).not.toContain("Bruno");
    expect(signed?.author?.name).toBe("Alice Test");
  });
});
