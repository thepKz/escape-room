import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { Game2Engine } from '../../../src/game2/engine.js';
import { withWater as data } from '../game2.js';
import { W3, W4, W6, valveLevels, valveTarget, stampCounts, stampTarget } from '../../../src/game2/mech/water.js';

const { scenes, hotspots, items, locks, goals, endings } = data;
const primary = goals.filter(goal => !goal.optional);
const water = goals.filter(goal => goal.optional);
const tap = (hotspot) => ({ type: 'tap', hotspot });
const use = (hotspot, item) => ({ type: 'use', hotspot, item });
const combine = (first, second) => ({ type: 'combine', a: first, b: second });
const submit = (lock, value) => ({ type: 'submitLock', lock, value });
const isDone = (state, id) => !!state.flags[`done:${id}`];
const hasWin = (effects) => effects.some((effect) => effect.kind === 'win');
const dialog = (effects) => effects.find((effect) => effect.kind === 'openLock')?.lock;

function fakeStorage(state) {
  const memory = new Map();
  if (state) memory.set('game2:state', state);
  return {
    load: (key, fallback) => memory.has(key) ? structuredClone(memory.get(key)) : fallback,
    save: (key, value) => memory.set(key, structuredClone(value)),
  };
}

const engineAt = (state) => new Game2Engine(data, { storage: fakeStorage(state) });
const compact = (text) => text.normalize('NFD').toUpperCase().replaceAll('Đ', 'D').replace(/[^A-Z0-9]/g, '');

function checkData() {
  assert.equal(Object.keys(scenes).length, 5);
  assert.equal(Object.keys(endings).length, 2);
  assert.equal(primary.length, 14);
  assert.equal(water.length, 6);
  assert.equal(Object.values(items).filter(item => item.optional).length, 7);
  assert.deepEqual(goals.filter(goal => !hotspots[goal.id].pickup).map(({ id }) => id), Object.keys(locks));
  assert.deepEqual(data.pressure.phases.map(({ minute }) => minute), [0, 15, 30, 50, 62, 80, 90]);
  assert.equal(data.pressure.hardFail, false);
  assert.doesNotMatch(JSON.stringify(data), /"(?:counter|inc)":/, 'Nếu có điều kiện đếm, cần mở rộng khoá BFS');
  const spots = Object.values(scenes).flatMap((scene) => scene.hotspots);
  assert.deepEqual(spots.sort(), Object.keys(hotspots).sort());
  for (const [id, spot] of Object.entries(hotspots)) {
    assert.ok(scenes[spot.scene].hotspots.includes(id), id);
    assert.equal(spot.rectStatus, scenes[spot.scene].optional ? 'measured' : 'provisional', id);
    const { x: left, y: top, w: width, h: height } = spot.rect;
    assert.ok(left >= 0 && top >= 0 && width > 0 && height > 0 && left + width <= 100 && top + height <= 100, id);
    for (const item of Object.keys(spot.useWith)) assert.ok(items[item], `${id}: ${item}`);
  }
  const phrases = ['cao trầm vừa trầm', 'Bến Trong Răng Lược', 'trôi nhận im màn', 'ba một hai',
    'bật mở tắt bật kín tắt bật kín bật', 'nấc hai', 'móc bảy', 'b trái c phải'];
  const solutions = [...Object.values(locks).map(({ answer }) => answer), ...phrases].map(compact);
  const engine = engineAt();
  for (const { id, hints } of goals) {
    if (locks[id]) {
      const { answer, kind, digits, rings, prompt } = locks[id];
      assert.ok(prompt.trim() && answer.length, id);
      if (kind === 'digits') {
        assert.match(answer, /^\d+$/, id);
        assert.equal(answer.length, digits, id);
      } else {
        assert.equal(kind, 'dial', id);
        assert.equal(rings.length, answer.length, id);
        rings.forEach(({ chars }, index) => assert.ok(chars.includes(answer[index]), id));
      }
      const before = engine.state;
      engine.dispatch(submit(id, answer));
      assert.deepEqual(engine.state, before, `${id}: nộp sớm làm đổi trạng thái`);
    }
    assert.equal(hints.length, 3, id);
    assert.equal(new Set(hints.map(compact)).size, 3, id);
    for (const text of hints) {
      assert.ok(text.trim(), id);
      for (const solution of solutions) {
        assert.ok(!compact(text).includes(solution), `${id}: lộ đáp án “${solution}” trong “${text}”`);
      }
    }
    for (const level of [0, 1, 2, 2]) {
      assert.deepEqual(engine.dispatch({ type: 'hint', goal: id }), [{ kind: 'hint', goal: id, level, text: hints[level] }]);
    }
  }
  assert.deepEqual(engine.progress(), { done: 0, total: 14 });
  console.log(`Dữ liệu: ${Object.keys(scenes).length} phòng, ${spots.length} điểm chạm, ${goals.length} nút, ${goals.length * 3} gợi ý không chứa nguyên đáp án.`);
}

const steps = {
  H1: [tap('H1'), submit('H1', '315')],
  H2: [tap('H2'), submit('H2', '7'), combine('moc-7', 'nam-cham'), use('H2', 'can-hut')],
  H3: [combine('than-but', 'dau-but'), use('H3', 'but'), submit('H3', '0409')],
  H4: [use('H4', 'dai-dong'), submit('H4', 'BC'), tap('len-thang-xoan')],
  S1: [use('S1', 'dai-do'), submit('S1', '17')],
  S2: [use('S2', 'qua-go'), submit('S2', 'CTVT')],
  S3: [use('S3', 'nua-rang'), submit('S3', '312'), combine('rang-lat', 'nua-song'), use('S3', 'chia'), tap('len-phong-nhat-ky')],
  N1: [use('N1', 'guong'), submit('N1', '06')],
  N2: [use('N2', 'dai-dong'), submit('N2', '23432347')],
  N3: [use('N3', 'can-phao'), submit('N3', 'BR')],
  N4: [use('N4', 'dau-troi'), use('N4', 'dau-nhan'), use('N4', 'dau-im'), use('N4', 'dau-man'), submit('N4', 'TNIM138704'), tap('len-buong-den')],
  D1: [use('D1', 'tay-keo'), use('D1', 'la-che'), submit('D1', '2')],
  D2: [use('D2', 'chot-dau'), use('D2', 'ban-dap'), submit('D2', '312')],
  D3: [combine('lay-man', 'lay-nhip'), use('D3', 'cap-lay'), submit('D3', '1M01K01K1')],
};

function play(ending, order, retry) {
  const storage = fakeStorage();
  let engine = new Game2Engine(data, { storage });
  let pending;
  const mistakes = { H2: '4', S3: '213', N2: '23472347', D2: '123', D3: '1M00K00K1' };
  const path = order.split(' ').flatMap((id) => steps[id]);
  for (const event of path) {
    if (event.type === 'submitLock') {
      assert.equal(pending, event.lock, `Chưa mở ổ ${event.lock}`);
      if (retry) {
        const before = engine.state;
        const wrong = mistakes[pending] ?? 'sai';
        assert.deepEqual(engine.dispatch(submit(pending, wrong)), [{ kind: 'lockResult', lock: pending, ok: false }]);
        before.counters[`wrong:${pending}`] = 1;
        assert.deepEqual(engine.state, before);
      }
    }
    const effects = engine.dispatch(retry && event.type === 'combine' ? combine(event.b, event.a) : event);
    assert.ok(!hasWin(effects), 'Thắng trước khi xoay chìa');
    if (event.type === 'submitLock') assert.equal(effects[0].ok, true, event.lock);
    pending = dialog(effects);
    if (event.type === 'combine') {
      const before = engine.state;
      engine = new Game2Engine(data, { storage });
      assert.deepEqual(engine.state, before, 'Mất vật sau tải lại');
    }
  }
  assert.deepEqual(engine.progress(), { done: 13, total: 14 });
  assert.deepEqual(engine.dispatch(tap(ending)), [{ kind: 'say', text: endings[ending].text }, { kind: 'win' }]);
  assert.equal(engine.state.flags.won, true);
  assert.deepEqual(storage.load('game2:progress'), { done: 14, total: 14 });
  const restored = new Game2Engine(data, { storage });
  for (const other of Object.keys(endings)) assert.ok(!hasWin(restored.dispatch(tap(other))));
  assert.deepEqual(restored.state, engine.state);
  console.log(`Chơi thử ${ending}: ${path.length + 1} bước chính${retry ? ` + ${primary.length} lần nhập sai` : ''}, tải lại sau mỗi lần ghép, win đúng một lần.`);
}

function* actions({ state, pending }) {
  if (pending) yield submit(pending, locks[pending].answer);
  for (const id of scenes[state.scene].hotspots) {
    yield tap(id);
    for (const item of Object.keys(hotspots[id].useWith)) {
      if (state.inventory.includes(item)) yield use(id, item);
    }
  }
  for (const recipe of data.combine) {
    if (state.inventory.includes(recipe.a) && state.inventory.includes(recipe.b)) yield combine(recipe.a, recipe.b);
  }
}

function keyOf(state, pending) {
  return JSON.stringify([state.scene, Object.keys(state.flags).sort(), [...state.inventory].sort(), pending]);
}

function checkBranches(frontiers) {
  const forks = new Map();
  for (const goal of goals) {
    const gate = goal.after.join('+');
    if (!forks.has(gate)) forks.set(gate, []);
    forks.get(gate).push(goal.id);
  }
  const groups = [...forks.values()].filter((group) => group.length > 1);
  for (const [completed, next] of frontiers) {
    const ids = completed.split(',');
    const possible = goals.filter(({ id, after }) => !ids.includes(id) && after.every((parent) => ids.includes(parent)));
    assert.deepEqual(next, new Set(possible.map(({ id }) => id)), `Sai nhánh sau ${completed}`);
  }
  const width = Math.max(...[...frontiers.values()].map((next) => next.size));
  console.log(`Song song: ${groups.length} chạc (${groups.map((group) => group.join(' | ')).join('; ')}), ${groups.flat().length} nhánh, tối đa ${width} nút cùng lúc.`);
}

function checkReachability(queue) {
  const unfinished = queue.filter(({ state }) => !state.flags.won);
  for (const ending of Object.keys(endings)) {
    const wins = queue.filter(({ state }) => state.flags.won && state.flags[`ending:${ending}`]);
    assert(wins.some(node => water.every(goal => !isDone(node.state, goal.id))), `Không bỏ qua được hầm: ${ending}`);
    const full = wins.filter(node => water.every(goal => isDone(node.state, goal.id)));
    for (const targets of [wins, full]) {
      const reachesWin = new Set(targets);
      for (const node of reachesWin) {
        for (const parent of node.parents) reachesWin.add(parent);
      }
      const dead = unfinished.filter((node) => !reachesWin.has(node));
      assert.equal(dead.length, 0, `Không tới được ${ending} từ ${dead[0]?.key}`);
    }
    console.log(`BFS → ${ending}: ngắn nhất ${wins[0].distance} bước, đủ hầm ${full[0].distance} bước, tới được từ cả ${unfinished.length} trạng thái chưa thắng.`);
  }
}

function explore() {
  const queue = [];
  const visited = new Map();
  const frontiers = new Map();
  const used = new Set();
  const images = new Set(Object.values(scenes).map((scene) => scene.image));
  function enqueue(engine, pending, distance) {
    const state = engine.state;
    const key = keyOf(state, pending);
    if (!visited.has(key)) {
      const saved = engine.io.load('game2:state');
      assert.deepEqual(engineAt(saved).state, state, `Sai trạng thái khi tải lại: ${key}`);
      const node = { state, saved, key, pending, distance, parents: [] };
      visited.set(key, node);
      queue.push(node);
    }
    return visited.get(key);
  }
  enqueue(engineAt(), undefined, 0);
  for (const node of queue) {
    const { state } = node;
    if (state.flags.won) continue;
    const completed = goals.filter(({ id }) => isDone(state, id)).map(({ id }) => id).join(',');
    if (!frontiers.has(completed)) frontiers.set(completed, new Set());
    for (const event of actions(node)) {
      const engine = engineAt(node.saved);
      const effects = engine.dispatch(event);
      const next = engine.state;
      for (const effect of effects) {
        if (effect.kind === 'zoom') images.add(effect.target);
        if (effect.kind === 'giveItem') assert.ok(items[effect.item], effect.item);
      }
      assert.equal(hasWin(effects), !!next.flags.won);
      if (next.flags.won) {
        assert.equal(engine.progress().done, primary.length);
        assert.equal(Object.keys(endings).filter((id) => next.flags[`ending:${id}`]).length, 1);
      }
      const target = enqueue(engine, dialog(effects), node.distance + 1);
      if (target === node) continue;
      target.parents.push(node);
      if (event.type === 'use' && keyOf(state) !== keyOf(next)) used.add(event.item);
      if (event.type === 'combine' && effects.some(({ kind }) => kind === 'giveItem')) {
        used.add(event.a);
        used.add(event.b);
      }
      for (const { id } of goals) {
        if (isDone(state, id)) assert.ok(isDone(next, id), `Mất tiến độ ${id}`);
        else if (isDone(next, id)) frontiers.get(completed).add(id);
      }
    }
  }
  checkReachability(queue);
  assert.deepEqual(used, new Set(Object.keys(items)), 'Có vật chưa được dùng trong đồ thị thắng');
  assert.equal(images.size, 10);
  for (const image of images) assert.ok(existsSync(new URL(`../../../public${image}`, import.meta.url)), image);
  console.log(`BFS: ${queue.length} trạng thái, 0 ngõ cụt, dùng được ${used.size}/${Object.keys(items).length} vật, tìm thấy ${images.size} ảnh.`);
  checkBranches(frontiers);
}

function checkWaterLocks() {
  for (const [id, mechanism, count, matches] of [
    ['W3', W3, 3, ({ levels }) => !levels[2] && levels[0] === levels[1]],
    ['W4', W4, 4, state => valveLevels(state).every((level, slot) => level === valveTarget[slot])],
    ['W6', W6, 4, state => stampCounts(state).every((level, slot) => level === stampTarget[slot])],
  ]) {
    const visited = new Set();
    const queue = [mechanism.initial];
    const solutions = new Set();
    for (const state of queue) {
      const key = JSON.stringify(state);
      if (visited.has(key)) continue;
      visited.add(key);
      if (matches(state)) solutions.add(mechanism.encode(state));
      for (let index = 0; index < count; index++) queue.push(mechanism.move(state, String(index)));
    }
    assert.deepEqual([...solutions], [locks[id].answer], id);
    console.log(`${id} · ${visited.size} trạng thái máy, một mã khớp.`);
  }
}

checkData();
checkWaterLocks();
play('got-khuyet', 'H1 H2 H3 H4 S1 S2 S3 N2 N1 N3 N4 D1 D2 D3', false);
play('khan-xo', 'H2 H1 H3 H4 S2 S1 S3 N1 N3 N2 N4 D2 D1 D3', true);
explore();
