import test from 'node:test';
import assert from 'node:assert/strict';
import { crossref } from '../src/shared/crossref.js';
import { playFive, permutations } from './meta-fixtures.mjs';
import { restoreSession } from '../src/meta/archive.js';
import { cells, checkChart, checkRoster, checkTape, copyMinute, decipher, deductions, fragments, items,
  minutes, offset, people, stageStatus, submit } from '../src/meta/puzzles.js';
import chart from '../data/game5/charts.json' with { type: 'json' };
import radio from '../data/game3/puzzles.json' with { type: 'json' };

function solveTape() {
  const solutions = [];
  for (let fast = 0; fast < 60; fast++) for (let minute = 0; minute < 60; minute++) {
    for (let shift = 0; shift < 26; shift++) if (checkTape({ fast, minute, shift })) solutions.push({ fast, minute, shift });
  }
  return solutions;
}

function solveChart() {
  return cells.filter(({ id }) => checkChart({ cell: id })).map(({ id }) => ({ cell: id }));
}

function solveRoster() {
  const solutions = [];
  const without = deductions.map(() => 0);
  const schedules = permutations(minutes).map(values => Object.fromEntries(items.map((item, index) => [item, values[index]])));
  for (const objects of permutations(items)) {
    const owners = Object.fromEntries(objects.map((item, index) => [item, people[index]]));
    for (const times of schedules) {
      const failed = deductions.map(rule => !rule.test({ times, owners }));
      const misses = failed.filter(Boolean).length;
      if (misses === 1) without[failed.indexOf(true)]++;
      if (misses) continue;
      const stamps = objects.map(item => times[item]);
      for (const duplicate of people) {
        const answer = { objects, stamps, duplicate };
        if (checkRoster(answer)) solutions.push(answer);
      }
    }
  }
  return { solutions, without: without.map(extra => solutions.length + extra) };
}

const tape = solveTape();
const map = solveChart();
const roster = solveRoster();

test('A: 93.600 bộ giờ và độ dịch, đúng một nghiệm, khớp đồng hồ và mốc trong dữ liệu gốc', () => {
  assert.equal(tape.length, 1);
  assert.equal(Array.from({ length: 26 }, (_, index) => decipher(index)).filter(text => text === 'MO NGAN BANG').length, 1);
  const { pickup, shutter } = chart.bible_anchors;
  assert.equal(tape[0].fast, radio.puzzles.find(puzzle => puzzle.id === 'T6').answer.offset);
  assert.equal(tape[0].minute, Number(pickup.slice(-2)));
  assert.equal(tape[0].shift, Number(pickup.slice(-2)) - Number(shutter.slice(-2)));
});

test('B: một ô trong 64; bỏ bất kỳ mảnh nào còn ít nhất bốn ô', () => {
  assert.equal(map.length, 1);
  for (const skip of fragments) assert(cells.filter(cell => fragments.every(piece => piece === skip || piece.test(cell))).length >= 4);
  assert(!checkChart({ cell: 'A0' }));
});

test('C: duyệt 720 × 720 lưới, một nghiệm, thiếu bất kỳ trò nào đều đa nghiệm', context => {
  assert.equal(roster.solutions.length, 1);
  context.diagnostic(`Số lưới khi bỏ lần lượt từng nguồn: ${roster.without.join(', ')}`);
  assert(roster.without.every(count => count > 1));
  const [answer] = roster.solutions;
  assert.equal(answer.stamps[people.indexOf(answer.duplicate)], copyMinute - offset);
  assert(!checkRoster({ ...answer, stamps: Array(6).fill(4) }));
  assert(!checkRoster({ ...answer, duplicate: 'người khác' }));
});

const steps = [['A', tape[0]], ['B', map[0]], ['C', roster.solutions[0]]];
test('Bot: cả 120 thứ tự, hai cặp kết khác nhau, phục hồi sau từng ngăn, không ngõ cụt', () => {
  for (const all of [true, false]) {
    const saves = playFive(all);
    for (const order of permutations([0, 1, 2, 3, 4])) {
      const played = [];
      let session = restoreSession(null);
      for (const index of order) {
        played[index] = saves[index];
        const board = crossref(played);
        for (const [id, answer] of steps) {
          const stage = stageStatus(board, session).find(entry => entry.id === id);
          const before = session;
          assert.equal(submit(board, session, id, {}), session);
          session = submit(board, session, id, answer);
          if (!stage.open || stage.solved) assert.equal(session, before);
          else assert.equal(session.solved, before.solved + 1);
          session = restoreSession(JSON.parse(JSON.stringify(session)));
        }
        if (played.filter(Boolean).length < 5) assert(session.solved < 3);
      }
      assert.equal(session.solved, 3, order.join(','));
    }
  }
});

test('Đường dự phòng từng ngăn, chặn đoán tắt và thu hồi khi mất nguồn', () => {
  const saves = playFive();
  const board = crossref(saves);
  const session = restoreSession(null);
  assert.equal(submit(board, session, 'B', map[0]), session);
  assert.equal(submit(board, session, 'C', roster.solutions[0]), session);
  const fallback = { ...board, links: board.links.filter(link => !['chuong-thu', 'tiep-diem', 'hai-cham', 'cuon-phu', 'nhip'].includes(link.id)) };
  const solved = steps.reduce((state, [id, answer]) => submit(fallback, state, id, answer), session);
  assert.equal(solved.solved, 3);
  assert(!stageStatus(crossref(saves.slice(0, 4)), solved)[2].open);
  for (const [index, stage] of stageStatus(board, solved).entries()) {
    const short = { ...board, links: board.links.slice(0, stage.threshold - 1) };
    assert(!stageStatus(short, solved)[index].open);
    for (const source of stage.sources) {
      const missing = { ...board, links: board.links.filter(link => !source.links.includes(link.id)) };
      assert(!stageStatus(missing, solved)[index].open);
    }
  }
});
