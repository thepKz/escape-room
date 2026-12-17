import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game2Engine } from '../src/game2/engine.js';
import { GameUI } from '../src/game2/ui.js';
import { audio } from '../src/shared/audio.js';
import story from '../data/game2/game2.js';

function store(saved) {
  const values = new Map([['game2:state', saved], ['game2:progress', { done: 13, total: 14 }]]);
  return { load: key => values.get(key), save: (key, value) => values.set(key, structuredClone(value)) };
}

const fresh = new Game2Engine(story, { storage: store() }).state;

test('Không nhận bản lưu hỏng, ghi lại cả trạng thái và tiến độ', () => {
  const invalid = [
    { v: fresh.v + 1 }, { scene: 'constructor' }, { inventory: {} }, { inventory: null },
    { inventory: ['lạ'] }, { inventory: ['__proto__'] }, { inventory: ['but', 'but'] },
    { flags: { won: true } }, { hints: { H1: 4 } }, { counters: { wrong: '3' } },
    ...['flags', 'counters', 'hints', 'seen'].flatMap(field => [[], false, null, ''].map(value => ({ [field]: value }))),
  ];
  for (const patch of invalid) {
    const storage = store({ ...fresh, inventory: ['but'], ...patch });
    const engine = new Game2Engine(story, { storage });
    assert.deepEqual(engine.state, fresh, JSON.stringify(patch));
    assert.deepEqual(storage.load('game2:state'), fresh);
    assert.deepEqual(storage.load('game2:progress'), { done: 0, total: 14 });
    assert.deepEqual(storage.load('game2:drafts'), {});
  }
});

test('Dùng vật ở điểm không khai báo useWith không làm mất vật', context => {
  const data = structuredClone(story);
  delete data.hotspots.kim.useWith;
  const engine = new Game2Engine(data, { storage: store({ ...fresh, inventory: ['but'] }) });
  const tell = context.mock.fn();
  context.mock.method(audio, 'fail', () => {});
  GameUI.prototype.onSpot.call({ engine, data, tell, renderInventory() {} }, 'kim', 'but');
  assert.deepEqual(tell.mock.calls[0].arguments, ['Không dùng được.']);
  assert.deepEqual(engine.state.inventory, ['but']);
});

test('Hai lần start chỉ tạo một vòng đồng hồ; destroy dọn vòng đó', context => {
  const noop = () => {};
  const intervals = context.mock.method(globalThis, 'setInterval', () => 12);
  const cleared = context.mock.method(globalThis, 'clearInterval', noop);
  globalThis.document = new EventTarget();
  globalThis.window = new EventTarget();
  const ui = Object.assign(Object.create(GameUI.prototype), {
    engine: { state: fresh }, root: Object.assign(new EventTarget(), { querySelector: () => null, replaceChildren: noop }),
    controller: new AbortController(), clock: { run: noop }, timers: {}, scareStage: { clear: noop },
    build: context.mock.fn(), render: noop, updateWeather: noop, tell: noop,
  });
  try {
    ui.start();
    ui.start();
    assert.equal(ui.build.mock.callCount(), 1);
    assert.equal(intervals.mock.callCount(), 1);
    ui.destroy();
    assert.deepEqual(cleared.mock.calls[0].arguments, [12]);
  } finally {
    delete globalThis.document;
    delete globalThis.window;
  }
});

test('Ghép cho đúng ID để đặt vào ổ và đưa focus tới vật mới', context => {
  context.mock.method(audio, 'success', () => {});
  for (const { a, b, result } of story.combine) {
    const engine = new Game2Engine(story, { storage: store({ ...fresh, inventory: [a, b] }) });
    const renderInventory = context.mock.fn();
    const item = GameUI.prototype.combine.call({ engine, data: story, renderInventory, tell() {} }, a, b);
    assert.deepEqual(renderInventory.mock.calls[0].arguments, [result]);
    assert.equal(item, result);
    assert.deepEqual(engine.state.inventory, [result]);
  }
});
