import test from 'node:test';
import assert from 'node:assert/strict';
import { withWater as data } from '../data/game2/game2.js';
import { Game2Engine } from '../src/game2/engine.js';
import { mechanisms } from '../src/game2/mech/index.js';

const moves = {
  W3: [...'01122012011220'], W4: [...'00122233'], W6: [...'011222233'],
  H1: ['up0', 'up0', 'up0', 'up1', 'down2', 'down2', 'down2', 'down2', 'down2'],
  H2: ['7'], H3: [['paper', 2]], H4: [['C', '1'], 'B'],
  S1: ['lime', 'oil', '17'], S2: ['echo2C', 'C', 'T', 'V', 'T'], S3: ['flip'],
  N1: ['mirror', '06'], N2: [['0', 43], ['1', 47]], N3: [['0', 'B'], 'R'],
  N4: ['T', 'N', 'I', 'M', ['gap0', 13], ['gap1', 87], ['gap2', 4]],
  D1: [['handle', 2]], D2: ['pin', '3', '1', '2'], D3: ['0:0', '1:0', '1:1', '2:0', '2:1', '2:2'],
};

function freeze(state) {
  if (state && typeof state === 'object') {
    Object.values(state).forEach(freeze);
    Object.freeze(state);
  }
  return state;
}

function tryMoves(id, actions = moves[id]) {
  const { initial, move, encode, view } = mechanisms[id];
  let state = freeze(initial);
  for (const action of actions) {
    const args = Array.isArray(action) ? action : [action];
    const next = move(state, ...args);
    assert.deepEqual(move(structuredClone(state), ...args), next);
    state = freeze(next);
    assert.equal(view(state), view(structuredClone(state)));
    assert.doesNotMatch(view(state), /undefined|NaN/);
    assert.equal(encode(state), encode(structuredClone(state)));
  }
  return encode(state);
}

test('Mỗi chốt có một cơ chế riêng; chuyển trạng thái và dựng hình thuần, không cần DOM', () => {
  assert.deepEqual(Object.keys(mechanisms), Object.keys(data.locks));
  assert.equal(new Set(Object.values(mechanisms)).size, data.goals.filter(goal => !data.hotspots[goal.id].pickup).length);
  for (const [id, create] of Object.entries(mechanisms)) {
    assert.equal(typeof create, 'function');
    assert.notEqual(create.encode(create.initial), data.locks[id].answer);
    assert.equal(tryMoves(id), data.locks[id].answer, id);
  }
});

test('N3: cột giữa là Bãi Cạn trên cả lời dẫn lẫn bàn hải đồ', () => {
  const { initial, move, view } = mechanisms.N3;
  assert.match(data.locks.N3.prompt, /C là Bãi Cạn \(4,4\)/);
  assert.match(view(move(initial, 'C')), /Cũ: Bãi Cạn/);
  assert.notEqual(tryMoves('N3', ['C', 'R']), data.locks.N3.answer);
});

test('Chạm và kéo cùng tác dụng; không dùng lặp quả cân hoặc cam', () => {
  assert.equal(tryMoves('H4', ['B', 'B']), null);
  assert.equal(tryMoves('H4', ['B', 'C']), tryMoves('H4'));
  assert.equal(tryMoves('H4', ['C', 'B', ['slot:1', '0']]), tryMoves('H4'));
  assert.equal(tryMoves('D2', ['1', '2', '3']), null);
  assert.equal(tryMoves('D2', ['pin', '3', '3', '2']), null);
  assert.equal(tryMoves('N3', ['B', 'R']), tryMoves('N3'));
  assert.equal(tryMoves('N4', ['I', 'M', 'N', 'T', ['gap0', 109]]), null);
});

for (const ending of Object.keys(data.endings)) {
  test(`Bot dùng thao tác thật qua engine, ghép và tải lại: ${ending}`, () => {
    const cache = new Map();
    const storage = { load: (key) => structuredClone(cache.get(key)), save: (key, value) => cache.set(key, structuredClone(value)) };
    const reload = () => new Game2Engine(data, { storage });
    let engine = reload();
    const tap = (hotspot) => engine.dispatch({ type: 'tap', hotspot });
    const use = (hotspot, item) => engine.dispatch({ type: 'use', hotspot, item });
    const combine = (result) => {
      const recipe = data.combine.find((entry) => entry.result === result);
      engine.dispatch({ type: 'combine', a: recipe.b, b: recipe.a });
      engine = reload();
      assert.ok(engine.state.inventory.includes(result));
    };
    const wrong = {
      N2: tryMoves('N2', [['0', 47], ['1', 47]]),
      D2: tryMoves('D2', ['pin', '1', '2', '3']),
      D3: tryMoves('D3', [...moves.D3, '1:0']),
    };
    assert.equal(tap('len-thang-xoan')[0].kind, 'locked');
    for (const name of [ending === 'khan-xo' ? 'H2' : 'H1', ending === 'khan-xo' ? 'H1' : 'H2', 'H3', 'H4', 'len-thang-xoan',
      'S2', 'S1', 'S3', 'len-phong-nhat-ky', 'N2', 'N1', 'N3', 'N4', 'len-buong-den', 'D2', 'D1', 'D3']) {
      if (name.startsWith('len-')) { assert.equal(tap(name)[0].kind, 'gotoScene'); continue; }
      if (name === 'H3') combine('but');
      if (name === 'D3') combine('cap-lay');
      const { tools, fit } = data.hotspots[name];
      for (const item of tools) use(name, item);
      const effects = tap(name);
      assert.equal(effects.find((effect) => effect.kind === 'openLock')?.lock, name);
      const submit = (value) => engine.dispatch({ type: 'submitLock', lock: name, value });
      assert.equal(submit(wrong[name] ?? 'sai')[0].ok, false);
      assert.equal(engine.state.flags[`done:${name}`], undefined);
      const answer = tryMoves(name);
      assert.equal(submit(answer)[0].ok, true);
      assert.deepEqual(submit(answer), []);
      if (fit) {
        assert.equal(engine.state.flags[`done:${name}`], undefined);
        combine(fit);
        use(name, fit);
      }
      assert.equal(engine.state.flags[`done:${name}`], name === 'D3' ? undefined : true);
    }
    assert.equal(engine.progress().done, 13);
    assert.equal(tap(ending).at(-1).kind, 'win');
    engine = reload();
    assert.equal(engine.state.flags[`ending:${ending}`], true);
    assert.deepEqual(engine.progress(), { done: 14, total: 14 });
    for (const id of Object.keys(data.endings)) assert.equal(tap(id)[0].kind, 'locked');
  });
}
