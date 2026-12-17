import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, play, nextAction, current, dossier, ended, restore as restoreCase } from '../src/game1/game.js';
import { route, settings } from './game1-route.mjs';
import lighthouse from '../data/game2/game2.js';
import { Game2Engine } from '../src/game2/engine.js';
import puzzles from '../data/game3/puzzles.json' with { type: 'json' };
import { restore as restoreRadio } from '../src/game3/session.js';
import frames from '../data/game4/frames.json' with { type: 'json' };
import { Game4Engine } from '../src/game4/logic.js';
import charts from '../data/game5/charts.json' with { type: 'json' };
import { Game5Engine } from '../src/game5/logic.js';
import { PLAN } from './game5-route.mjs';

function memory() {
  const cache = new Map();
  return { storage: {
    save: (key, value) => cache.set(key, structuredClone(value)),
    load: (key, fallback) => structuredClone(cache.get(key) ?? fallback),
  } };
}

test('G1 · mở chứng cứ, kiểm lớp, nối chỉ và ký đủ năm trọng điểm', () => {
  let state = fresh();
  function send(type, fields = {}) { state = play(state, { type, ...fields }); }
  function inspect(id) {
    let action;
    while ((action = nextAction(state,id))) {
      const previous = state;
      send('act', { id,action });
      assert.notEqual(state,previous,id);
    }
  }
  send('start');
  for (const { threads,answer } of route) {
    for (const name of current(state).overlays) {
      dossier.overlays[name].points.forEach(inspect);
      const { shift, ...value } = settings[name];
      if (shift != null) send('shift', { value:shift });
      send('tune',{ name,value });
      send('check',{ name });
    }
    for (const edge of threads) {
      inspect(edge[0]); inspect(edge[2]);
      send('thread',{ value:edge });
    }
    for (const [name,value] of Object.entries(answer)) send('answer',{ name,value });
    send('submit');
    state = restoreCase(structuredClone(state));
  }
  assert.ok(ended(state));
  assert.equal(state.view.page,'report');
});

test('G2 · bốn tầng, mười bốn chốt, thoát bằng cửa thật', () => {
  const io = memory();
  const engine = new Game2Engine(lighthouse,io);
  const tap = hotspot => engine.dispatch({type:'tap',hotspot});
  const combine = result => {
    const recipe = lighthouse.combine.find(entry => entry.result === result);
    engine.dispatch({type:'combine',a:recipe.a,b:recipe.b});
  };
  for (const lock of ['H1','H2','H3','H4','len-thang-xoan','S2','S1','S3','len-phong-nhat-ky','N2','N1','N3','N4','len-buong-den','D2','D1','D3']) {
    if (lock.startsWith('len-')) { assert.equal(tap(lock)[0].kind,'gotoScene'); continue; }
    if (lock === 'H3') combine('but');
    if (lock === 'D3') combine('cap-lay');
    const {tools,fit} = lighthouse.hotspots[lock];
    const use = item => engine.dispatch({type:'use',hotspot:lock,item});
    tools.forEach(use);
    assert.ok(tap(lock).some(effect => effect.lock === lock));
    assert.ok(engine.dispatch({type:'submitLock',lock,value:lighthouse.locks[lock].answer})[0].ok);
    if (fit) { combine(fit); use(fit); }
  }
  assert.equal(tap('khan-xo').at(-1).kind,'win');
  assert.ok(new Game2Engine(lighthouse,io).state.flags.won);
});

test('G3 · đủ chín trạm, quyết định phát tin, phục hồi màn kết', () => {
  const game = restoreRadio(puzzles,null);
  for (const number of '124375689') {
    const id = `T${number}`;
    assert.ok(game.visit(id));
    assert.equal(game.submit(id,structuredClone(game.index.get(id).answer)),'');
  }
  assert.ok(game.visit('decision'));
  assert.ok(game.choose('air'));
  assert.equal(restoreRadio(puzzles,structuredClone(game.state)).state.current,'ending');
});

test('G4 · theo thứ tự mở khoá cuộn phim, hiện hai lựa chọn kết', () => {
  const io = memory();
  const game = new Game4Engine(frames,io);
  const wins = [];
  for (let count=0; count<game.progress().total; count++) {
    const next = frames.levels.find(level => level.answer && game.state.unlocked.includes(level.id) && !game.state.done.includes(level.id));
    assert.ok(next);
    game.dispatch({type:'goto',level:next.id});
    for (const frame of next.frames || []) game.dispatch({type:'openFrame',frame});
    const events = game.dispatch({type:'answer',level:next.id,value:structuredClone(next.answer.value)});
    wins.push(...events.filter(event => event.kind === 'win'));
  }
  assert.equal(wins.length,1);
  assert.equal(wins[0].endings.length,2);
  assert.ok(new Game4Engine(frames,io).state.flags.won);
});

test('G5 · dựng các chặng, nộp mười hai phiếu và xem kết', () => {
  const io = memory();
  const game = new Game5Engine(charts,io);
  const wins = [];
  for (const [id,{ plots = [], values }] of PLAN) {
    assert.ok(game.isUnlocked(id));
    for (const plot of plots) game.dispatch({type:'plotLeg',id,...plot});
    const events = game.dispatch({type:'answer',id,values});
    assert.ok(events.some(event => event.kind === 'levelDone'),id);
    wins.push(...events.filter(event => event.kind === 'win'));
  }
  assert.equal(wins.length,1);
  assert.ok(new Game5Engine(charts,io).state.won);
});
