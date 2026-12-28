// Application installable : affiche une page « hors connexion » quand le réseau manque.
// Seule cette page est gardée en mémoire : ni contenu, ni administration.
const CACHE = "daara-v1";
const OFFLINE = "/hors-ligne.html";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([OFFLINE, "/icons/icon-192.png"])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.mode === "navigate") e.respondWith(fetch(request).catch(() => caches.match(OFFLINE)));
  else if (new URL(request.url).pathname === "/icons/icon-192.png") e.respondWith(caches.match(request).then((r) => r || fetch(request)));
});

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data.json(); } catch { /* message vide */ }
  e.waitUntil(self.registration.showNotification(d.title || "Daara Khitmatoul Khadim", {
    body: d.body || "", icon: "/icons/icon-192.png", badge: "/icons/icon-192.png", data: { url: d.url || "/membres/espace" },
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || "/", self.location.origin);
  e.waitUntil(self.clients.openWindow(url.origin === self.location.origin ? url.href : "/"));
});
