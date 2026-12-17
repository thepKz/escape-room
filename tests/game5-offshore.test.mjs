import assert from 'node:assert/strict';
import test from 'node:test';
import { Campaign } from '../src/game4/campaign.js';
import { Game5Engine } from '../src/game5/logic.js';
import { checkOffshore, logbook, measureRoutes, offshoreCandidates, sight } from '../src/game5/offshore.js';
import { crossref, readGames } from '../src/shared/crossref.js';
import first from '../data/game5/charts.json' with { type:'json' };
import book from '../data/game5/offshore.json' with { type:'json' };
import { validateOffshore } from '../data/game5/scripts/validate-offshore.mjs';
import { PLAN } from './game5-route.mjs';
import { route } from './game5-offshore-route.mjs';

function setup() {
  const records = new Map();
  const storage = {
    load:key => structuredClone(records.get(key)),
    save:(key,value) => records.set(key,structuredClone(value)),
    reset:key => records.delete(key),
  };
  const reload = () => new Campaign('game5', Game5Engine, first, book, checkOffshore, storage);
  return { records, storage, reload };
}

function solve(engine, [id, { plots = [], values }]) {
  for (const plot of plots) engine.dispatch({ type:'plotLeg', id, ...plot });
  const events = engine.dispatch({ type:'answer', id, values });
  assert.ok(events.some(event => event.kind === 'levelDone'), id);
}

test('Di trú hải đồ dở: giữ số đo, gợi ý, không nhận cờ thắng giả; chơi lại xoá cả hai', () => {
  const { records, storage, reload } = setup();
  const old = new Game5Engine(first, { storage });
  for (const entry of PLAN.slice(0,6)) solve(old, entry);
  old.dispatch({ type:'openChart', n:7 });
  old.dispatch({ type:'hint', n:7 });
  const save = records.get('game5:state');
  assert.equal(save.version,1);
  save.won = true;
  save.campaign = { version:2, active:'second', solved:route };
  const game = reload();
  assert.equal(game.first.state.current, 'G5-07');
  assert.equal(game.first.state.hints['G5-07'], 1);
  assert.deepEqual(game.first.state.plots, save.plots);
  assert.equal(game.switchTo('second'), false);
  assert.equal(game.submit(), false);
  assert.deepEqual(records.get('game5:progress'), { done:6, total:22 });
  for (const entry of PLAN.slice(6)) solve(game.first, entry);
  assert.ok(game.switchTo('second'));
  assert.ok(game.edit('heading','001'));
  game.first.reset();
  assert.equal(reload().unlocked, false);
  assert.deepEqual(reload().values, {});
  assert.deepEqual(records.get('game5:progress'), { done:0, total:22 });
});

test('Bot trạm bờ: đủ v1, tải từng ô, giữ bản nháp qua hai hải đồ, kiểm lại sổ hỏng và meta', () => {
  const { records, storage, reload } = setup();
  const old = new Game5Engine(first, { storage });
  for (const entry of PLAN) solve(old, entry);
  assert.ok(!records.get('game5:state').campaign);
  let game = reload();
  assert.equal(records.get('game5:state').campaign.version, 2);
  assert.deepEqual(game.progress(), { done:12, total:22 });
  assert.ok(game.switchTo('second'));
  for (const [index, record] of route.entries()) {
    assert.ok(game.go(index));
    assert.equal(game.go(index + 1), false);
    assert.equal(game.edit('bogus','1'), false);
    assert.deepEqual([game.hint(),game.hint(),game.hint(),game.hint()], [true,true,true,false]);
    assert.equal(game.submit(), false);
    for (const [key,value] of Object.entries(record)) {
      assert.ok(game.edit(key,String(value)));
      game = reload();
      assert.equal(game.values[key], String(value));
      assert.equal(game.state.hints[game.level.id], 3);
      assert.equal(game.state.mistakes[game.level.id], 1);
    }
    assert.ok(game.switchTo('first'));
    assert.equal(game.submit(), false);
    game = reload();
    assert.ok(game.switchTo('second'));
    assert.ok(game.submit(), game.level.id);
    assert.equal(game.submit(), false);
    assert.deepEqual(records.get('game5:progress'), { done:13 + index, total:22 });
  }
  assert.ok(reload().complete);
  assert.ok(crossref(readGames(storage.load)).games[4].finished);
  const damaged = records.get('game5:state').campaign;
  damaged.solved[4].via = 'A';
  damaged.index = 99;
  const fixed = reload();
  assert.equal(fixed.level.id, 'H5');
  assert.deepEqual(fixed.progress(), { done:16, total:22 });
  assert.deepEqual(fixed.values, {});
});

test('Chỉ nhận số nguyên gần nhất, không coi giờ cùng ngày, bác tuyến sai và mọi ô lân cận', () => {
  for (const [index, answer] of route.entries()) {
    const level = book.levels[index];
    const check = values => checkOffshore(level, values, first, book);
    assert.ok(check(answer), level.id);
    for (const [key,value] of Object.entries(answer)) {
      const alternatives = typeof value === 'string' ? ['E', 'D'] : [value - 1, value + 1, value + 0.01];
      for (const bad of alternatives) assert.equal(check({ ...answer, [key]:bad }), false, `${level.id}/${key}`);
    }
    assert.equal(check({ ...answer, bogus:true }), false);
  }
  assert.ok(checkOffshore(book.levels[0], { ...route[0], heading:'001' }, first, book));
  assert.equal(checkOffshore(book.levels[8], { ...route[8], elapsed:536 }, first, book), false);
  const shifted = structuredClone(first);
  shifted.constants.variation_deg_E++;
  assert.equal(checkOffshore(book.levels[0], route[0], shifted, book), false);
  const half = structuredClone(book);
  half.levels[1].east = 80.25;
  for (const run of [481,482]) assert.equal(checkOffshore(half.levels[1], { run, west:2040-run, north:380 }, first, half), false);
  assert.throws(() => validateOffshore(first,half), /nghiệm nguyên H2/);
});

test('Hình học: loại tia ngược và song song; dòng thay đổi phải dời điểm tàu', () => {
  const { by, pointB, pointC } = logbook(first, book);
  assert.deepEqual(pointB, [-1560,380]);
  assert.deepEqual(pointC, [-1200,300]);
  assert.equal(sight(by('fix'),135,135),null);
  assert.equal(sight(by('fix'),315,90),null);
  const changed = structuredClone(book);
  changed.levels[1].current[0] *= -1;
  assert.equal(checkOffshore(changed.levels[1], route[1], first, changed), false);
  assert.equal(checkOffshore(changed.levels[2], route[2], first, changed), false);
  changed.levels[7].current = changed.levels[7].speed;
  assert.deepEqual(offshoreCandidates(changed.levels[7],first,changed), []);
});

test('Ngả chạm góc và 99,50 m bị loại; đợi đủ triều đổi ngả; đồng hạng làm hỏng dữ liệu', () => {
  const log = logbook(first, book);
  const zone = measureRoutes(log.by('zone'),log);
  assert.deepEqual(zone.map(route => route.legal), [false,false,true,true]);
  const detour = measureRoutes(log.by('detour'),log);
  assert.deepEqual(detour.map(route => route.legal), [true,true,false,false]);
  assert.equal(Math.round(detour[2].clear),100);
  assert.ok(detour[2].clear < 100);
  const later = structuredClone(book);
  later.levels[5].arrival = '22:35';
  assert.equal(offshoreCandidates(later.levels[6], first, later)[0].via, 'D');
  const tie = structuredClone(book);
  tie.levels[4].via.D = tie.levels[4].via.C;
  assert.equal(checkOffshore(tie.levels[4],route[4],first,tie), false);
  assert.throws(() => validateOffshore(first,tie), /Nghiệm H5/);
});
