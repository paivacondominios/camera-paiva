// Guarda o app no aparelho para abrir sem internet.
const CACHE = 'camera-paiva-v15';
const FILES = ['./', './index.html', './manifest.json', './icon-v2-192.png', './icon-v2-512.png', './apple-touch-icon.png', './logo-paiva.png','./config.js?v=13','./cimento.jpg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Rede primeiro (pega versões novas); sem internet, usa a cópia guardada.
  e.respondWith(fetch(e.request).then(r => {
    const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
