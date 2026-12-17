import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { towerToRed, redToTower, shiftRange, clampShift, initialShift } from '../src/game1/clocks.js';

const c = JSON.parse(readFileSync(new URL('../data/game1/case.json', import.meta.url), 'utf8'));

test('shiftRange và clamp theo case.clocks', () => {
  assert.deepEqual(shiftRange(c), [-10, 10]);
  assert.equal(initialShift(c), 0);
  assert.equal(clampShift(c, 99), 10);
  assert.equal(clampShift(c, -99), -10);
});

test('mốc của vụ án: lệch -4', () => {
  assert.deepEqual(redToTower('23:34', -4), { time: '23:30', day: 0 });
  assert.deepEqual(redToTower('23:51', -4), { time: '23:47', day: 0 });
  assert.deepEqual(redToTower('23:47', -4), { time: '23:43', day: 0 });
  assert.deepEqual(towerToRed('23:47', -4), { time: '23:51', day: 0 });
});

test('qua nửa đêm đổi ngày', () => {
  assert.deepEqual(redToTower('00:02', -4), { time: '23:58', day: -1 });
  assert.deepEqual(towerToRed('23:58', -4), { time: '00:02', day: 1 });
});

test('hai chiều nghịch đảo; giờ sai bị từ chối', () => {
  const [lo, hi] = shiftRange(c);
  for (let s = lo; s <= hi; s++) for (const t of ['00:00', '00:05', '12:30', '23:55', '23:59']) assert.equal(towerToRed(redToTower(t, s).time, s).time, t);
  assert.throws(() => redToTower('25:00', 0), RangeError);
  assert.throws(() => redToTower('23:47', 1.5), RangeError);
});
