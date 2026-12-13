// Atemschutzpass – Offline-Speicher. Bei neuer Version VERSION erhöhen.
const VERSION = 'asp-v28';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
const EXTRA = ['./lib/jspdf.umd.min.js', './lib/jspdf.plugin.autotable.min.js']; // PDF-Export, optional

// Neue Version laden, aber erst aktivieren, wenn in der App „Jetzt laden“ getippt wird.
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, {cache: 'reload'})))
    .then(() => Promise.all(EXTRA.map(u => c.add(new Request(u, {cache: 'reload'})).catch(() => {}))))));
});
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// App-Dateien aus dem Speicher (offline), alles andere (Schriften) beim ersten Laden merken.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, {ignoreSearch: true});
    if (hit) return hit;
    try {
      const r = await fetch(e.request);
      if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone());
      return r;
    } catch (err) {
      if (e.request.mode === 'navigate') return c.match('./index.html');
      throw err;
    }
  }));
});
