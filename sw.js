// Funciona sin conexión: la página y los datos se actualizan cuando hay red;
// las fotos que ya se han visto se guardan en el móvil.
const CACHE = 'recetas-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'index.html', 'datos.js', 'manifest.webmanifest', 'icono-192.png'])));
  self.skipWaiting();
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.includes('/fotos/')) {          // fotos: primero lo guardado
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      const copia = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return res;
    })));
  } else {                                          // resto: primero la red
    e.respondWith(fetch(e.request).then(res => {
      const copia = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return res;
    }).catch(() => caches.match(e.request, {ignoreSearch: true})));
  }
});
