import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';

test('Worker lấy HTML, JSON mới trước cache và giữ bản đọc ngoại tuyến', async () => {
  const handlers = {};
  const stored = new Map();
  const origin = 'https://lam.test';
  let revision = 'cũ';
  const cache = { put: (request,response) => stored.set(request.url,response), match: request => stored.get(request.url)?.clone() };
  runInNewContext(readFileSync(new URL('../public/sw.js',import.meta.url),'utf8'), {
    self: {addEventListener: (name,fn) => { handlers[name] = fn; }, registration: { scope: origin + '/' }},
    location: { origin }, caches: { open: () => cache }, URL, Response,
    fetch: async () => { if (!revision) throw new Error('Mất mạng'); return new Response(revision); },
  });
  async function load(path) {
    let response;
    handlers.fetch({ request: {method:'GET',url:origin+path,mode:path==='/'?'navigate':'same-origin',headers:{has:()=>false}}, respondWith: promise => { response = promise; } });
    return (await response).text();
  }
  for (const path of ['/', '/game2.html', '/data/case.json']) {
    revision = 'cũ'; assert.equal(await load(path),'cũ');
    revision = 'mới'; assert.equal(await load(path),'mới');
    revision = ''; assert.equal(await load(path),'mới');
  }
  revision = 'cũ'; assert.equal(await load('/assets/game1-one.js'),'cũ');
  revision = 'mới'; assert.equal(await load('/assets/game1-two.js'),'mới');
});

test('Worker bỏ qua Range và không cache phản hồi lỗi 5xx', async () => {
  const handlers = {};
  const stored = new Map();
  const origin = 'https://lam.test';
  const cache = { put: (request, response) => stored.set(request.url, response), match: (request) => stored.get(request.url)?.clone() };
  let status = 200;
  runInNewContext(readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8'), {
    self: { addEventListener: (name, fn) => { handlers[name] = fn; }, registration: { scope: origin + '/' } },
    location: { origin }, caches: { open: () => cache }, URL, Response,
    fetch: async () => new Response(status === 200 ? 'tốt' : 'lỗi', { status }),
  });
  const ask = (path, headers = {}) => {
    let response;
    handlers.fetch({ request: { method: 'GET', url: origin + path, mode: 'same-origin', headers: { has: (k) => k in headers } }, respondWith: (p) => { response = p; } });
    return response;
  };
  assert.equal(ask('/img/a.webp', { range: 'bytes=0-9' }), undefined, 'Range phải để mạng xử lý');
  assert.equal(await (await ask('/img/b.webp')).text(), 'tốt');
  status = 503;
  assert.equal(await (await ask('/img/b.webp')).text(), 'tốt', '5xx phải dùng bản cache tốt');
});

test('Worker cache sẵn trang và mã băm khi cài để mở được ngoại tuyến', async () => {
  const handlers = {};
  const stored = new Map();
  const origin = 'https://lam.test';
  const cache = { put: async (request, response) => stored.set(typeof request === 'string' ? request : request.url, response), match: async (request) => stored.get(typeof request === 'string' ? request : request.url)?.clone() };
  const pages = { '/index.html': '<script src="./assets/index-abcdef12.js"></script><link href="./assets/index-abcdef12.css">', '/game1.html': '<script src="./assets/game1-12345678.js"></script>' };
  runInNewContext(readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8'), {
    self: { addEventListener: (name, fn) => { handlers[name] = fn; }, registration: { scope: origin + '/' }, skipWaiting() {} },
    location: { origin }, caches: { open: async () => cache }, URL, Response,
    fetch: async (url) => { const path = new URL(url).pathname; return pages[path] ? new Response(pages[path]) : path.startsWith('/assets/') ? new Response('x') : new Response('', { status: 404 }); },
  });
  let wait; handlers.install({ waitUntil: (p) => { wait = p; } });
  await wait;
  for (const u of ['/', '/index.html', '/game1.html', '/assets/index-abcdef12.js', '/assets/index-abcdef12.css', '/assets/game1-12345678.js']) assert.ok(stored.has(origin + u), 'thiếu ' + u);
});
