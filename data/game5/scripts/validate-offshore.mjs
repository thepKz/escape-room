import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import first from '../charts.json' with { type:'json' };
import book from '../offshore.json' with { type:'json' };
import { checkOffshore, logbook, measureRoutes, offshoreCandidates } from '../../../src/game5/offshore.js';
import { parseTime } from '../../../src/game5/geo.js';

export function validateOffshore(charts, campaign) {
  const { levels, tolerance } = campaign;
  assert.ok(levels.length >= 10 && levels.length <= 12);
  assert.equal(tolerance, 0.5);
  assert.equal(new Set(levels.map(level => level.kind)).size, levels.length);
  for (const image of ['tex-sea','l02-compass','l06-fishing']) {
    assert.ok(existsSync(new URL(`../../../public/img/g5-${image}.webp`, import.meta.url)), image);
  }
  const log = logbook(charts, campaign);
  assert.ok(log.pointC, 'Hai tia phải gặp nhau về đúng phía mốc');
  assert.equal(log.last.t[0], charts.bible_anchors.pickup);
  assert.equal(log.last.t[1], charts.bible_anchors.last_signal);
  assert.equal(log.by('return').path[0], log.last.from);
  assert.equal(log.by('return').path.at(-1), log.last.to);
  const tide = log.by('tide');
  const [start, end] = tide.marks.map(([time]) => parseTime(time));
  const openings = [];
  for (let time = start + 60; time <= end; time += 60) {
    if (log.water(time - 60) < log.need && log.water(time) >= log.need) openings.push(time);
  }
  assert.equal(openings.length, 1, 'Một lần mở cửa nước');
  assert.ok(start <= parseTime(tide.arrival) && parseTime(tide.arrival) < openings[0]);
  for (const [index, level] of levels.entries()) {
    assert.equal(level.id, `H${index + 1}`);
    assert.ok([3,4,5].includes(level.difficulty));
    assert.equal(level.hints.length, 3);
    assert.equal(new Set(level.hints).size, 3);
    for (const text of [level.title, level.task, level.sheet, level.finding, level.trap, ...level.hints]) {
      assert.ok(text.trim() && text.length <= 165, `${level.id}: ${text}`);
    }
    const solutions = offshoreCandidates(level, charts, campaign);
    assert.equal(solutions.length, 1, `Nghiệm ${level.id}`);
    const [solution] = solutions;
    assert.deepEqual(Object.keys(solution).sort(), level.fields.map(([key]) => key).sort());
    if (level.via) {
      assert.deepEqual(Object.keys(level.via), level.fields.find(([key]) => key === 'via')[2]);
      const routes = measureRoutes(level, log);
      const legal = routes.filter(route => route.legal);
      assert.ok(legal.length > 1 && legal.length < routes.length, `Thiếu bẫy hoặc đường so sánh ${level.id}`);
      assert.ok(legal.every(route => route.via === solution.via || route.length > solution.length));
    }
    if (level.kind === 'tide') assert.equal(solution.minute, openings[0] / 60 % 60);
    const rounded = {};
    for (const [key, label, options] of level.fields) {
      assert.ok(label.trim());
      const exact = solution[key];
      if (options) assert.ok(options.includes(exact));
      else assert.ok(Number.isFinite(exact) && exact >= 0);
      rounded[key] = typeof exact === 'number' ? Math.round(exact) : exact;
    }
    const check = answer => checkOffshore(level, answer, charts, campaign);
    assert.ok(check(rounded), `Không có nghiệm nguyên ${level.id}`);
    for (const [key,, options] of level.fields) {
      const value = rounded[key];
      const choices = options ?? [value - 1, value, value + 1];
      assert.deepEqual(choices.filter(choice => check({ ...rounded, [key]:String(choice) })), [value], `${level.id}/${key}`);
      for (const bad of [null, false, [], {}, '', `${value}.0`, 'NaN', '1e0', '0x1']) {
        assert.equal(check({ ...rounded, [key]:bad }), false);
      }
    }
  }
}

validateOffshore(first, book);
console.log(`Hải đồ thứ hai: ${book.levels.length} nghiệm duy nhất, ${book.levels.length * 3} gợi ý, đủ ảnh và bẫy.`);
