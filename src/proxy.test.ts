import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "./proxy";

function visit(pathname: string) {
  return proxy(new NextRequest(`http://localhost${pathname}`));
}

describe("proxy : fichiers de l'application installable", () => {
  it.each(["/manifest.webmanifest", "/sw.js", "/offline.html", "/icons/icon-192.png", "/icons/maskable-512.png"])(
    "%s est lisible sans connexion",
    (pathname) => {
      expect(visit(pathname).headers.get("location")).toBeNull();
    }
  );

  it.each(["/manifest.webmanifest.bak", "/sw.js.map", "/offline.html/../membres", "/offline"])(
    "%s reste réservé aux membres",
    (pathname) => {
      expect(visit(pathname).headers.get("location")).toContain("/connexion");
    }
  );
});

describe("proxy : pages réservées", () => {
  it.each(["/", "/membres", "/data/qcm/index.json", "/images/users/x.png"])("%s redirige vers la connexion", (pathname) => {
    expect(visit(pathname).headers.get("location")).toContain("/connexion");
  });

  it("répond 401 aux API sans connexion", () => {
    expect(visit("/api/encouragements").status).toBe(401);
  });
});
