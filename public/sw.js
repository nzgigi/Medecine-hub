/*
 * Service worker de Medecine Hub.
 *
 * Il fait une seule chose : afficher une page « hors ligne » quand le réseau manque.
 * Il ne garde en cache aucune page, aucune réponse de l'API et aucune donnée d'un
 * étudiant : le site reste toujours lu en direct depuis le serveur, comme sans PWA.
 */
const CACHE = "medecine-hub-hors-ligne-v1";
const OFFLINE_URL = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.add(new Request(OFFLINE_URL, { cache: "reload" })))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  // Seulement l'ouverture d'une page : tout le reste (API, scripts, images) passe au réseau.
  if (event.request.mode !== "navigate") return;

  event.respondWith(
    fetch(event.request).catch(async () => (await caches.match(OFFLINE_URL)) ?? Response.error())
  );
});
