import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { domains } from '../../../src/game3/puzzles/coast.js';
import { judge } from '../../../src/game3/puzzles/rules.js';

function range(min, max) {
  assert(Number.isInteger(min) && Number.isInteger(max) && min <= max, 'Miền nấc không hợp lệ');
  return Array.from({ length: max - min + 1 }, (_, index) => min + index);
}

function distinct(items, label) {
  assert.equal(new Set(items).size, items.length, `Trùng ${label}`);
}

function modulo(value, size) {
  return ((value % size) + size) % size;
}

function tune({ reference, peaks, teeth, width, channels, dialRange }) {
  const solutions = [];
  const error = reference.dial - reference.actual;
  distinct(peaks.map(([position]) => position), 'đỉnh');
  for (const [left, leftTeeth] of peaks) {
    for (const [right, rightTeeth] of peaks) {
      if (leftTeeth !== teeth[0] || rightTeeth !== teeth[1] || right - left !== width) continue;
      const dial = (left + right) / 2;
      const actual = dial - error;
      if (left >= dialRange[0] && right <= dialRange[1] && Number.isInteger(dial) && channels.includes(actual)) {
        solutions.push({ edges: [left, right], dial, actual });
      }
    }
  }
  return solutions;
}

function morse({ first, unit, runs, alphabet, marks, gaps }) {
  assert(first === 'im' && runs.length % 2 === 1, 'Băng phải cắt sát hai đầu im');
  distinct(Object.values(alphabet), 'mã Morse');
  const letters = new Map(Object.entries(alphabet).map(([letter, code]) => [code, letter]));
  const stream = runs.map((duration, index) => {
    const symbol = (index % 2 === 0 ? marks : gaps)[duration / unit];
    assert.notEqual(symbol, undefined, `Độ dài xung hoặc khe sai ở đoạn ${index + 1}`);
    return symbol;
  }).join('');
  const groups = stream.split('/').map(group => group.split('|').map(code => {
    assert(letters.has(code), `Thiếu mã ${code}`);
    return letters.get(code);
  }).join(''));
  return [{ polarity: first, groups }];
}

function* permutations(values) {
  if (values.length === 0) yield [];
  for (const value of values) {
    for (const tail of permutations(values.filter(other => other !== value))) yield [value, ...tail];
  }
}

function patch({ inputs, outputs, below, adjacent, above, crossings }) {
  distinct(inputs, 'đầu vào');
  assert.deepEqual(outputs, range(1, inputs.length));
  const solutions = [];
  for (const ports of permutations(outputs)) {
    const wiring = Object.fromEntries(inputs.map((label, index) => [label, ports[index]]));
    if (wiring[below.to] - wiring[below.from] !== below.distance) continue;
    if (Math.abs(wiring[adjacent[0]] - wiring[adjacent[1]]) !== 1) continue;
    if (!(wiring[above[0]] < wiring[above[1]])) continue;
    const pairs = ports.flatMap((port, index) => ports.slice(index + 1).filter(other => other < port));
    if (pairs.length === crossings) solutions.push(wiring);
  }
  return solutions;
}

function wheel({ alphabet, slips }, { T2 }) {
  distinct([...alphabet], 'chữ trên bánh');
  assert.match(T2.groups.join(' '), /^P\d \d\d$/, 'Thẻ sao lệnh không đúng khuôn');
  const slip = T2.groups[0].slice(1).padStart(2, '0');
  const steps = [...T2.groups[1]].map(Number);
  assert(slips[slip], `Thiếu liên ${slip}`);
  let index = 0;
  const plain = [...slips[slip]].map(letter => {
    if (letter === ' ' || letter === '/') return letter;
    const position = alphabet.indexOf(letter);
    assert(position >= 0, `Ngoài bảng chữ: ${letter}`);
    return alphabet[modulo(position - steps[index++ % steps.length], alphabet.length)];
  }).join('');
  return [{ slip, steps, plain }];
}

function tape({ pieces, startPort, endPort, forward }, { T3 }) {
  distinct(pieces.map(piece => piece.id), 'mã mẩu băng');
  const solutions = [];
  function splice(edge, remaining, order, words) {
    if (!remaining.length && edge === T3[endPort]) solutions.push({ order, text: words.join(' ') });
    for (const piece of remaining) {
      for (const direction of piece.id === forward ? ['+'] : ['+', '-']) {
        const orient = values => direction === '+' ? values : [...values].reverse();
        const [start, end] = orient(piece.edges);
        if (start !== edge) continue;
        splice(end, remaining.filter(other => other !== piece),
          [...order, piece.id + direction], [...words, ...orient(piece.words)]);
      }
    }
  }
  splice(T3[startPort], pieces, [], []);
  return solutions;
}

function minutes(time) {
  assert.match(time, /^(?:[01]\d|2[0-3]):[0-5]\d$/);
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}

function clock(total) {
  const minute = modulo(total, 1440);
  return [Math.floor(minute / 60), minute % 60].map(part => String(part).padStart(2, '0')).join(':');
}

function clocks({ offsetRange, tower, red, current }) {
  assert(current.length === 3 && current.every(value => value === current[0] && value > 0), 'Vệt điện bị đứt');
  const solutions = [];
  for (const offset of range(...offsetRange)) {
    const real = event => clock(minutes(red[event]) - offset);
    if (real('bell') !== tower.bell || real('curtain') !== tower.curtain) continue;
    const silence = real('silence');
    const call = real('call');
    const curtain = real('curtain');
    const gap = modulo(minutes(curtain) - minutes(silence), 1440);
    solutions.push({ offset, silence, call, curtain, gap });
  }
  return solutions;
}

function discs(input, { T3, T4 }) {
  const { size, sectorSize, litPort, dark, counts } = input;
  assert.equal(size, counts.length * sectorSize);
  const required = [T3[litPort], Number(T4.slip)];
  const slots = range(0, size - 1);
  const open = (holes, shift, slot) => holes.includes(modulo(slot - shift, size));
  const solutions = [];
  for (const brass of slots) {
    for (const mica of slots) {
      const lit = slots.filter(slot => open(input.brass, brass, slot) && open(input.mica, mica, slot));
      if (!required.every(slot => lit.includes(slot)) || dark.some(slot => lit.includes(slot))) continue;
      const pulse = counts.map((_, index) => lit.filter(slot => Math.floor(slot / sectorSize) === index).length);
      if ([...pulse].sort().join(',') === [...counts].sort().join(',')) {
        solutions.push({ brass, mica, lit, pulse });
      }
    }
  }
  return solutions;
}

function seconds(time) {
  assert.match(time, /^\d\d:\d\d:[0-5]\d$/);
  return minutes(time.slice(0, 5)) * 60 + Number(time.slice(6));
}

function frames({ startTower, firstHole, lastHole, frames }, { T6, T7 }) {
  distinct(frames.map(frame => frame.id), 'mã khung');
  let time = seconds(startTower) + 60 * T6.offset;
  let routes = [{ exit: firstHole, frames: [], noise: [] }];
  for (const interval of [0, ...T7.pulse]) {
    time = modulo(time + interval, 86400);
    const candidates = frames.filter(frame => seconds(frame.red) === time);
    routes = routes.flatMap(route => candidates.filter(frame => frame.holes[0] === route.exit)
      .map(frame => ({
        exit: frame.holes[1],
        frames: [...route.frames, frame.id],
        noise: [...route.noise, frame.sample],
      })));
  }
  return routes.filter(route => route.exit === lastHole).map(({ frames, noise }) => ({ frames, noise }));
}

function mix(input, { T8 }) {
  const steps = range(...input.range);
  const { tracks, target } = input;
  assert.equal(T8.noise.length, target.length);
  const solutions = [];
  for (const levelA of steps) {
    for (const levelB of steps) {
      for (const levelC of steps) {
        const matches = target.every((value, index) => T8.noise[index] + levelA * tracks.A[index]
          + levelB * tracks.B[index] + levelC * tracks.C[index] === value);
        if (matches) solutions.push({ A: levelA, B: levelB, C: levelC });
      }
    }
  }
  return solutions;
}

const graph = {
  T1: [tune, []],
  T2: [morse, ['T1']],
  T3: [patch, ['T1']],
  T4: [wheel, ['T2']],
  T5: [tape, ['T3']],
  T6: [clocks, ['T4', 'T5']],
  T7: [discs, ['T3', 'T4']],
  T8: [frames, ['T6', 'T7']],
  T9: [mix, ['T8']],
};

function validate({ puzzles, decision }) {
  assert.deepEqual(puzzles.map(puzzle => puzzle.id).sort(), Object.keys(graph), 'Thiếu hoặc trùng nút');
  const solved = {};
  let duration = 0;
  for (const [id, [solve, dependencies]] of Object.entries(graph)) {
    const puzzle = puzzles.find(item => item.id === id);
    try {
      assert.equal(puzzle.type, solve.name);
      assert.deepEqual([...puzzle.requires].sort(), dependencies, 'Sai cạnh phụ thuộc');
      assert.equal(puzzle.hints.length, 3);
      distinct(puzzle.hints, 'gợi ý');
      for (const text of [puzzle.title, puzzle.prompt, puzzle.rules, puzzle.reveal, ...puzzle.hints]) {
        assert(typeof text === 'string' && text.trim(), 'Thiếu nội dung');
      }
      assert(Number.isInteger(puzzle.minutes) && puzzle.minutes > 0);
      duration += puzzle.minutes;
      const clues = Object.fromEntries(dependencies.map(key => [key, solved[key]]));
      const candidates = solve(puzzle.input, clues);
      assert.equal(candidates.length, 1, `Tìm được ${candidates.length} nghiệm: ${JSON.stringify(candidates)}`);
      assert.deepEqual(puzzle.answer, candidates[0]);
      solved[id] = candidates[0];
      console.log(`${id} OK · 1 nghiệm · ${JSON.stringify(solved[id])}`);
    } catch (error) {
      throw new Error(`${id}: ${error.message}`);
    }
  }
  assert.equal(decision.after, 'T9');
  assert(decision.prompt && decision.publicReport);
  assert.deepEqual(decision.endings.map(ending => ending.id).sort(), ['air', 'seal']);
  distinct(decision.endings.map(ending => ending.privateRecipient), 'người nhận đoạn riêng');
  assert(decision.endings.every(ending => ending.label && ending.text && ending.privateRecipient));
  console.log(`ĐẠT · ${puzzles.length} câu · ${duration} phút dự kiến · 3 gợi ý/câu · ${decision.endings.length} nhánh kết`);
}

function* combinations(columns, index = 0, prefix = []) {
  if (index === columns.length) yield prefix;
  else for (const value of columns[index]) yield* combinations(columns, index + 1, [...prefix, value]);
}

function validateCoast({ puzzles, version, title, intro }) {
  assert(Number.isSafeInteger(version) && version > 0 && title && intro);
  assert.deepEqual(puzzles.map(station => station.type), ['spectrum','filters','counters','shuttle','bearings','echo']);
  const solved = {};
  for (const [index, puzzle] of puzzles.entries()) {
    const { id, type, input, difficulty, hints, requires } = puzzle;
    assert.equal(id, `T${index + 10}`);
    assert(Number.isSafeInteger(puzzle.revision) && puzzle.revision > 0, id);
    assert.deepEqual(requires, index ? [puzzles[index - 1].id] : []);
    assert([3,4,5].includes(difficulty));
    assert.equal(hints.length, 3);
    distinct(hints, id);
    for (const text of [puzzle.title, puzzle.prompt, puzzle.rules, puzzle.reveal, ...hints]) assert(text.trim(), id);
    if (type === 'filters') {
      assert.equal(input.raw.length, solved.T10.path.length);
      assert(input.masks.every(mask => mask.length === input.raw.length && /^[01]+$/.test(mask)));
    }
    if (type === 'echo') {
      assert(/^[012]+$/.test(input.film));
      assert.deepEqual(input.codes.map(table => [...new Set(Object.values(table).map(code => code.length))]), [[3],[1],[2]]);
    }
    const fields = Object.entries(domains(type, input));
    const columns = fields.map(([name, values]) => {
      if (!Array.isArray(values[0])) return values;
      return Array.from(combinations(values), row => name === 'letters' ? row.join('') : row);
    });
    let total = 0;
    for (const values of combinations(columns)) {
      const attempt = Object.fromEntries(fields.map(([name], slot) => [name, values[slot]]));
      total++;
      if (judge(puzzle, attempt, solved)) continue;
      assert(!solved[id], `${id} có nhiều nghiệm`);
      solved[id] = attempt;
    }
    assert(solved[id], `${id} vô nghiệm`);
    assert.deepEqual(solved[id], puzzle.answer, `${id} lệch đáp án`);
    console.log(`${id} D${difficulty} · 1 nghiệm / ${total} · ${JSON.stringify(solved[id])}`);
  }
}

try {
  const source = process.argv[2] === '-' ? 0 : new URL('../puzzles.json', import.meta.url);
  validate(JSON.parse(readFileSync(source, 'utf8')));
  validateCoast(JSON.parse(readFileSync(new URL('../puzzles2.json', import.meta.url), 'utf8')));
} catch (error) {
  console.error(`KHÔNG ĐẠT · ${error.message}`);
  process.exitCode = 1;
}
