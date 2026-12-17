import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage = { _m: new Map(), getItem(k) { return this._m.get(k) ?? null; }, setItem(k, v) { this._m.set(k, v); }, removeItem(k) { this._m.delete(k); } };
const { prefs } = await import('../src/shared/prefs.js');

test('mặc định và lưu', () => {
  assert.equal(prefs.get().quiet, false);
  let seen = 0; prefs.onChange(() => { seen++; });
  prefs.set({ quiet: true, textScale: 1.25 });
  assert.equal(prefs.get().quiet, true);
  assert.equal(seen, 1);
  assert.equal(JSON.parse(localStorage.getItem('matthat-lam:prefs')).textScale, 1.25);
});
