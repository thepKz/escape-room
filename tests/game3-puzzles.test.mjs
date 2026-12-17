import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/game3/puzzles.json' with { type: 'json' };
import { crossedPairs, decipher, frameTimes, judge, overlap, pieceAt, strip, totals } from '../src/game3/puzzles/rules.js';

const puzzles = Object.fromEntries(data.puzzles.map(puzzle => [puzzle.id, puzzle]));
const results = Object.fromEntries(data.puzzles.map(({ id, answer }) => [id, answer]));
function check(id, changes = {}) {
  return judge(puzzles[id], { ...results[id], ...changes }, results);
}

for (const puzzle of data.puzzles) {
  test(`${puzzle.id} · ${puzzle.title} · đủ cấu hình mới chốt`, () => {
    const before = structuredClone(data);
    assert.equal(check(puzzle.id), '');
    assert.ok(judge(puzzle, {}, results));
    assert.ok(judge(puzzle, null, results));
    if (puzzle.requires.length) assert.ok(judge(puzzle, puzzle.answer, {}));
    assert.deepEqual(data, before);
  });
}

test('T1: không chốt chỉ nhờ kim giữa hoặc cặp răng ngoài danh bạ', () => {
  assert.ok(check('T1', { edges: [628, 616] }));
  assert.ok(check('T1', { edges: [634, 646], dial: 640, actual: 636 }));
  assert.ok(check('T1', { dial: 623 }));
  assert.ok(check('T1', { actual: 622 }));
});

test('T2: khớp cả cực, ngắt chữ, ngắt cụm và bảng cục bộ', () => {
  const runs = strip(puzzles.T2.input, 'im');
  assert.equal(runs.map(run => run.mark).join(''), '.--.|-..../...--|..---');
  const cuts = Array(37).fill('');
  assert.ok(check('T2', { cuts }));
  cuts[7] = cuts[27] = '|';
  cuts[17] = '/';
  assert.equal(check('T2', { cuts, groups: [' p6', '3 2'] }), '');
  assert.ok(check('T2', { polarity: 'rè' }));
  assert.ok(check('T2', { groups: ['P6', '23'] }));
});

test('T3: giao tính theo nghịch thế, không chiếm ổ hai lần', () => {
  assert.deepEqual(crossedPairs(puzzles.T3.input, results.T3), ['BC', 'BE', 'CE', 'DE']);
  assert.match(check('T3', { B: 5, D: 4 }), /cặp/);
  assert.ok(check('T3', { E: 5 }));
  assert.ok(check('T3', { F: 1 }));
});

test('T4: không đặt lại khi qua khe hoặc bỏ số 0 của liên', () => {
  const { slip, steps, plain } = results.T4;
  assert.equal(decipher(puzzles.T4.input, slip, steps), plain);
  assert.equal(check('T4', { plain: 'phao troi / giu tin' }), '');
  assert.ok(check('T4', { steps: [2, 3] }));
  assert.ok(check('T4', { slip: 6 }));
  assert.ok(check('T4', { plain: 'PHAO TROI GIU TIN' }));
});

test('T5: đảo mép và tiếng, giữ B xuôi, bảo toàn băng gốc', () => {
  const { input } = puzzles.T5;
  assert.deepEqual(pieceAt(input, 'D-'), { id: 'D', edges: [3, 1], words: ['Sáo', 'Nâu.'] });
  assert.deepEqual(pieceAt(input, 'D+').edges, [1, 3]);
  assert.deepEqual(pieceAt(input, 'E-').words, ['[...]', 'Giàn', 'phát', 'gãy.']);
  assert.ok(check('T5', { text: results.T5.text.replace(' [...]', '') }));
  assert.ok(check('T5', { order: ['D-', 'C-', 'A+', 'B-', 'E-'] }));
  assert.ok(check('T5', { order: ['D+', 'B+', 'A-', 'C+', 'E-'] }));
  assert.ok(check('T5', { text: 'Giàn phát gãy.' }));
});

test('T6: hai mốc, ba dấu giờ, cả khoảng vượt nửa đêm', () => {
  assert.ok(check('T6', { offset: -4 }));
  assert.ok(check('T6', { gap: 0 }));
  assert.ok(check('T6', { call: '23:49' }));
  const synthetic = structuredClone(puzzles.T6);
  synthetic.input.red.curtain = '00:06';
  assert.ok(judge(synthetic, results.T6, results));
  synthetic.input.tower.curtain = '00:02';
  assert.equal(judge(synthetic, { ...results.T6, curtain: '00:02', gap: 19 }, results), '');
});

test('T7: chỉ một trong 144 góc hợp lệ, không xếp lại nhịp', () => {
  const accepted = [];
  for (let brass = 0; brass < 12; brass++) for (let mica = 0; mica < 12; mica++) {
    const entry = { brass, mica };
    if (!judge(puzzles.T7, entry, results)) accepted.push(entry);
  }
  assert.deepEqual(accepted, [{ brass: 5, mica: 8 }]);
  assert.deepEqual(overlap(puzzles.T7.input, 5, 8).pulse, [3, 1, 2]);
  assert.ok(check('T7', { pulse: [1, 2, 3] }));
});

test('T8: qua phút, đúng giây sai lỗ, mẫu có dấu và số 0', () => {
  assert.deepEqual(frameTimes(puzzles.T8.input, 4, [3, 1, 2]), ['00:16:56', '00:16:59', '00:17:00', '00:17:02']);
  assert.match(check('T8', { frames: ['L', 'H', 'K', 'P'] }), /lỗ cuối/);
  assert.ok(check('T8', { frames: ['A', 'M', 'S', 'V'] }));
  assert.ok(check('T8', { noise: [3, 1, 5] }));
});

test('T9: kiểm cả bốn mẫu, cấm mức lẻ và cần thừa', () => {
  assert.deepEqual(totals(puzzles.T9.input.tracks, results.T9, results.T8.noise), [0, 0, 0, 0]);
  assert.ok(check('T9', { A: -0.5 }));
  assert.ok(check('T9', { D: 0 }));
  assert.match(judge(puzzles.T9, results.T9, { T8: { noise: [3, -1, 0, 4] } }), /4 \(-1\)/);
});
