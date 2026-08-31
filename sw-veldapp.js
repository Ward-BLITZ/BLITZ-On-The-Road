// Blitz Power Veldapp — service worker.
// Doel: enkel de app-shell (dit HTML-bestand) offline-vriendelijk cachen zodat
// Chrome/Android de PWA als "echte app" installeerbaar acht. Verhoog
// CACHE_VERSION bij elke inhoudelijke wijziging aan veldapp.html/manifest/icon,
// anders blijft een telefoon die de app al installeerde een oude versie tonen.
const CACHE_VERSION = 'blitz-veldapp-v2';
const APP_SHELL = ['./veldapp.html', './manifest-veldapp.json', './icon-veldapp.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Netwerk-eerst voor de app zelf (altijd de laatste versie als je online bent),
// met cache als terugval zodat de app ook zonder bereik nog opent.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        const copy = resp.clone();
        caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, copy)).catch(() => {});
        return resp;
      })
      .catch(() => caches.match(event.request))
  );
});
