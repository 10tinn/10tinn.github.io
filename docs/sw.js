// Noira: aplikasi dibuka langsung dari simpanan HP, jadi cepat walau jaringan pelan. Versi baru diunduh di belakang layar.
const APP = 'jepret-app-v25', LUAR = 'jepret-luar', FILE = ['./', 'manifest.json', 'en.json', 'icon-192.png', 'icon-512.png', 'icon-mask.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('jepret-app-') && n !== APP).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin === location.origin) { // simpanan dulu, server kalau belum ada
    if (u.pathname.includes('/.well-known/')) return;
    e.respondWith(caches.open(APP).then(async c => (await c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true })) || fetch(r)));
  } else if (/fonts\.(googleapis|gstatic)\.com$|cdn\.jsdelivr\.net$/.test(u.hostname)) { // huruf dan alat pengenal
    e.respondWith(caches.open(LUAR).then(async c => (await c.match(r)) || fetch(r).then(q => { if (q.ok || q.type === 'opaque') c.put(r, q.clone()); return q; })));
  }
});
