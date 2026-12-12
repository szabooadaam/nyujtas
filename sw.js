// Nyújtás – offline gyorsítótár. Új kiadásnál emeld a verziót.
// Hálózat először (friss változat, ha van net), gyorsítótár tartaléknak (offline).
const V = 'nyujtas-v5';
const FILES = [
  './', './index.html', './engine.js', './manifest.webmanifest', './nyujtas.html',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'
];
const TIMEOUT = 4000; // ennyi ideig vár a hálózatra, utána a gyorsítótárból tölt
let slowUntil = 0;     // gyenge hálózat után 30 mp-ig rögtön a tárolt példányt adja

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(V);
    const net = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
      if (res.ok) cache.put(req.url, res.clone());
      return res;
    });
    net.catch(() => {}); // a késői hálózati hibát elnyeljük
    if (Date.now() < slowUntil) {
      const quick = await cache.match(req, { ignoreSearch: true });
      if (quick) return quick;
    }
    const late = new Promise(r => setTimeout(r, TIMEOUT));
    try {
      const res = await Promise.race([net, late]);
      if (res) return res;
      slowUntil = Date.now() + 30000;
    } catch (err) { /* nincs net */ }
    const hit = await cache.match(req, { ignoreSearch: true });
    return hit || net;
  })());
});
