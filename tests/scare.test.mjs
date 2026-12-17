import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createScareManager } from '../src/shared/scare.js';

globalThis.localStorage = { _m: new Map(), getItem(k) { return this._m.get(k) ?? null; }, setItem(k, v) { this._m.set(k, v); }, removeItem(k) { this._m.delete(k); } };
const data = JSON.parse(readFileSync(new URL('../data/shared/scares.json', import.meta.url), 'utf8'));

const mk = (game, clock) => createScareManager({ data, game, playMinutes: () => clock.t, storageKey: `t:${game}:${Math.random()}` });

test('8 phút đầu không có cú rợn', () => {
  const c = { t: 7 }; const s = mk(1, c);
  assert.equal(s.emit('document:reopened', { docId: 'D01', page: '14/11' }), null);
});
test('chỉ phát một lần và tôn trọng khoảng cách L2', () => {
  const c = { t: 41 }; const s = mk(1, c);
  assert.equal(s.emit('uv:on', { docId: 'D09' })?.id, 'M03');
  assert.equal(s.emit('uv:on', { docId: 'D09' }), null);
  c.t = 44; assert.equal(s.emit('testimony:playing'), null); // M04 minPlay 58 và cách < 6 phút
  c.t = 58; assert.equal(s.emit('testimony:playing')?.id, 'M04');
});
test('L3 cần cách L2 >= 10 phút', () => {
  const c = { t: 62 }; const s = mk(2, c);
  assert.equal(s.emit('storm:surge')?.id, 'M11');
  c.t = 65; assert.equal(s.emit('lamp:sweep'), null);
  c.t = 72; assert.equal(s.emit('lamp:sweep')?.id, 'M10');
});
test('sự kiện lạ không phát gì', () => {
  const c = { t: 90 }; const s = mk(3, c);
  assert.equal(s.emit('khong-co'), null);
});
