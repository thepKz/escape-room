import assert from 'node:assert/strict';
import { test } from 'node:test';
import data from '../data/game3/puzzles.json' with { type: 'json' };
import coast from '../data/game3/puzzles2.json' with { type: 'json' };
import { restore } from '../src/game3/session.js';
import { coastMachine } from '../src/game3/coast.js';

const old = {
  version: 'cat-lam:1:1', seenIntro: true, solved: ['T1', 'T3'], current: 'T5', pinned: 'T3', hints: { T5: 2 },
  drafts: { T5: { order: ['D-', 'C+', 'B+', 'A+', 'E-'], selected: 0, slow: true } },
};
const tape = {
  ...old, solved: data.puzzles.map(puzzle => puzzle.id), ending: 'seal', seenEndings: ['air', 'seal'],
  coast: { version: 0, solved: ['T11', 'T10', 'T11', 'T99', 'T15'] }, pinned: 'T11', current: 'T12',
  hints: { T11: 2, T12: 5, T15: 1 }, drafts: { T12: { count: 173 }, T11: {}, T15: {} },
};

test('Đổi phiên bản nội dung không đổi lược đồ lưu: giữ bản cũ, loại lược đồ lạ', () => {
  const updated = { ...data, version: data.version + 1 };
  const { state } = restore(updated, old);
  assert.equal(state.contentVersion, updated.version);
  assert.equal(state.saveSchema, 1);
  for (const key of ['solved', 'current', 'pinned', 'seenIntro', 'hints', 'drafts']) assert.deepEqual(state[key], old[key]);
  assert.deepEqual(restore(updated, { ...state, version: undefined }).state, state);
  for (const bad of [null, [], { ...old, version: 'cat-lam:10:1' }, { ...old, version: 1 }, { ...state, saveSchema: 2 }]) {
    assert.deepEqual(restore(updated, bad).state, restore(updated, null).state);
  }
});

test('Băng bờ cũ: giữ trạm, hai kết và nháp đúng miền khi cả hai phiên bản đổi', () => {
  const updated = { ...data, version: data.version + 1 };
  const { state } = restore(updated, tape);
  assert.deepEqual(state.solved, tape.solved);
  assert.deepEqual(state.seenEndings, tape.seenEndings);
  assert.equal(state.firstEnding, 'air');
  assert.equal(state.ending, 'seal');
  assert.deepEqual(state.coast.solved, ['T10', 'T11']);
  assert.equal(state.coast.version, coast.version);
  assert.equal(state.current, 'T12');
  assert.equal(state.pinned, 'T11');
  assert.deepEqual(state.hints, { T11: 2, T12: 3 });
  assert.deepEqual(state.drafts, { T12: { count: 173 } });
  assert.deepEqual(restore(updated, state).state, state);
  for (const count of [null, '173', -1, 9999]) {
    assert.deepEqual(restore(updated, { ...tape, drafts: { T12: { count } } }).state.drafts, {});
  }
});

test('Chỉ bỏ trạm đổi nghĩa và trạm phụ thuộc, vẫn ở lại nếu còn mở', () => {
  const { state } = restore(data, { ...tape, current: 'T11', coast: { ...tape.coast, version: coast.version,
    revisions: { T10: 1, T11: 99, T12: 1 } } });
  assert.deepEqual(state.coast.solved, ['T10']);
  assert.equal(state.current, 'T11');
  assert.equal(state.pinned, null);
  assert.deepEqual(state.hints, {});
  assert.deepEqual(state.drafts, {});
  assert.deepEqual(restore(data, state).state, state);
  for (const broken of [null, [], { solved: 'T10' }, { solved: [null, {}, 'T12'] }]) {
    const saved = restore(data, { ...tape, coast: broken }).state;
    assert.deepEqual(saved.solved, tape.solved);
    assert.deepEqual(saved.coast.solved, []);
  }
});

test('T11 đọc từng dãy số, T15 đọc phim và ảnh chồng ở từng ô', () => {
  const results = Object.fromEntries(coast.puzzles.map(puzzle => [puzzle.id, puzzle.answer]));
  const render = id => coastMachine({ ...coast.puzzles.find(puzzle => puzzle.id === id), results }).render(results[id]);
  const rows = render('T11');
  assert.match(rows, /role="group" aria-label="Tín hiệu[^"<>]*2, 0, 1, 2, 1, 0/);
  assert.match(rows, /role="group" aria-label="Mẫu sạch[^"<>]*2, 0, 1, 2, 1, 0/);
  const film = render('T15');
  assert.equal((film.match(/role="group" aria-label="Ô \d+, phim \d, ảnh chồng \d/g) ?? []).length, 26);
  assert.match(film, /Ô 8, phim 1, ảnh chồng 1, ô đầu/);
});
