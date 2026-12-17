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
