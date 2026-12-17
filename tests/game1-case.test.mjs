import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateCase, indexPoints } from '../src/game1/case-loader.js';
import { scoreFocus } from '../src/game1/focus.js';
import { ToolState } from '../src/game1/tools.js';

const c = JSON.parse(readFileSync(new URL('../data/game1/case.json', import.meta.url), 'utf8'));
const ACTIONS = new Set(['read', 'flip', 'unfold', 'tear', 'uv', 'lens', 'stamp', 'hands', 'overlay']);
const allPoints = c.documents.flatMap((d) => d.points);

test('14 tờ, point id duy nhất, action hợp lệ', () => {
  assert.equal(c.documents.length, 14);
  const ids = allPoints.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const p of allPoints) for (const a of p.actions) assert.ok(ACTIONS.has(a), `${p.id}: ${a}`);
});

test('validateCase không lỗi; 5 trọng điểm có bằng chứng trỏ point tồn tại', () => {
  assert.deepEqual(validateCase(c), []);
  const idx = indexPoints(c);
  assert.equal(c.focuses.length, 5);
  for (const f of c.focuses) {
    assert.equal(f.evidence.length, c.scoring.threadsPerFocus);
    for (const g of f.evidence) for (const [a, , b] of g) assert.ok(idx.has(a) && idx.has(b), `${f.id}: ${a} ${b}`);
  }
});

const good = (f) => f.evidence.map((g) => g[0]);

test('scoreFocus: đáp án đúng đạt tối đa, tổng bằng scoring.max', () => {
  let sum = 0;
  for (const f of c.focuses) {
    const r = scoreFocus(c, f.id, good(f), f.answer);
    assert.equal(r.complete, true, f.id);
    assert.equal(r.score, 4 * c.scoring.perGroup + c.scoring.completeBonus);
    sum += r.score;
  }
  assert.equal(sum, c.scoring.max);
});

test('scoreFocus: bộ trống chấm 0, thiếu đủ nhóm và đáp án', () => {
  for (const f of c.focuses) {
    const r = scoreFocus(c, f.id, [], {});
    assert.equal(r.score, 0);
    assert.equal(r.complete, false);
    assert.equal(r.missing.length, f.evidence.length + Object.keys(f.answer).length);
  }
});

test('scoreFocus: dây đúng nhưng sai đáp án không có thưởng; đối xứng chỉ cho khớp', () => {
  const f = c.focuses[0];
  assert.equal(scoreFocus(c, f.id, good(f), {}).score, 4 * c.scoring.perGroup);
  const flip = ([a, r, b]) => [b, r, a];
  const t = good(f).map((x) => (x[1] === 'khớp' ? flip(x) : x));
  assert.equal(scoreFocus(c, f.id, t, f.answer).score, 20);
  const rev = good(f).map((x) => (x[1] === 'bác' ? flip(x) : x));
  assert.ok(scoreFocus(c, f.id, rev, f.answer).score < 20);
});

test('ToolState: sai công cụ bị từ chối, đúng thì mở và phát chill', () => {
  const ts = new ToolState(c);
  const chills = [], reveals = [];
  ts.on('chill', (e) => chills.push(e.chill.id));
  ts.on('reveal', (e) => reveals.push(e.id));
  ts.set('lens');
  assert.equal(ts.apply('D02.a').ok, false);
  ts.set('read');
  assert.equal(ts.apply('D02.a').ok, true);
  ts.set('lens');
  assert.equal(ts.apply('D02.c').ok, true);
  assert.deepEqual(reveals, ['D02.a', 'D02.c']);
  assert.deepEqual(chills, ['R1']);
});
