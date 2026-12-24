/* WIHA Terrain – fonctionnement hors ligne.
   Changer VERSION à chaque mise à jour des fichiers pour que les téléphones la récupèrent. */
const VERSION = 'wiha-terrain-v9';
const APP = [
  './', 'index.html', 'app.js', 'docgen.js', 'manifest.webmanifest',
  'lib/leaflet.js', 'lib/leaflet.css', 'lib/jszip.min.js',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'templates/FR_general.docx', 'templates/FR_eolien.docx',
  'templates/EN_general.docx', 'templates/EN_eolien.docx',
  'templates/DE_general.docx', 'templates/DE_eolien.docx',
];
const TILES = 'wiha-tiles';
const TILE_HOSTS = ['server.arcgisonline.com', 'tile.openstreetmap.org'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(APP)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== TILES).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // fonds de carte : réutilise les tuiles déjà vues (utile sans réseau sur le terrain)
  if (TILE_HOSTS.includes(url.hostname)) {
    e.respondWith(caches.open(TILES).then(async (c) => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      try {
        const r = await fetch(e.request);
        if (r.ok || r.type === 'opaque') {
          c.put(e.request, r.clone());
          c.keys().then((k) => { if (k.length > 3000) k.slice(0, 500).forEach((x) => c.delete(x)); });
        }
        return r;
      } catch (err) { return new Response('', { status: 504 }); }
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  // fichiers de l'application : cache d'abord, puis réseau
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
