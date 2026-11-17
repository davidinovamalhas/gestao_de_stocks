// Service worker mínimo: permite instalar a app e abrir o ecrã mesmo sem rede.
// Os dados (Supabase) são sempre pedidos à rede; nunca são guardados em cache.
const CACHE = 'stock-inova-v1';
const FICHEIROS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHEIROS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
    const req = e.request, url = new URL(req.url);
    if (req.method !== 'GET' || url.hostname.endsWith('supabase.co')) return;   // dados: sempre rede
    // Páginas e ficheiros próprios: rede primeiro (apanha sempre a versão nova), cache se estiver offline
    e.respondWith(fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return r; }).catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
});
