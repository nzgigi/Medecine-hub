import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, createSessionToken } from "@/lib/server/universityAuth";
import { GET } from "./route";

vi.mock("@/lib/server/presence", () => ({
  getOnlineHandles: () => ["membre-un", "membre-deux"],
}));

async function call(cookie?: string) {
  const headers: Record<string, string> = cookie ? { cookie: `${SESSION_COOKIE_NAME}=${cookie}` } : {};
  const response = await GET(new NextRequest("http://localhost/api/presence/online", { headers }));
  return response.json();
}

describe("GET /api/presence/online", () => {
  it("ne donne que le nombre sans connexion", async () => {
    expect(await call()).toEqual({ success: true, count: 2, handles: [] });
  });

  it("ignore une session falsifiée", async () => {
    expect((await call("faux.jeton")).handles).toEqual([]);
  });

  it("donne la liste à un membre connecté", async () => {
    const token = createSessionToken("etu_test", "test@univ-tlse3.fr");
    expect((await call(token)).handles).toEqual(["membre-un", "membre-deux"]);
  });
});
