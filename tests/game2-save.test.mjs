import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game2Engine } from '../src/game2/engine.js';
import { GameUI } from '../src/game2/ui.js';
import { withWater as data } from '../data/game2/game2.js';

const { entrance, scene: cellar, version } = data.extension;
const opened = { 'done:H1': true, 'done:H2': true, 'done:H3': true, 'done:H4': true };
const old = {
  v: 1, scene: 'thang-xoan', flags: opened, inventory: ['qua-go'], seen: { 'ham-may': true, 'thang-xoan': true },
  counters: { 'wrong:S1': 3 }, hints: { S1: 2 },
};
const drafts = { S1: { lime: true, oil: false, step: 2 } };
const inside = { ...old, scene: entrance, subscene: cellar, extensionVersion: version };
const finished = {
  ...inside, scene: 'buong-den', flags: { ...Object.fromEntries(data.goals.filter(goal => !goal.optional)
    .map(goal => [goal.done.flag, true])), 'lock:D3': true, 'ending:khan-xo': true, won: true },
};

function resume(saved, notes = drafts) {
  const memory = new Map([['game2:state', saved], ['game2:drafts', notes]]);
  const load = key => structuredClone(memory.get(key));
  const storage = { load, save: (key, value) => memory.set(key, structuredClone(value)) };
  const reload = () => new Game2Engine(data, { storage });
  const game = reload();
  assert.deepEqual(reload().state, game.state);
  assert.deepEqual(load('game2:progress'), game.progress());
  return { game, load };
}

test('V1 trước Hầm nước: chỉ bỏ tham chiếu cũ, không mất nháp và các chốt còn đúng', () => {
  for (const scene of [old.scene, 'cầu-cũ', 'constructor', null]) {
    const { game, load } = resume({ ...old, scene,
      inventory: ['lạ', 'qua-go', '__proto__', 'qua-go', null], seen: { ...old.seen, cũ: true, constructor: true },
      flags: { ...opened, 'done:cũ': true, 'lock:cũ': true, 'trying:cũ': true, 'done:S1': 'x' },
      counters: { ...old.counters, 'wrong:cũ': 1, wrong: '3' }, hints: { ...old.hints, cũ: 2, H1: 4 },
    }, { ...drafts, cũ: {} });
    assert.deepEqual(game.state, { ...old, scene: scene === old.scene ? scene : data.start, extensionVersion: version });
    assert.deepEqual(load('game2:drafts'), drafts);
  }
});

test('Chỉ khôi phục Hầm nước từ cửa vào, đủ H4, đúng phiên bản, chưa thắng', () => {
  assert.equal(resume(inside).game.state.scene, cellar);
  for (const patch of [
    { scene: cellar }, { scene: cellar, flags: {} }, { flags: {} }, { scene: old.scene },
    { extensionVersion: version + 1 }, { extensionVersion: undefined }, { flags: { ...opened, won: true } }, finished,
  ]) {
    const { game, load } = resume({ ...inside, ...patch });
    assert.notEqual(game.state.scene, cellar);
    assert.equal(load('game2:state').subscene, undefined);
  }
});

test('Gỡ dây chuyền cờ thiếu điều kiện và kết giả, giữ chốt độc lập và cửa kết thật', () => {
  const { game } = resume({ ...inside, flags: { ...finished.flags, 'done:H2': false, 'done:W1': true } });
  assert.deepEqual(game.progress(), { done: 1, total: 14 });
  assert.equal(game.progress(true).done, 0);
  assert.equal(game.state.flags['lock:D3'], undefined);
  assert.ok(!GameUI.prototype.spotIds.call({ engine: game, data }).includes('len-ham-nuoc'));
  for (const patch of [
    { scene: entrance }, { flags: { ...finished.flags, 'done:D2': false } },
    { flags: { ...finished.flags, 'ending:got-khuyet': true } }, { flags: { ...finished.flags, won: false } },
  ]) {
    const resumed = resume({ ...finished, ...patch }).game;
    assert.ok(!resumed.state.flags.won);
    assert.ok(!resumed.state.flags['ending:khan-xo']);
    assert.ok(!resumed.state.flags['done:D3']);
    assert.ok(resumed.state.flags['done:H4']);
  }
  const before = resume({ ...finished, flags: { ...finished.flags, 'done:D3': false, 'ending:khan-xo': false, won: false } }).game;
  assert.ok(before.dispatch({ type: 'tap', hotspot: 'got-khuyet' }).some(effect => effect.kind === 'win'));
  assert.deepEqual(resume(finished).game.state.flags, finished.flags);
});

test('Mất điều kiện về phòng không kẹt sau cửa, vẫn giữ ổ đang chờ ghép', () => {
  const { game } = resume({ ...old, flags: { 'lock:H1': true, 'lock:H2': true }, inventory: ['moc-7', 'nam-cham'] });
  assert.equal(game.state.scene, entrance);
  assert.deepEqual(game.state.flags, { 'lock:H2': true });
  assert.equal(game.dispatch({ type: 'tap', hotspot: 'H1' }).at(-1).kind, 'openLock');
  game.dispatch({ type: 'combine', a: 'moc-7', b: 'nam-cham' });
  game.dispatch({ type: 'use', hotspot: 'H2', item: 'can-hut' });
  assert.ok(game.state.flags['done:H2']);
});

test('Đổi phiên bản hầm: bỏ riêng toàn bộ phần W, cả dấu đặt vật và nháp, giữ kết chính', () => {
  const changed = version + 1;
  const { game, load } = resume({ ...inside, extensionVersion: changed, seen: { ...old.seen, [cellar]: true },
    flags: { ...opened, 'done:W1': true, 'done:W2': true, 'trying:W3': true, 'placed:W3:ong-kin': true, 'lock:W3': true },
    inventory: ['ong-kin', ...old.inventory], hints: { ...old.hints, W3: 2 }, counters: { ...old.counters, 'wrong:W3': 1 },
  }, { ...drafts, W3: {}, W9: {} });
  assert.deepEqual(game.state, { ...old, scene: entrance, extensionVersion: version });
  assert.deepEqual(load('game2:drafts'), drafts);
  assert.equal(resume({ ...old, extensionVersion: changed }).game.state.scene, entrance);
  assert.ok(resume({ ...finished, extensionVersion: changed }).game.state.flags.won);
  assert.equal(resume({ ...inside, flags: { ...opened, 'done:W1': true } }).game.progress(true).done, 1);
});
