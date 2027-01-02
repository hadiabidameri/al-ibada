// Offline support: the app page is fetched fresh when online and served from cache when offline.
const CACHE = "al-ibada-v70";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "../img/icon-192.png", "../img/icon-512.png", "../img/favicon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && !k.startsWith("quran-") && !k.startsWith("lib-") && !k.startsWith("tilawa-")).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (new URL(req.url).origin !== location.origin && !req.url.includes("fonts.g")) return;
  if (/\/vendor\/tilawa\/v3\/(models|reference)\//.test(req.url)) return; // the coach keeps these in its own "tilawa-models" cache
  if (/\/(mushaf|translations|stories)\//.test(req.url)) return; // the Quran reader and the story books keep these in their own "quran-" caches
  e.respondWith(fetch(req).then(res => {
    if (res.status === 200 && (new URL(req.url).origin === location.origin || req.url.includes("fonts.g"))) {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy));
    }
    return res;
  }).catch(() => caches.match(req).then(r => r || caches.match("./index.html"))));
});
