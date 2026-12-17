// Service worker: mã Vite có băm tên -> cache-first; trang, dữ liệu, ảnh không băm -> network-first (có bản cache dự phòng).
// Cache có tiền tố theo phạm vi để không đụng ứng dụng khác cùng origin; đổi V khi cần buộc làm mới.
const PREFIX = 'matthat-lam:' + new URL(self.registration.scope).pathname + ':';
const V = PREFIX + 'v2';
// Cache sẵn các trang và mã băm của chúng ngay khi cài, để lần mở sau (kể cả mất mạng) chạy được trang chủ và từng game.
const PAGES = ['index.html', 'game1.html', 'game2.html', 'game3.html', 'game4.html', 'game5.html', 'meta.html', 'manifest.webmanifest'];
async function precache() {
  const c = await caches.open(V);
  const base = self.registration.scope;
  for (const p of PAGES) {
    try {
      const url = new URL(p, base).href;
      const res = await fetch(url, { cache: 'reload' });
      if (!res.ok) continue;
      await c.put(url, res.clone());
      if (p === 'index.html') await c.put(base, res.clone());
      if (!p.endsWith('.html')) continue;
      const html = await res.text();
      for (const m of html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)) {
        const u = new URL(m[1], base).href;
        try { const r = await fetch(u); if (r.ok) await c.put(u, r); } catch { /* bỏ qua tệp lỗi */ }
      }
    } catch { /* bỏ qua trang lỗi, vẫn cài tiếp */ }
  }
}
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(precache()); });
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== V) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  const url = new URL(r.url);
  if (r.method !== 'GET' || url.origin !== location.origin) return;
  if (r.headers.has('range')) return; // Range (audio/video, Safari): để mạng xử lý, tránh trả 200 thay 206
  const immutable = /\/assets\/[^/]+-[\w-]{8,}\.[^/]+$/.test(url.pathname);
  e.respondWith((async () => {
    const c = await caches.open(V);
    if (immutable) {
      const hit = await c.match(r);
      if (hit) return hit;
    }
    try {
      const n = await fetch(r);
      if (n.ok && n.status === 200) await c.put(r, n.clone()).catch(() => {});
      if (n.ok || n.status < 500) return n;
    } catch { /* ngoại tuyến */ }
    return (await c.match(r)) || (await c.match(new URL('index.html', self.registration.scope))) || Response.error();
  })());
});
