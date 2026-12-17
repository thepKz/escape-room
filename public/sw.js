// Service worker tối giản: cache-first cho ảnh/font/mã đã băm, network-first cho trang HTML và dữ liệu.
const V = 'ml-v1';
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== V) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const isPage = r.mode === 'navigate' || /\.(html|json)$/.test(new URL(r.url).pathname);
  e.respondWith((async () => {
    const c = await caches.open(V);
    if (isPage) {
      try { const n = await fetch(r); if (n.ok) c.put(r, n.clone()); return n; }
      catch { return (await c.match(r)) || (await c.match('./index.html')) || Response.error(); }
    }
    const hit = await c.match(r);
    if (hit) return hit;
    const n = await fetch(r);
    if (n.ok) c.put(r, n.clone());
    return n;
  })());
});
