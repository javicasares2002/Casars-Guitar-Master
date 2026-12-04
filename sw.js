// Casars Guitar Master: permite abrir la app sin conexión.
// La página se pide primero a la red (para recibir las actualizaciones) y, si no hay red, sale de la caché.
const CACHE = 'casars-guitar-v3';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === location.origin;
  // YouTube, la IA y otros servicios externos van directos a la red (sin pasar por la caché).
  if (!sameOrigin && !url.hostname.startsWith('fonts.g')) return;
  // GitHub Pages guarda los archivos 10 minutos en la caché del navegador: se pide siempre revalidar,
  // para que cada versión nueva aparezca al momento.
  e.respondWith(
    fetch(sameOrigin ? new Request(req, { cache: 'no-cache' }) : req).then((res) => {
      if (res.ok && (new URL(req.url).origin === location.origin || req.url.includes('fonts.g'))) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
  );
});
