import { test } from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/game4/frames.json' with { type: 'json' };
import { validate } from '../data/game4/scripts/validate-game4.mjs';
import { derive, checkAnswer, towerTime, analyzeGraph } from '../src/game4/logic.js';
import { alignInfo, measure } from '../src/game4/ui-tools.js';

test('Cuộn 24 khung: 12 miền đáp án, đủ hai kết', () => {
  assert.deepEqual(Object.values(validate(data)), [120,1440,32,5,160,4,512,9,4,4,4,256]);
  assert.equal(towerTime('00:01', 4), '23:57');
  assert.ok(!analyzeGraph([{id:'M1',needs:['missing'],answer:{}}]).ok);
});

test('Thay chứng cứ phải làm mất nghiệm, không tin đáp án lưu sẵn', () => {
  const source = structuredClone(data);
  source.frames[12].pinhole[0] += .02;
  assert.equal(derive(source.levels[10], source), null);
  source.levels[9].shadows.F11[0].height *= 2;
  assert.equal(derive(source.levels[9], source), null);
  assert.equal(derive(source.levels[11], source), null);
  assert.equal(checkAnswer(source.levels[7], { pick:'sharp-newer', people:'two' }), false);
  assert.equal(checkAnswer(source.levels[11], { pick:'B', pins:['M2','M5','M9','M9'] }), false);
});

test('Cả hai cặp phải trừ đúng độ lệch, đo trên ảnh 3:2', () => {
  const frames = new Map(data.frames.map(frame => [frame.id, frame]));
  for (const level of data.levels.filter(item => item.alignTolerance)) {
    const { dx, dy } = frames.get(level.frames[1]).transform;
    assert.ok(alignInfo(level, [-dx + .004,-dy], frames).ok);
    assert.ok(!alignInfo(level, [-dx + .005,-dy], frames).ok);
  }
  assert.match(measure('angleRuler', [[0,0],[1,0],[1,1.5*Math.tan(Math.PI/12)]]), /15\.0/);
});
