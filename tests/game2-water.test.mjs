import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withWater as data } from '../data/game2/game2.js';
import { Game2Engine, STATE_VERSION } from '../src/game2/engine.js';

const base = { v: 1, flags: {}, scene: 'ham-may', inventory: [], seen: { 'ham-may': true }, counters: {}, hints: {} };
function migrate(saved) {
  const memory = new Map([['game2:state', saved], ['game2:drafts', { H1: [2,0,1] }]]);
  const storage = { load: key => structuredClone(memory.get(key)), save: (key, state) => memory.set(key, structuredClone(state)) };
  const reload = () => new Game2Engine(data, { storage });
  const game = reload();
  assert.equal(game.state.v, STATE_VERSION);
  assert.deepEqual(game.state, { ...saved, extensionVersion: data.extension.version });
  assert.deepEqual(storage.load('game2:state'), game.state);
  assert.deepEqual(storage.load('game2:drafts'), { H1: [2,0,1] });
  return { game, reload, storage };
}

test('Bản v1 còn dở, đã kết và chưa mở cửa phụ', () => {
  const { game } = migrate({ ...base, inventory:['moc-7'], counters:{ 'wrong:H1':2 }, hints:{ H1:2 } });
  assert.equal(game.dispatch({ type:'tap', hotspot:'len-ham-nuoc' })[0].kind, 'locked');
  for (const id of Object.keys(data.endings)) {
    const flags = Object.fromEntries(data.goals.filter(goal => !goal.optional).map(goal => [goal.done.flag, true]));
    const { game: won } = migrate({ ...base, scene:'buong-den', flags:{ ...flags, won:true, [`ending:${id}`]:true } });
    assert.deepEqual(won.progress(), { done:14, total:14 });
    assert.deepEqual(won.progress(true), { done:0, total:6 });
  }
});

test('Về giữa chừng, đổi thứ tự ghép, không phát lại vật đã tiêu', () => {
  const flags = { 'done:H1':true, 'done:H2':true, 'done:H3':true, 'done:H4':true };
  const { game, reload, storage } = migrate({ ...base, flags, inventory:['qua-go'] });
  const tap = hotspot => game.dispatch({ type:'tap', hotspot });
  tap('len-ham-nuoc');
  assert.equal(storage.load('game2:state').scene, 'ham-may');
  assert.equal(storage.load('game2:state').subscene, 'ham-nuoc');
  assert.equal(tap('W6')[0].kind, 'locked');
  tap('W1');
  tap('W2');
  game.dispatch({ type:'combine', a:'vong-da', b:'ong-cong' });
  tap('W1');
  tap('W2');
  tap('ve-may');
  assert.deepEqual(reload().state.inventory, ['qua-go','ong-kin']);
  tap('len-ham-nuoc');
  assert.equal(game.dispatch({ type:'use', hotspot:'W3', item:'ong-kin' }).at(-1).kind, 'openLock');
  assert.equal(reload().state.scene, 'ham-nuoc');
  assert.ok(reload().dispatch({ type:'submitLock', lock:'W3', value:'440' }).some(effect => effect.item === 'bau-noi'));
  assert.deepEqual(reload().state.inventory, ['qua-go','bau-noi']);
});
