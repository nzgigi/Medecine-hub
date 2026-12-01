import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { describe, expect, it, vi } from "vitest";

type Listener = (event: Record<string, unknown>) => void;

/** Exécute public/sw.js dans un faux navigateur et renvoie de quoi déclencher ses événements. */
function loadServiceWorker({ online }: { online: boolean }) {
  const listeners: Record<string, Listener> = {};
  const store = new Map<string, Map<string, Response>>([["ancien-cache", new Map()]]);
  const written: string[] = [];

  const caches = {
    open: async (name: string) => {
      const entries = store.get(name) ?? new Map<string, Response>();
      store.set(name, entries);
      return {
        add: async (request: Request) => {
          written.push(new URL(request.url, "http://localhost").pathname);
          entries.set(new URL(request.url, "http://localhost").pathname, new Response("PAGE HORS LIGNE"));
        },
        put: async () => written.push("put"),
      };
    },
    keys: async () => [...store.keys()],
    delete: async (name: string) => store.delete(name),
    match: async (url: string) => {
      for (const entries of store.values()) {
        const hit = entries.get(url);
        if (hit) return hit.clone();
      }
      return undefined;
    },
  };

  const self = {
    addEventListener: (type: string, listener: Listener) => {
      listeners[type] = listener;
    },
    skipWaiting: vi.fn(async () => {}),
    clients: { claim: vi.fn(async () => {}) },
  };

  // Un navigateur résout "/offline.html" tout seul ; le Request de Node exige une adresse complète.
  class BrowserRequest {
    url: string;
    constructor(url: string) {
      this.url = new URL(url, "http://localhost/").href;
    }
  }

  const context = vm.createContext({
    self,
    caches,
    Request: BrowserRequest,
    Response,
    fetch: async () => {
      if (!online) throw new TypeError("Failed to fetch");
      return new Response("PAGE EN LIGNE");
    },
  });
  vm.runInContext(fs.readFileSync(path.join(process.cwd(), "public", "sw.js"), "utf8"), context);

  async function fire(type: string, event: Record<string, unknown> = {}) {
    let pending: Promise<unknown> | undefined;
    let response: Promise<Response> | undefined;
    listeners[type]({
      ...event,
      waitUntil: (promise: Promise<unknown>) => (pending = promise),
      respondWith: (promise: Promise<Response>) => (response = promise),
    });
    await pending;
    return response ? await response : undefined;
  }

  return { fire, store, written, self };
}

// Mode d'une requête : "navigate" pour l'ouverture d'une page, "cors" ou autre pour le reste.
const withMode = (mode: string, url = "http://localhost/x") => ({
  request: { url, mode },
});

describe("service worker", () => {
  it("garde uniquement la page hors ligne à l'installation, et supprime les anciens caches à l'activation", async () => {
    const sw = loadServiceWorker({ online: true });

    await sw.fire("install");
    expect(sw.written).toEqual(["/offline.html"]);
    expect(sw.self.skipWaiting).toHaveBeenCalled();

    await sw.fire("activate");
    expect([...sw.store.keys()]).toEqual(["medecine-hub-hors-ligne-v1"]);
    expect(sw.self.clients.claim).toHaveBeenCalled();
  });

  it("affiche la page hors ligne quand le réseau manque", async () => {
    const sw = loadServiceWorker({ online: false });
    await sw.fire("install");

    const response = await sw.fire("fetch", withMode("navigate"));
    expect(await response?.text()).toBe("PAGE HORS LIGNE");
  });

  it("laisse passer la page en direct quand le réseau fonctionne", async () => {
    const sw = loadServiceWorker({ online: true });
    await sw.fire("install");

    const response = await sw.fire("fetch", withMode("navigate"));
    expect(await response?.text()).toBe("PAGE EN LIGNE");
  });

  it.each(["cors", "no-cors", "same-origin"])("ne touche pas aux requêtes %s (API, scripts, images)", async (mode) => {
    const sw = loadServiceWorker({ online: false });
    await sw.fire("install");

    expect(await sw.fire("fetch", withMode(mode, "http://localhost/api/qcm/save"))).toBeUndefined();
  });

  it("ne met jamais une page ou une réponse d'API en cache", async () => {
    const sw = loadServiceWorker({ online: true });
    await sw.fire("install");
    await sw.fire("fetch", withMode("navigate"));
    await sw.fire("fetch", withMode("cors", "http://localhost/api/users/history"));

    expect(sw.written).toEqual(["/offline.html"]);
  });
});
