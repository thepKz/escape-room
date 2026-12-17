import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/game3/puzzles.json' with { type: 'json' };
import { restore } from '../src/game3/session.js';
import { load } from '../src/shared/storage.js';

const fresh = () => restore(data, null);
const resume = game => restore(data, JSON.parse(JSON.stringify(game.state)));

test('Khôi phục chuỗi ngược nhiều tầng, bỏ trùng và giữ điều kiện khóa', () => {
  const reverse = data.puzzles.map(({ id }) => id).reverse();
  const saved = { ...fresh().state, solved: [...reverse, 'T8', 'x'], current: 'decision' };
  const restored = restore(data, saved);
  assert.ok(restored.ready());
  assert.equal(restored.state.current, 'decision');
  assert.equal(restored.state.solved.length, 9);
  assert.deepEqual(restore(data, { ...saved, solved: reverse.slice(0, -1) }).state.solved, []);
});

function solve(game, id) {
  assert.ok(game.visit(id));
  const { answer } = game.index.get(id);
  assert.ok(game.submit(id, {}));
  assert.equal(game.submit(id, structuredClone(answer)), '');
  assert.ok(game.submit(id, answer));
  assert.equal(game.state.drafts[id], undefined);
}

for (const [path, finish] of [['124375689', 'seal'], ['135246789', 'air']]) {
  test(`Bot ${path} → ${finish}, khôi phục từng trạm, xem cả hai kết`, () => {
    let game = fresh();
    for (const number of path) {
      const id = `T${number}`;
      assert.equal(game.visit('decision'), false);
      assert.equal(game.choose(finish), false);
      assert.ok(game.visit(id));
      game.hint(id);
      game = resume(game);
      assert.equal(game.state.current, id);
      assert.equal(game.state.hints[id], 1);
      for (let index = 0; index < 4; index++) game.hint(id);
      assert.equal(game.state.hints[id], 3);
      solve(game, id);
      game.state.pinned = id;
      game = resume(game);
      assert.equal(game.state.pinned, id);
      assert.deepEqual(game.results()[id], game.index.get(id).answer);
    }
    assert.ok(game.ready());
    assert.equal(Object.values(game.state.hints).reduce((total, count) => total + count), 27);
    assert.ok(game.visit('decision'));
    assert.equal(game.choose('none'), false);
    assert.ok(game.choose(finish));
    game = resume(game);
    assert.equal(game.state.current, 'ending');
    assert.equal(game.state.ending, finish);
    const alternative = finish === 'air' ? 'seal' : 'air';
    assert.equal(game.choose(alternative), false);
    assert.ok(game.visit('decision'));
    assert.ok(game.choose(alternative));
    game = resume(game);
    assert.equal(game.state.firstEnding, finish);
    assert.deepEqual(game.state.seenEndings, [finish, alternative]);
    assert.equal(game.state.ending, alternative);
  });
}

test('Duyệt hết các chạc, không ngõ cụt, callback muộn và trạm khóa bị từ chối', () => {
  let paths = 0;
  function visit(game) {
    if (game.ready()) {
      paths++;
      assert.equal(game.state.solved.length, 9);
      return;
    }
    const next = game.available();
    assert.ok(next.length > 0);
    for (const { id, answer, requires } of data.puzzles) {
      assert.equal(game.open(id), requires.every(game.done));
      if (!game.open(id)) assert.equal(game.visit(id), false);
      if (id !== game.state.current) assert.ok(game.submit(id, answer));
    }
    for (const { id } of next) {
      const branch = resume(game);
      solve(branch, id);
      visit(resume(branch));
    }
  }
  visit(fresh());
  assert.ok(paths > 2);
});

test('Bỏ bản lưu mẫu, id lạ, nhánh giả, trạm thiếu điều kiện và kết sớm', () => {
  assert.deepEqual(restore(data, { solved: ['T1', 'tan-so'] }).state, fresh().state);
  const saved = { ...fresh().state, current: 'ending', solved: ['T8', 'T1', 'T1', 'T7', 'T2', 'xx'], hints: { T2: 80, T4: -1 }, ending: 'air', seenEndings: ['air'] };
  const { state } = restore(data, saved);
  assert.deepEqual(state.solved, ['T1', 'T2']);
  assert.deepEqual(state.hints, { T2: 3 });
  assert.equal(state.ending, null);
  assert.equal(state.current, 'T3');
});

test('Lưu và phục hồi nháp T5, tiến độ hub, thiếu dung lượng và reset cục bộ', () => {
  const store = new Map();
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => store.get(key), setItem: (key, value) => store.set(key, value),
  } });
  try {
    const game = fresh();
    solve(game, 'T1');
    solve(game, 'T3');
    game.visit('T5');
    game.state.drafts.T5 = { order: ['D-', 'C+', 'B+', 'A+', 'E-'], selected: 0, slow: true };
    assert.equal(game.persist(), true);
    assert.deepEqual(load('game3:progress'), { done: 2, total: 9 });
    assert.deepEqual(restore(data).state, game.state);
    fresh().persist();
    assert.deepEqual(restore(data).state, fresh().state);
    assert.deepEqual(load('game3:progress'), { done: 0, total: 9 });
    globalThis.localStorage.setItem = () => { throw new Error('Hết dung lượng'); };
    assert.equal(game.persist(), false);
    solve(game, 'T5');
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  }
});
