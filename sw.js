// Tiene l'app nel telefono: si apre subito e funziona anche senza rete.
// Mostra la copia salvata e intanto scarica quella nuova. A ogni modifica dell'app alzare CACHE.
const CACHE = "segnalazioni-v25";
const FILE = ["./", "index.html", "bacheca.html", "operaio.html", "priorita.html", "finder.html", "ricevuta.html", "jspdf.umd.min.js", "logo-immobiltrade.jpg", "icona-180.png", "icona-192.png", "icona-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE.map(f => new Request(f, {cache: "reload"}))))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // Eric 09/12: la bacheca (computer, sempre in rete) va presa SEMPRE dalla rete: a Vincenzo restava la copia vecchia
  // (il clic mandava avanti il cartellino). La copia salvata solo se manca la rete.
  if (/bacheca\.html$/.test(new URL(e.request.url).pathname)) {
    e.respondWith(caches.open(CACHE).then(c => fetch(e.request, {cache: "no-cache"})
      .then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })
      .catch(() => c.match(e.request, {ignoreSearch: true}))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async c => {
    const salvata = await c.match(e.request, {ignoreSearch: true});
    const nuova = fetch(e.request, {cache: "no-cache"}).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => salvata);
    return salvata || nuova;
  }));
});
