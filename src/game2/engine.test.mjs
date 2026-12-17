import test from 'node:test';
import assert from 'node:assert/strict';
import { Game2Engine, STATE_VERSION } from './engine.js';
import demo from './data/demo.js';

const fakeStorage = (m = {}) => ({
  m,
  load: (k, f) => (k in m ? structuredClone(m[k]) : f),
  save: (k, v) => { m[k] = structuredClone(v); },
});

const kinds = (fx) => fx.map((e) => e.kind);

function solve(e) {
  e.dispatch({ type: 'tap', hotspot: 'tu-do' });
  e.dispatch({ type: 'submitLock', lock: 'tu', value: '427' });
  e.dispatch({ type: 'tap', hotspot: 'ke' });
  e.dispatch({ type: 'combine', a: 'van-ri', b: 'wrench' });
  e.dispatch({ type: 'use', item: 'valve', hotspot: 'ong' });
  return e.dispatch({ type: 'tap', hotspot: 'cua-thang' });
}

test('demo giải được tới win', () => {
  const e = new Game2Engine(demo, { storage: fakeStorage() });
  const fx = solve(e);
  assert.deepEqual(kinds(fx), ['gotoScene', 'win']);
  assert.equal(e.state.scene, 'thang');
  assert.deepEqual(e.progress(), { done: 3, total: 3 });
});

test('win đúng một lần', () => {
  const e = new Game2Engine(demo, { storage: fakeStorage() });
  solve(e);
  const fx = e.dispatch({ type: 'goto', scene: 'thang' });
  assert.ok(!kinds(fx).includes('win'));
});

test('requires chặn đúng', () => {
  const e = new Game2Engine(demo, { storage: fakeStorage() });
  assert.deepEqual(e.dispatch({ type: 'tap', hotspot: 'cua-thang' }), [{ kind: 'locked' }]);
  assert.equal(e.state.scene, 'ham-may');
});

test('canUse và use sai bị chặn', () => {
  const e = new Game2Engine(demo, { storage: fakeStorage() });
  assert.equal(e.canUse('valve', 'ong'), false);
  e.dispatch({ type: 'tap', hotspot: 'tu-do' });
  e.dispatch({ type: 'submitLock', lock: 'tu', value: '427' });
  e.dispatch({ type: 'tap', hotspot: 'ke' });
  e.dispatch({ type: 'combine', a: 'van-ri', b: 'wrench' });
  assert.equal(e.canUse('valve', 'ong'), true);
  assert.equal(e.canUse('wrench', 'ong'), false);
});

test('combine: tiêu hao đúng', () => {
  const e = new Game2Engine(demo, { storage: fakeStorage() });
  e.dispatch({ type: 'submitLock', lock: 'tu', value: '427' });
  e.dispatch({ type: 'tap', hotspot: 'ke' });
  const fx = e.dispatch({ type: 'combine', a: 'wrench', b: 'van-ri' });
  assert.deepEqual(kinds(fx), ['takeItem', 'giveItem']);
  assert.deepEqual(e.state.inventory.sort(), ['valve', 'wrench']);
  assert.deepEqual(kinds(e.dispatch({ type: 'combine', a: 'valve', b: 'wrench' })), ['say']);
});

test('lưu và khôi phục', () => {
  const st = fakeStorage();
  const a = new Game2Engine(demo, { storage: st });
  a.dispatch({ type: 'tap', hotspot: 'ke' });
  assert.deepEqual(st.m['game2:progress'], { done: 0, total: 3 });
  const b = new Game2Engine(demo, { storage: st });
  assert.deepEqual(b.state, a.state);
  const bad = fakeStorage({ 'game2:state': { ...a.state, v: STATE_VERSION + 1 } });
  assert.deepEqual(new Game2Engine(demo, { storage: bad }).state.inventory, []);
  b.reset();
  assert.deepEqual(b.state.inventory, []);
});

test('đáp án sai tăng counter', () => {
  const e = new Game2Engine(demo, { storage: fakeStorage() });
  const fx = e.dispatch({ type: 'submitLock', lock: 'tu', value: '000' });
  e.dispatch({ type: 'submitLock', lock: 'tu', value: '111' });
  assert.deepEqual(fx, [{ kind: 'lockResult', lock: 'tu', ok: false }]);
  assert.equal(e.state.counters['wrong:tu'], 2);
  assert.ok(!e.state.flags['lock:tu']);
  const ok = e.dispatch({ type: 'submitLock', lock: 'tu', value: '427' });
  assert.deepEqual(kinds(ok), ['lockResult', 'giveItem', 'say']);
  assert.ok(e.state.flags['lock:tu']);
});

test('hint tiến 0..2', () => {
  const e = new Game2Engine(demo, { storage: fakeStorage() });
  const lv = () => e.dispatch({ type: 'hint' })[0].level;
  assert.deepEqual([lv(), lv(), lv(), lv()], [0, 1, 2, 2]);
  assert.equal(e.state.hints['mo-tu'], 3);
});
