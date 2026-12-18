// Service worker: mã Vite có băm tên -> cache-first; trang, dữ liệu, ảnh không băm -> network-first (có bản cache dự phòng).
// Cache có tiền tố theo phạm vi để không đụng ứng dụng khác cùng origin; đổi V khi cần buộc làm mới.
const PREFIX = 'matthat-lam:' + new URL(self.registration.scope).pathname + ':';
const V = PREFIX + 'v4-classic';
// Cache sẵn các trang và mã băm của chúng ngay khi cài, để lần mở sau (kể cả mất mạng) chạy được trang chủ và từng game.
const PAGES = ['index.html', 'game1.html', 'game2.html', 'game3.html', 'game4.html', 'game5.html', 'meta.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
async function precache() {
  const c = await caches.open(V);
  const base = self.registration.scope;
  const seen = new Set();
  // Lấy và cache một tệp; JS thì lần theo import (tĩnh và động), CSS thì lần theo url() font/ảnh trong assets.
  async function grab(url) {
    if (seen.has(url)) return null;
    seen.add(url);
    try {
      const res = await fetch(url, { cache: 'reload' });
      if (!res.ok) return null;
      await c.put(url, res.clone());
      return res;
    } catch { return null; }
  }
  async function crawl(url, text) {
    if (/\/assets\/index-/.test(url)) {
      for (const m of text.matchAll(/img\/([A-Za-z0-9_][A-Za-z0-9_.-]{0,80}\.(?:webp|jpg|png))/g)) await grab(new URL('img/' + m[1], base).href);
      // Ảnh bìa các game được ghép tên lúc chạy (cover-<id>.jpg) hoặc ghi là tên trơn trong dữ liệu trang chủ.
      for (const m of text.matchAll(/["']([A-Za-z0-9_-]{2,40}\.(?:webp|jpg))["']/g)) await grab(new URL('img/' + m[1], base).href);
      for (const n of ['cover-game1.jpg', 'cover-game2.jpg', 'cover-game3.jpg']) await grab(new URL('img/' + n, base).href);
      // Họa tiết khung, giấy, biển đồng nằm trong img/ui/ và được CSS gọi bằng url(), nên cache sẵn theo danh sách.
      for (const n of ['frame-oval', 'frame-arch', 'frame-round', 'corner', 'banner', 'plate-btn', 'seal', 'tag-paper', 'parchment', 'ticket', 'divider', 'tape', 'rope', 'plaque']) await grab(new URL('img/ui/orn-' + n + '.webp', base).href);
      await grab(new URL('img/shared-warning-bg.webp', base).href);
    }
    const re = /\.js\b|\.css\b/.test(url) ? /["'(](\.\/[A-Za-z0-9_][A-Za-z0-9_.-]{0,100}\.(?:js|css|woff2))["')]/g : null;
    if (!re) return;
    for (const m of text.matchAll(re)) {
      const next = new URL(m[1], url).href;
      if (new URL(next).origin !== new URL(base).origin || seen.has(next)) continue;
      const r = await grab(next);
      if (r && /\.(js|css)$/.test(next)) await crawl(next, await r.clone().text());
    }
  }
  for (const p of PAGES) {
    const url = new URL(p, base).href;
    const res = await grab(url);
    if (!res) continue;
    if (p === 'index.html') await c.put(base, res.clone());
    if (!p.endsWith('.html')) continue;
    const html = await res.clone().text();
    if (p === 'index.html') for (const m of html.matchAll(/(?:src|href)="(\.\/img\/[^"]+)"/g)) await grab(new URL(m[1], base).href);
    for (const m of html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)) {
      const u = new URL(m[1], base).href;
      const r = await grab(u);
      if (r && /\.(js|css)$/.test(u)) await crawl(u, await r.clone().text());
    }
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
      const hit = await c.match(r, { ignoreVary: true });
      if (hit) return hit;
    }
    try {
      const n = await fetch(r);
      if (n.ok && n.status === 200) await c.put(r, n.clone()).catch(() => {});
      if (n.ok || n.status < 500) return n;
    } catch { /* ngoại tuyến */ }
    return (await c.match(r, { ignoreVary: true })) || (r.mode === 'navigate' ? await c.match(new URL('index.html', self.registration.scope)) : null) || Response.error();
  })());
});
