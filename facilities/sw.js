// Guarda o app no aparelho para abrir sem internet.
const CACHE = 'facilities-paiva-f3';
const FILES = ['./', './index.html', './morador.html', './manifest.json', './icon-f2-192.png', './icon-f2-512.png', './apple-touch-icon.png', './jsqr.js', './logo-paiva.png','./config.js?v=13','./cimento.jpg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('facilities-paiva-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const FONTES = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Fontes: cópia guardada primeiro (não mudam).
  if (FONTES.test(e.request.url)) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => { const c = n.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return n; })));
    return;
  }
  if (u.origin !== location.origin) return;
  // Rede primeiro para pegar versões novas, mas com limite de 1,5 s: internet fraca abre na hora pela cópia guardada.
  const rede = fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); } return r; });
  const guardada = new Promise(ok => setTimeout(ok, 1500)).then(() => caches.match(e.request));
  e.respondWith(Promise.race([rede, guardada.then(r => r || rede)]).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
  e.waitUntil(rede.catch(() => {}));
});
