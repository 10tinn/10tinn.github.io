// Jepret: simpan aplikasi supaya tetap bisa dibuka tanpa internet dan tanpa Termux.
const APP = 'jepret-app-v18', LUAR = 'jepret-luar', FILE = ['./', 'manifest.json', 'en.json', 'icon-192.png', 'icon-512.png', 'icon-mask.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(FILE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('jepret-app-') && n !== APP).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin === location.origin) { // versi terbaru dulu, simpanan kalau server mati
    e.respondWith(fetch(r).then(q => { if (q.ok) { const s = q.clone(); caches.open(APP).then(c => c.put(r.mode === 'navigate' ? './' : r, s)); } return q; }).catch(async () => (await caches.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true })) || Response.error()));
  } else if (/fonts\.(googleapis|gstatic)\.com$|cdn\.jsdelivr\.net$/.test(u.hostname)) { // huruf dan alat pengenal
    e.respondWith(caches.open(LUAR).then(async c => (await c.match(r)) || fetch(r).then(q => { if (q.ok || q.type === 'opaque') c.put(r, q.clone()); return q; })));
  }
});
