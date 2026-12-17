import test from 'node:test';
import assert from 'node:assert/strict';
import layout from '../data/game2/layout.json' with { type: 'json' };
import { withWater as game } from '../data/game2/game2.js';
import data from '../data/shared/scares.json' with { type: 'json' };
import { furniture, furnitureAt, remarks, reservedLevels } from '../src/game2/furniture-fx.js';
import { roomRhythm } from '../src/game2/room-rhythm.js';
import { createScares } from '../src/game2/scares.js';
import { radioObjects, radioScares } from '../src/game3/scares.js';

const diary = 'phong-nhat-ky';
const spots = game.scenes[diary].hotspots;
const initial = { fired: [], lastL1: -1e9, lastL2: -1e9, lastL3: -1e9 };
const randomStream = seed => () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 2 ** 32);

test('Khung ảnh chứa trọn các vùng đồ vật; chỉ đọc đúng rect của phòng', () => {
  function inside({ x: left, y: top, w: width, h: height }) {
    assert.ok(left >= 0 && top >= 0 && width > 0 && height > 0 && left + width <= 100 && top + height <= 100);
  }
  for (const scene of Object.keys(layout.scenes)) {
    const rects = Object.values(layout.furniture[scene]);
    rects.forEach(inside);
    for (const effect of furniture[scene]) assert.ok(rects.includes(effect.rect));
  }
  for (const effect of Object.values(radioObjects).flat()) inside(effect.rect);
});

test('Nhận xét chỉ trên phần trống, không chặn chốt, kể cả N1 trùng ngăn kéo', () => {
  for (const id of spots) {
    const { x: left, y: top, w: width, h: height } = layout.rects[id];
    for (let col = left; col <= left + width; col++) {
      for (let row = top; row <= top + height; row++) assert.equal(furnitureAt(diary, col, row, spots), undefined);
    }
  }
  for (const [name, lines] of Object.entries(remarks)) {
    const rect = layout.furniture[diary][name];
    const point = [rect.x + rect.w / 2, rect.y + rect.h / 2];
    assert.equal(furnitureAt(diary, ...point, spots), name === 'ngoKeo' ? undefined : name);
    assert.equal(furnitureAt(diary, ...point, []), name);
    assert.ok(new Set(lines).size >= 3 && lines.every(line => line.length <= 48));
  }
  assert.equal(furnitureAt('ham-may', 60, 40, []), undefined);
});

test('Đủ 8 phút mới phát; cách 90–150 giây, bỏ nhịp quá hạn, không xả dồn', () => {
  const rhythm = roomRhythm(2, randomStream(97));
  const tick = (seconds, busy = false) => rhythm.tick(seconds, furniture['ham-may'], initial, { busy });
  assert.equal(tick(479.99), null);
  assert.equal(tick(480, true), null);
  assert.equal(tick(571), null);
  assert.equal(tick(572), null);
  let previous = 571;
  for (let seconds = 573; seconds <= 18000; seconds++) {
    if (!tick(seconds)) continue;
    assert.ok(seconds - previous >= 90 && seconds - previous <= 150);
    previous = seconds;
  }
  assert.ok(previous > 17850);
  rhythm.reset();
  assert.ok(tick(480));
});

test('Yên tĩnh và giảm chuyển động đều chặn cả hai game, kể cả lúc chuyển chế độ', () => {
  for (const [number, effects] of [[2, furniture[diary]], [3, radioObjects['g3-desk-v1.webp']]]) {
    for (const mode of ['quiet', 'reduced']) {
      const rhythm = roomRhythm(number);
      for (let seconds = 0; seconds < 6000; seconds++) {
        assert.equal(rhythm.tick(seconds, effects, initial, { [mode]: true }), null);
      }
      rhythm.reset();
      assert.equal(rhythm.tick(480, effects, initial, { [mode]: true }), null);
      assert.equal(rhythm.tick(481, effects, initial), null);
    }
  }
});

test('Đài: M12–M15 đúng thao tác, một lần, chờ thả tay và bỏ sau 90 giây', () => {
  const events = [];
  let seconds = 720;
  const station = radioScares(() => seconds / 60, moment => events.push(moment.id));
  station.queue('tape:reversed', { direction: 'forward' });
  station.tick(false);
  station.queue('tape:reversed', { direction: 'reverse' });
  station.tick(true);
  seconds += 91;
  station.tick(false);
  assert.deepEqual(events, []);
  for (const { id, minPlayMin, trigger } of data.moments.filter(moment => moment.game === 3)) {
    seconds = minPlayMin * 60 + 100;
    station.queue(trigger.event, trigger);
    station.tick(false, true);
    assert.ok(!station.state().fired.includes(id));
    station.queue(trigger.event, trigger);
    assert.equal(station.tick(true), undefined);
    seconds++;
    station.tick(false);
    station.queue(trigger.event, trigger);
    station.tick(false);
  }
  assert.deepEqual(events, ['M12', 'M13', 'M14', 'M15']);
  station.reset();
  assert.deepEqual(station.state().fired, []);
});

test('1.000 ván mỗi game: nền không chen lịch truyện, L1/L2/L3 giữ khoảng cách', () => {
  const random = randomStream(1999);
  const observed = new Set();
  for (const number of [2, 3]) {
    for (let round = 0; round < 1000; round++) {
      let seconds = 0;
      const playMinutes = () => seconds / 60;
      const rhythm = roomRhythm(number, random);
      const clock = { ...initial };
      const flags = {};
      let lastMicro = -1e9;
      const record = ({ level, id, kind }) => {
        assert.ok(seconds >= 480);
        observed.add(id ?? kind);
        if (!id) {
          assert.ok(seconds - lastMicro >= 90);
          lastMicro = seconds;
        }
        if (!level) return;
        if (level === 'L1') assert.ok(seconds - clock.lastL1 >= 240, `${id ?? kind} ở giây ${seconds}, trước đó ${clock.lastL1}`);
        if (level === 'L2' || level === 'L3') {
          assert.ok(seconds - clock.lastL2 >= (level === 'L3' ? 600 : 360));
          assert.ok(seconds - clock.lastL3 >= 480);
          clock.lastL2 = seconds;
        }
        if (level === 'L3') {
          assert.ok(id === (number === 2 ? 'M10' : 'M13'));
          assert.ok(seconds - clock.lastL1 >= 90);
          clock.lastL3 = seconds;
        }
        clock.lastL1 = seconds;
      };
      const story = number === 2 ? createScares({ data, playMinutes, onScare: record }) : radioScares(playMinutes, record);
      const events = new Map(data.moments.filter(moment => moment.game === number)
        .map(moment => [moment.minPlayMin * 60 + 5 * Math.floor(random() * 30), moment]));
      const rooms = number === 2 ? furniture : radioObjects;
      const scenes = Object.keys(rooms);
      let scene = scenes[0];
      let state = story.state();
      for (; seconds < 5400; seconds += 5) {
        if (random() < .04) scene = scenes[Math.floor(random() * scenes.length)];
        const event = events.get(seconds);
        if (event) {
          const { id, trigger } = event;
          if (number === 2) {
            if (id === 'M06') flags['done:H3'] = true;
            if (id === 'M08') flags['done:N1'] = true;
            const room = { M06: 'ham-may', M07: 'thang-xoan', M08: diary, M09: diary, M10: 'buong-den', M11: 'thang-xoan' }[id];
            story.emit(room, trigger.event, trigger);
          } else {
            story.queue(trigger.event, trigger);
            story.tick(false);
          }
          state = story.state();
          assert.ok(state.fired.includes(id), id);
        }
        const effect = rhythm.tick(seconds, rooms[scene], state, {
          busy: random() < .15, reserve: number === 2 ? reservedLevels(seconds, state, flags) : [],
        });
        if (effect) record(effect);
      }
    }
  }
  for (const effect of [...Object.values(furniture), ...Object.values(radioObjects)].flat()) assert.ok(observed.has(effect.kind), effect.kind);
});
