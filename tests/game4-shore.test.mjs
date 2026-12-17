import assert from 'node:assert/strict';
import test from 'node:test';
import { Campaign } from '../src/game4/campaign.js';
import { Game4Engine, derive } from '../src/game4/logic.js';
import { checkShore } from '../src/game4/shore.js';
import { crossref, readGames } from '../src/shared/crossref.js';
import first from '../data/game4/frames.json' with { type:'json' };
import reel from '../data/game4/shore.json' with { type:'json' };
import { validateShore } from '../data/game4/scripts/validate-shore.mjs';
import { route } from './game4-shore-route.mjs';

function setup() {
  const records = new Map();
  const storage = { load:key => structuredClone(records.get(key)), save:(key,value) => records.set(key, structuredClone(value)), reset:key => records.delete(key) };
  const reload = () => new Campaign('game4', Game4Engine, first, reel, checkShore, storage);
  return { records, storage, reload };
}

const solve = (engine, level) => engine.dispatch({ type:'answer', level:level.id, value:derive(level, first) });

test('Cuộn hai: di trú v1 đang chơi, không mở bằng cờ thắng, khoá lại khi xoá', () => {
  const { storage, reload, records } = setup();
  const old = new Game4Engine(first, { storage });
  solve(old, first.levels[0]);
  old.dispatch({ type:'hint', level:'M2' });
  const forged = records.get('game4:state');
  forged.flags.won = true;
  forged.campaign = { version:2, active:'second', solved:route };
  const game = reload();
  assert.equal(game.first.state.hints.M2, 1);
  assert.deepEqual(game.progress(), { done:1, total:22 });
  assert.equal(game.switchTo('second'), false);
  assert.equal(game.submit(), false);
  for (const level of first.levels.slice(1)) solve(game.first, level);
  assert.ok(game.switchTo('second'));
  assert.ok(game.edit('shift','4'));
  game.first.reset();
  assert.equal(reload().unlocked, false);
  assert.deepEqual(records.get('game4:progress'), { done:0,total:22 });
});

test('Bot cuộn hai: v1 đủ, hai kết, tải từng ô, chặn nhảy màn và cắt từ bản ghi sai', () => {
  const { storage, reload, records } = setup();
  const old = new Game4Engine(first, { storage });
  for (const level of first.levels) solve(old, level);
  old.dispatch({type:'ending', id:'B'});
  let game = reload();
  assert.equal(game.first.state.ending, 'B');
  game.first.dispatch({type:'ending', id:'A'});
  assert.ok(game.switchTo('second'));
  for (const [index, answer] of route.entries()) {
    assert.ok(game.go(index));
    assert.equal(game.go(index + 1), false);
    assert.deepEqual([game.hint(),game.hint(),game.hint(),game.hint()], [true,true,true,false]);
    assert.equal(game.submit(), false);
    for (const [key,value] of Object.entries(answer)) {
      assert.ok(game.edit(key,String(value)));
      game = reload();
      assert.equal(game.values[key], String(value));
    }
    assert.ok(game.submit(), game.level.id);
    assert.equal(game.submit(), false);
    assert.equal(reload().reviewing, true);
  }
  assert.equal(reload().first.state.ending, 'A');
  assert.deepEqual(records.get('game4:progress'), { done:22, total:22 });
  assert.ok(crossref(readGames(storage.load)).games[3].finished);
  records.get('game4:state').campaign.solved[3].dx = '1';
  assert.equal(reload().state.solved.length, 3);
  records.get('game4:state').answers.M1.value = [];
  assert.equal(reload().state.active, 'first');
  assert.equal(reload().state.solved.length, 0);
});

test('Bản in sai, hai mức phơi cùng đạt hoặc phiếu giả thứ hai làm hỏng nghiệm', () => {
  for (const mutate of [book => book.levels[0].shore[0] = '23:27', book => book.levels[4].max = 25,
    book => book.levels[7].rows.D[2] = 0, book => book.levels[5].gaps[0] = 6]) {
    const book = structuredClone(reel);
    mutate(book);
    assert.throws(() => validateShore(book,first));
  }
  for (const [index,answer] of route.entries()) {
    for (const key of Object.keys(answer)) {
      assert.equal(checkShore(reel.levels[index], { ...answer, [key]:'999' }, first, reel), false);
    }
  }
});
