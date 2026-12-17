import { test } from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/game4/frames.json' with { type: 'json' };
import { validate } from '../data/game4/scripts/validate-game4.mjs';
import { derive, checkAnswer, towerTime, analyzeGraph, Game4Engine } from '../src/game4/logic.js';
import { alignInfo, measure, gameLinks } from '../src/game4/ui-tools.js';

test('Cuộn 24 khung: 12 miền đáp án, đủ hai kết', () => {
  assert.deepEqual(Object.values(validate(data)), [120,1440,32,5,160,4,512,9,4,4,4,256]);
  assert.equal(towerTime('00:01', 4), '23:57');
  assert.ok(analyzeGraph([{id:'M1',needs:['missing'],answer:{}}]).ok);
  assert.deepEqual(analyzeGraph([{id:'intro'}, {id:'M2',needs:['intro','M1'],answer:{}}, {id:'M1',answer:{}}]).order, ['M1','M2']);
  assert.equal(analyzeGraph([{id:'M1',needs:['M1'],answer:{}}]).ok, false);
});

test('Khôi phục đồng bộ tiến độ kể cả khi bản lưu bị hỏng, chỉ liên kết tới số game hợp lệ', () => {
  const memory = new Map();
  const storage = { load:key => memory.get(key), save:(key,value) => memory.set(key, structuredClone(value)) };
  const engine = new Game4Engine(data, { storage });
  engine.dispatch({type:'answer',level:'M1',value:derive(data.levels[0],data)});
  memory.delete('game4:progress');
  new Game4Engine(data, {storage});
  assert.deepEqual(memory.get('game4:progress'), {done:1,total:12});
  memory.set('game4:state', {version:-1});
  new Game4Engine(data, {storage});
  assert.deepEqual(memory.get('game4:progress'), {done:0,total:12});
  assert.equal(gameLinks(['1',0,'x',6,1].map(game => ({game,label:'<ảnh>'}))), '<a class="g4-link" href="game1.html">&lt;ảnh&gt;</a>');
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

test('M5: ba mốc đã cố định cho cùng phép dịch ngược từ F11 về F10', () => {
  const source = structuredClone(data);
  const level = source.levels.find(item => item.id === 'M5');
  const frames = new Map(source.frames.map(frame => [frame.id, frame]));
  const fixed = level.anchors.filter(point => point.fixed);
  assert.deepEqual(fixed.map(point => point.id), level.answer.value.anchors);
  assert.match(level.clueCard, /21:05.*thùng giấy.*chằng chặt/);
  for (const point of fixed) {
    const offset = point.F10.map((value, axis) => value - point.F11[axis]);
    assert.ok(alignInfo(level, offset, frames).ok, point.id);
  }
  const box = fixed.find(point => point.id === 'thung_giay');
  box.F11[1] += level.alignTolerance + .001;
  assert.throws(() => validate(source), /M5: mốc thung_giay/);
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
