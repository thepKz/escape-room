import test from 'node:test';
import assert from 'node:assert/strict';
import { cases } from '../src/game1/game.js';
import { scoreFocus } from '../src/game1/focus.js';
import { createStore, restoreLibrary } from '../src/game1/store.js';
import { crossref, readGames } from '../src/shared/crossref.js';
import { route, steps } from './game1-route2.mjs';
import { route as firstRoute, settings } from './game1-route.mjs';

const island = cases['lam-dao'], shore = cases['bac-tay'];
const start = game => game.play(game.fresh(), {type:'start'});
const reload = state => shore.restore(JSON.parse(JSON.stringify(state)));

function originalSave(count) {
  let state = start(island);
  for (const [id,{point}] of island.points) {
    for (const action of point.actions) state = island.play(state,{type:'act',id,action});
  }
  for (const [name,{shift,...value}] of Object.entries(settings)) {
    if (shift != null) state = island.play(state,{type:'shift',value:shift});
    state = island.play(state,{type:'tune',name,value});
    state = island.play(state,{type:'check',name});
  }
  for (const {threads,answer} of firstRoute.slice(0,count)) {
    for (const value of threads) state = island.play(state,{type:'thread',value});
    for (const [name,value] of Object.entries(answer)) state = island.play(state,{type:'answer',name,value});
    state = island.play(state,{type:'submit'});
  }
  assert.equal(state.done,count);
  return island.play(state,{type:'note',id:'journal',value:'Góc trên có vết ghim.'});
}

test('Bậc Tây: tên bãi và hiệu đèn khớp giữa chứng cứ và mọi lựa chọn', () => {
  const row = island.points.get('D13.b').point.facts.landmarks;
  const map = shore.points.get('B12.b').point;
  assert.deepEqual(map.facts, row);
  assert.ok(map.text.includes(row[4]));
  const {fields} = shore.dossier.focuses.find(focus => focus.id === 'B3');
  for (const field of [fields.safe, fields.hazard]) {
    assert.deepEqual(field.options.toSorted(), Object.values(row).sort());
  }
  const signals = shore.points.get('B13.b').point;
  assert.equal(signals.facts['1–2–3'], 'Đèn thử');
  assert.ok(signals.text.includes('Đèn thử 1–2–3'));
  const [, ...options] = shore.dossier.overlays.pulse.controls.light;
  assert.deepEqual(options.sort(), Object.values(signals.facts).sort());
});

test('Bậc Tây: khôi phục mọi tiền tố, sáu phiếu, mười phép và 100 điểm', () => {
  let state = start(shore);
  for (const index of route.keys()) {
    for (const event of steps(shore,index)) {
      state = shore.play(state,event);
      const restored = reload(state);
      assert.deepEqual(restored,state);
      state = restored;
    }
    assert.equal(state.done,index+1);
    assert.equal(shore.grade(state,index).complete,true);
  }
  assert.equal(state.chills.length,3);
  assert.equal(Object.keys(state.proofs).length,10);
  assert.equal(shore.total(state),100);
  assert.ok(shore.ended(state));
  assert.equal(state.view.page,'report');
});

test('Ghim bừa 1.000 ván dù biết kết luận vẫn dưới 20', () => {
  const ids = [...shore.points.keys()];
  let seed = 19991114;
  function draw(items) {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return items[Math.floor(seed / 4294967296 * items.length)];
  }
  for (let trial=0; trial<1000; trial++) {
    let score = 0;
    for (const [index,focus] of shore.dossier.focuses.entries()) {
      const threads = Array.from({length:4}, () => [draw(ids),draw(shore.dossier.scoring.relations),draw(ids)]);
      score += scoreFocus(shore.dossier,focus.id,threads,route[index].answer).score;
    }
    assert(score < 20);
  }
});

test('Bốn suất, giờ đỏ và nhịp đọc sai đầu đều bị bác; sửa lại vẫn ký được', () => {
  let state = start(shore);
  const traps = {0:['crew',4], 1:['time','23:47'], 3:['code','2–3–1']};
  for (const index of route.keys()) {
    const events = [...steps(shore,index)];
    const submit = events.pop();
    const partial = events.filter(event => event.type !== 'check').reduce(shore.play,state);
    assert.equal(shore.play(partial,submit),partial);
    state = events.reduce(shore.play,state);
    if (traps[index]) {
      const [name,value] = traps[index];
      state = shore.play(state,{type:'answer',name,value});
      for (let attempt=0; attempt<3; attempt++) state = reload(shore.play(state,submit));
      assert.equal(state.done,index);
      assert.equal(shore.sheet(state).wait,20);
      state = shore.play(state,{type:'tick',value:20});
      state = shore.play(state,{type:'answer',name,value:route[index].answer[name]});
    }
    state = shore.play(state,submit);
    assert.equal(state.done,index+1);
  }
});

test('Di trú v2 dở và đủ; khoá theo chữ ký thật, lưu riêng, gộp 11, giữ liên kết meta', context => {
  const memory = new Map();
  globalThis.localStorage = { getItem:key => memory.get(key), setItem:(key,value) => memory.set(key,value), removeItem:key => memory.delete(key) };
  context.after(() => { delete globalThis.localStorage; });
  const key = 'matthat-lam:game1:state';
  const snapshot = () => JSON.parse(memory.get(key));
  const progress = () => JSON.parse(memory.get('matthat-lam:game1:progress'));
  const partial = originalSave(3);
  memory.set(key,JSON.stringify(partial));
  let store = createStore();
  assert.deepEqual(snapshot().cases['lam-dao'],partial);
  assert.equal(snapshot().version,3);
  assert.equal(store.select('bac-tay'),false);
  assert.equal(store.select('khac'),false);
  assert.equal(restoreLibrary({...snapshot(),active:'bac-tay'}).active,'lam-dao');
  assert.deepEqual(progress(),{done:3,total:11});
  const signed = originalSave(5);
  memory.set(key,JSON.stringify(signed));
  store = createStore();
  assert.equal(store.select('bac-tay'),true);
  assert.deepEqual(store.state,shore.fresh());
  store.send('start');
  store.send('note',{id:'journal',value:'Sổ tàu'});
  store.send('desk',{value:{scale:1,left:10,top:10,moved:{B02:{x:20,y:300}}}});
  for (const index of route.keys()) {
    for (const event of steps(shore,index)) store.send(event.type,event);
    const saved = store.state;
    store = createStore();
    assert.deepEqual(store.state,saved);
    assert.equal(store.active,'bac-tay');
    assert.deepEqual(progress(),{done:index+6,total:11});
  }
  assert.equal(crossref(readGames()).games[0].finished,true);
  assert.deepEqual(snapshot().cases['lam-dao'],signed);
  const full = snapshot();
  full.cases['bac-tay'].proofs.ticket.left = 8;
  assert.equal(restoreLibrary(full).states['bac-tay'].done,0);
  assert.deepEqual(restoreLibrary(full).states['lam-dao'],signed);
  store.select('lam-dao');
  assert.deepEqual(store.state,signed);
  store.select('bac-tay');
  store.clear();
  assert.deepEqual(store.state,shore.fresh());
  assert.deepEqual(progress(),{done:5,total:11});
  assert.deepEqual(snapshot().cases['lam-dao'],signed);
});
