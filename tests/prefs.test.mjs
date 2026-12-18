import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage = { _m: new Map(), getItem(k) { return this._m.get(k) ?? null; }, setItem(k, v) { this._m.set(k, v); }, removeItem(k) { this._m.delete(k); } };
const { prefs } = await import('../src/shared/prefs.js');

test('mặc định và lưu', () => {
  assert.equal(prefs.get().quiet, false);
  assert.equal(prefs.get().softenBlood, true);
  prefs.set({ softenBlood: false });
  assert.equal(JSON.parse(localStorage.getItem('matthat-lam:prefs')).softenBlood, false);
  let seen = 0; prefs.onChange(() => { seen++; });
  prefs.set({ quiet: true, textScale: 1.25 });
  assert.equal(prefs.get().quiet, true);
  assert.equal(seen, 1);
  assert.equal(JSON.parse(localStorage.getItem('matthat-lam:prefs')).textScale, 1.25);
});

test('state hỏng hoặc null quay về mặc định', async () => {
  localStorage.setItem('matthat-lam:prefs', JSON.stringify({ textScale: 1000000, quiet: 'false', seenNotice: 'yes' }));
  const mod = await import('../src/shared/prefs.js?hong=1');
  const p = mod.prefs.get();
  assert.equal(p.textScale, 1);
  assert.equal(p.quiet, false);
  assert.equal(p.seenNotice, false);
});

test('Người đã đọc cảnh báo cũ vẫn nhận lựa chọn mới và mặc định làm dịu', async () => {
  localStorage.setItem('matthat-lam:prefs', JSON.stringify({ seenNotice:true, quiet:true }));
  const { prefs: legacy } = await import('../src/shared/prefs.js?legacy');
  assert.equal(legacy.get().seenNotice, false);
  assert.equal(legacy.get().softenBlood, true);
  assert.equal(legacy.get().quiet, true);
});
