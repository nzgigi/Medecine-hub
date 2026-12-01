import crypto from "crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { signScoreShare, verifyScoreShareSignature } from "./scoreShareSignature";

const params = { matiere: "Cardiologie", annee: 2026, score: 15 };

describe("signature des scores partagés", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("ne dépend jamais du mot de passe admin", () => {
    vi.stubEnv("SESSION_SECRET", "cle-de-test");
    vi.stubEnv("ADMIN_PASSWORD", "premier-mot-de-passe");
    const first = signScoreShare(params);
    vi.stubEnv("ADMIN_PASSWORD", "second-mot-de-passe");

    expect(signScoreShare(params)).toBe(first);
  });

  it("n'utilise pas la clé de session telle quelle", () => {
    vi.stubEnv("SCORE_SHARE_SECRET", "");
    vi.stubEnv("ADMIN_SESSION_SECRET", "");
    vi.stubEnv("SESSION_SECRET", "cle-de-test");
    const direct = crypto.createHmac("sha256", "cle-de-test").update("Cardiologie|2026|15.00").digest("base64url");

    expect(signScoreShare(params)).not.toBe(direct);
  });

  it("refuse un score modifié", () => {
    const signature = signScoreShare(params);

    expect(verifyScoreShareSignature(params, signature)).toBe(true);
    expect(verifyScoreShareSignature({ ...params, score: 20 }, signature)).toBe(false);
  });
});
