import crypto from "crypto";
import { scoreShareSignaturePayload, type SignedScoreShareParams } from "@/lib/shareScore";

/**
 * Les signatures sont visibles dans les liens partagés : elles ne doivent jamais reposer sur
 * ADMIN_PASSWORD, qu'on pourrait alors deviner hors ligne. La clé est dérivée pour rester
 * distincte de celle des sessions.
 */
function getScoreShareSecret() {
  const secret =
    process.env.SCORE_SHARE_SECRET ||
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SESSION_SECRET ||
    "medecine-hub-dev-secret";

  return crypto.createHmac("sha256", secret).update("medecine-hub:score-share").digest();
}

export function signScoreShare(params: SignedScoreShareParams): string {
  return crypto
    .createHmac("sha256", getScoreShareSecret())
    .update(scoreShareSignaturePayload(params))
    .digest("base64url");
}

export function verifyScoreShareSignature(
  params: SignedScoreShareParams,
  signature: string | null | undefined
): boolean {
  if (!signature) return false;

  const expected = signScoreShare(params);
  const expectedBuffer = Buffer.from(expected);
  const signatureBuffer = Buffer.from(signature);

  if (expectedBuffer.length !== signatureBuffer.length) return false;

  return crypto.timingSafeEqual(expectedBuffer, signatureBuffer);
}
