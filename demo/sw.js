// Guarda la app para usarla sin internet. Con conexión busca primero la versión nueva.
const CACHE = 'pos-light-1.2.1'
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']
self.addEventListener('install', (e) => {
  self.skipWaiting()
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)))
})
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('pos-light-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()))
})
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return
  const key = e.request.mode === 'navigate' ? './' : e.request
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(key, copy))) }
    return r
  }).catch(async () => (await caches.match(key)) || Response.error()))
})
