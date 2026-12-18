import test from 'node:test';
import assert from 'node:assert/strict';
import { gauges, tasks } from '../data/game2/tasks.js';
import { withWater } from '../data/game2/game2.js';
import { mechanisms } from '../src/game2/mech/index.js';
import { listening, readings as radioReadings, tunerNote } from '../data/game3/listening.js';
import radio from '../data/game3/puzzles.json' with { type:'json' };
import coast from '../data/game3/puzzles2.json' with { type:'json' };
import { Game5Engine } from '../src/game5/logic.js';
import { questions, readings, offshoreTasks, corrections } from '../data/game5/questions.js';
import charts from '../data/game5/charts.json' with { type:'json' };
import offshore from '../data/game5/offshore.json' with { type:'json' };

function sameLabels(labels, expected) {
  assert.equal(new Set(labels).size, labels.length, 'Nhãn trùng');
  assert.deepEqual(labels, expected, 'Khác tên hoặc thứ tự nhãn');
}

test('Tủ ba số: khớp tên, số và thứ tự giữa dữ liệu, ống, núm, lời dẫn và mã khóa', () => {
  const expected = gauges.map(({ label }) => label);
  const { H1 } = mechanisms;
  const html = H1.view(H1.initial);
  const [tubes, wheels] = html.split('<div class="wheels">');
  for (const part of [tubes, wheels]) sameLabels([...part.matchAll(/<strong>([^<]+)<\/strong>/g)].map(match => match[1]), expected);
  const lock = withWater.locks.H1;
  const names = [...lock.prompt.matchAll(/(\d+) lên (\d+) ở (\p{L}+)/gu)];
  sameLabels(names.map(match => match[3]), expected.map(label => label.toLowerCase()));
  assert.deepEqual(names.map(match => [Number(match[1]),Number(match[2])]), gauges.map(({ salt, water }) => [salt,water]));
  assert.equal(gauges.map(({ water, salt }) => water - salt).join(''), lock.answer);
  assert.throws(() => sameLabels(['Giọt','Neo','Cá'],expected));
  assert.throws(() => sameLabels(['Neo','Cá','Nước'],expected));
});

test('Tần số và bảng dây: quy tắc trên màn khớp thứ tự trên máy', () => {
  const [tuner,, circuit] = radio.puzzles;
  const { input } = tuner;
  const [distance, correction] = tunerNote.match(/\d+/g).map(Number);
  assert.equal(distance, input.width);
  assert.equal(correction, input.reference.dial - input.reference.actual);
  const pairs = input.peaks.filter(([left, count]) => count === input.teeth[0] &&
    input.peaks.some(([right, teeth]) => right - left === distance && teeth === input.teeth[1] && input.channels.includes((left + right)/2 - correction)));
  assert.equal(pairs.length, 1);
  sameLabels(listening.T3.slice(2).map(([task]) => task.split(' ')[1]), circuit.input.inputs);
});

test('Hải đồ: các ô xuất hiện theo thứ tự sổ lái, dải đỏ và phép kiểm', () => {
  const game = new Game5Engine(charts);
  for (const level of charts.levels) {
    sameLabels(Object.keys(level.fields), game.L[level.id].checks.map(check => check.input));
    assert.equal(corrections[level.n-1].length, Object.keys(level.fields).length);
  }
  const [route, compass, clock] = charts.levels;
  sameLabels(questions[0][2].match(/\b[A-Z]\b/g), route.data.map(point => point.split('.').at(-1)));
  sameLabels(Object.values(compass.fields).map(label => Number(label.match(/\d+/)[0])), compass.data.compass);
  sameLabels(Object.values(clock.fields).slice(0,-1).map(label => label.toLowerCase()), clock.data.red_labels.map(entry => entry.join(' lúc ').toLowerCase()));
  for (const level of offshore.levels) {
    const names = level.fields.map(field => field[1]);
    assert.equal(new Set(names).size, names.length);
  }
});

test('Mỗi bảng có việc, vùng đọc và ví dụ', () => {
  sameLabels(Object.keys(tasks).sort(), Object.keys(withWater.locks).sort());
  const ids = [...radio.puzzles,...coast.puzzles].map(level => level.id);
  sameLabels(Object.keys(radioReadings), ids);
  sameLabels(Object.keys(listening), ids);
  assert.equal(questions.length, charts.levels.length);
  assert.equal(readings.length, charts.levels.length);
  assert.equal(offshoreTasks.length, offshore.levels.length);
  for (const entry of [...Object.values(tasks), ...Object.values(radioReadings), ...questions, ...readings, ...offshoreTasks]) {
    assert.ok(entry.every(value => value.trim()));
  }
});
