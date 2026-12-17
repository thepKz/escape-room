import assert from 'node:assert/strict';
import { test } from 'node:test';
import data from '../data/game3/puzzles.json' with { type: 'json' };
import { restore } from '../src/game3/session.js';
import { coastMachine } from '../src/game3/coast.js';

const solved = data.puzzles.map(({ id }) => id);
const old = { version: 'cat-lam:1:1', solved, current: 'ending', seenEndings: ['seal'], ending: 'seal' };
const reload = game => restore(data, structuredClone(game.state));
const route = {
  T10: { path: [2,3,4,5,4,3] }, T11: { levels: [1,2,0,1,2,1] }, T12: { count: 173 },
  T13: { start: 11, head: 1, stride: 3 }, T14: { offset: 1, reverse: 1, col: 5, row: 6 }, T15: { start: 8, delay: 5, letters: 'DEN' },
};

test('Băng bờ không mở trước quyết định, kể cả khi có nháp và trạm giả', () => {
  const primary = restore(data, { ...old, current: 'T10', seenEndings: [], solved: [...solved, 'T10'] });
  assert.equal(primary.state.current, 'decision');
  assert.equal(primary.visit('T10'), false);
  const game = restore(data, { ...primary.state, solved: [...solved,'T10','T11'], drafts: { T10: route.T10 } });
  assert.deepEqual(game.state.solved, solved);
  assert.deepEqual(game.state.drafts, {});
  assert.ok(game.choose('air'));
  assert.ok(game.visit('T10'));
  assert.equal(game.visit('T11'), false);
  const partial = restore(data, { ...old, solved: ['T1'], current: 'T2', drafts: { T2: { polarity: 'im' } }, hints: { T2: 2 } });
  assert.equal(partial.state.drafts.T2.polarity, 'im');
  assert.equal(partial.state.hints.T2, 2);
  assert.equal(partial.state.ending, null);
});

test('Bot từ v1, thử sai rồi sửa từng trạm, đổi bản phát giữa chừng', () => {
  let game = restore(data, old);
  assert.equal(game.state.version, old.version);
  assert.deepEqual(game.state.coast, { version: game.coast.version, solved: [],
    revisions: Object.fromEntries(game.coast.puzzles.map(({ id, revision }) => [id, revision])) });
  for (const [id, solution] of Object.entries(route)) {
    assert.equal(game.nextCoast().id, id);
    assert.ok(game.visit(id));
    const device = coastMachine({ ...game.index.get(id), results: game.results() });
    assert.ok(game.submit(id, device.initial));
    assert.ok(game.submit(id, { ...solution, unknown: 1 }));
    for (let count = 0; count < 4; count++) game.hint(id);
    game.state.drafts[id] = solution;
    game = reload(game);
    assert.equal(game.state.hints[id], 3);
    assert.deepEqual(game.state.drafts[id], solution);
    assert.equal(game.submit(id, solution), '');
    assert.ok(game.submit(id, solution));
    if (id === 'T12') {
      assert.ok(game.visit('decision'));
      assert.ok(game.choose('air'));
    }
    game = reload(game);
    assert.equal(game.state.firstEnding, 'seal');
    assert.deepEqual(game.progress(), { done: 9, total: 9 });
  }
  assert.equal(game.nextCoast(), undefined);
  assert.deepEqual(game.progress(game.coast), { done: 6, total: 6 });
  assert.deepEqual(game.state.seenEndings, ['seal','air']);
  assert.ok(game.visit('ending'));
  const damaged = restore(data, { ...game.state, coast: { version: 1, solved: ['T10','T13'] }, current: 'T13', drafts: { T11: { levels: [false] } } });
  assert.equal(damaged.nextCoast().id, 'T11');
  assert.deepEqual(damaged.state.drafts, {});
});
