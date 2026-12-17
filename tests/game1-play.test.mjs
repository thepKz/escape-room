import test from 'node:test';
import assert from 'node:assert/strict';
import { route, settings } from './game1-route.mjs';
import { scoreFocus } from '../src/game1/focus.js';
import { alignment, current, dossier, ended, fresh, grade, hintWait, ledger, nextAction,
  play, points, progress, restore, sheet, total } from '../src/game1/game.js';
import { createStore } from '../src/game1/store.js';

const resume = state => restore(JSON.parse(JSON.stringify(state)));
const start = () => play(fresh(), { type: 'start' });
const send = (state, type, value) => play(state, { type, value });
const ids = [...points.keys()];

function open(state, id) {
  let action;
  while ((action = nextAction(state, id))) {
    const next = play(state, { type: 'act', id, action });
    assert.notEqual(next, state, `${id} ${action}`);
    state = next;
  }
  return state;
}
function check(state, name) {
  const { shift, ...value } = settings[name];
  if (shift != null) state = send(state, 'shift', shift);
  state = play(state, { type: 'tune', name, value });
  state = play(state, { type: 'check', name });
  assert.ok(state.proofs[name], name);
  return state;
}
function fill(state, answer) {
  for (const [name, value] of Object.entries(answer)) state = play(state, { type: 'answer', name, value });
  return state;
}
function prepare(state) {
  const { threads, answer } = route[state.done];
  for (const name of current(state).overlays) {
    state = dossier.overlays[name].points.reduce(open, state);
    state = check(state, name);
  }
  for (const edge of threads) {
    state = open(open(state, edge[0]), edge[2]);
    state = send(state, 'thread', edge);
  }
  return fill(state, answer);
}

test('Khôi phục kiểm từng bước, dây và phiếu, kể cả khi báo đã ký', () => {
  const valid = prepare(start());
  const edge = valid.sheets[0].threads[1];
  assert.deepEqual(resume(valid), valid);
  for (const change of [
    raw => { raw.done = -1; }, raw => { raw.done = 6; }, raw => { raw.done = '1'; },
    raw => { raw.steps[edge[0]] = 99; }, raw => { raw.steps[edge[0]] = 0.5; },
    raw => { raw.steps.fake = 1; }, raw => { raw.opened.pop(); },
    raw => { raw.sheets[0].first = { missing:[{ field:'fake' }], answer:{} }; raw.sheets[0].errors = 1; },
    raw => { raw.sheets[0].first = {}; }, raw => { raw.sheets[0].wait = -1; },
    raw => { raw.sheets[0].threads[0] = ['D14.a','khớp',edge[0]]; },
    raw => { raw.sheets[0].threads[0] = edge; },
    raw => { raw.sheets[0].threads[0] = [...edge].reverse(); },
    raw => { raw.sheets[0].threads[0] = [edge[0], 'lạ', edge[2]]; },
    raw => { raw.sheets[0].threads[0] = [edge[0], 'bác', edge[0]]; },
    raw => { raw.sheets[0].threads.push(edge); raw.done = 1; },
    raw => { raw.sheets[2].threads.push(edge); },
  ]) {
    const raw = structuredClone(valid);
    change(raw);
    assert.deepEqual(resume(raw), fresh(), String(change));
  }
});

test('Không ghi tiếp ở 420 giây, vẫn đếm thời gian chờ; ghim là tập, cột có thứ tự', () => {
  const full = send(start(), 'tick', 420);
  assert.equal(send(full, 'tick', 1), full);
  assert.equal(send({ ...full, early:2 }, 'tick', 1).early, 1);
  const { expected, points:ids } = dossier.overlays.clocks;
  const state = send(ids.reduce(open, start()), 'shift', expected.shift);
  expected.pins = ids.slice(0, 2);
  try {
    for (const pins of [[ids[1],ids[0]], [ids[0],ids[0]], [ids[0]], ids]) {
      const tuned = play(state, { type:'tune', name:'clocks', value:{ pins } });
      const checked = play(tuned, { type:'check', name:'clocks' });
      assert.equal(!!resume(checked).proofs.clocks, pins[0] === ids[1]);
    }
  } finally { delete expected.pins; }
  const reversed = play(dossier.overlays.carbon.points.reduce(open, start()),
    { type:'tune', name:'carbon', value:{ mirror:true, columns:[8,5] } });
  assert.equal(play(reversed, { type:'check', name:'carbon' }), reversed);
});

test('Bot tối ưu: chỉ mở chứng cứ cần thiết, ký tuần tự, 100/100', () => {
  let state = start();
  for (const [index, focus] of dossier.focuses.entries()) {
    assert.equal(current(state), focus);
    state = prepare(state);
    assert.equal(grade(state).complete, true);
    const snapshot = structuredClone(state);
    const next = send(state, 'submit');
    assert.deepEqual(state, snapshot);
    state = resume(next);
    assert.deepEqual(progress(state), { done: index + 1, total: 5 });
    assert.equal(total(state), (index + 1) * 20);
  }
  assert.equal(total(state), 100);
  assert.equal(state.view.page, 'report');
  assert.ok(ended(state));
  assert.ok(state.opened.length < 38);
  assert.equal(Object.keys(state.proofs).length, 6);
});

test('Bot ghim bừa: 1000 ván, ngay cả khi biết câu trả lời, dưới 20 điểm', () => {
  const state = ids.reduce(open, start());
  let seed = 19991114, peak = 0;
  function pick(items) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return items[Math.floor(seed / 2 ** 32 * items.length)];
  }
  for (let run = 0; run < 1000; run++) {
    let sum = 0;
    for (const focus of dossier.focuses) {
      const threads = Array.from({ length: 4 }, () => [pick(ids), pick(dossier.scoring.relations), pick(ids)]);
      sum += scoreFocus(dossier, focus.id, threads, focus.answer).score;
    }
    peak = Math.max(peak, sum);
  }
  assert.ok(peak < 20, `Cao nhất: ${peak}`);
  assert.equal(total(state), 0);
  assert.equal(scoreFocus(dossier, 'F1', [...route[0].threads, ...route[1].threads], route[0].answer).score, 0);
  assert.equal(scoreFocus(dossier, 'F1', [...route[0].threads, ['D10.b', 'khớp', 'D09.a']], route[0].answer).score, 0);
});

test('Không ngõ cụt: mọi tiền tố thao tác, kể cả thử sai, đều nối tiếp được sau reload', () => {
  let state = start();
  for (const id of ids.toReversed()) {
    const { point } = points.get(id);
    for (const action of point.actions) {
      assert.equal(nextAction(state, id), action);
      assert.ok(!state.opened.includes(id));
      for (const other of Object.keys(dossier.actions).filter(item => item !== action)) {
        assert.equal(play(state, { type: 'act', id, action: other }), state);
      }
      state = resume(play(state, { type: 'act', id, action }));
    }
    assert.ok(state.opened.includes(id));
    assert.equal(open(state, id), state);
  }
  assert.equal(ledger(state).length, 38);
  assert.equal(ledger(state).find(item => item.id === 'D09.c').facts.time, '22:16');
  assert.deepEqual(state.chills.toSorted(), ['R1', 'R2', 'R3']);
  for (const name of Object.keys(dossier.overlays)) {
    const wrong = play(state, { type: 'tune', name, value: { mirror: false, columns: [1, 4], time: '00:00' } });
    assert.equal(play(wrong, { type: 'check', name }), wrong);
  }
  for (const { answer } of route) {
    state = prepare(state);
    state = send(state, 'remove', 0);
    assert.equal(send(state, 'submit'), state);
    const [from, relation, to] = route[state.done].threads[0];
    state = send(state, 'thread', [from, 'trước', to]);
    state = send(state, 'submit');
    assert.equal(grade(state).complete, false);
    state = send(send(state, 'remove', 3), 'thread', [from, relation, to]);
    state = fill(state, { [Object.keys(answer)[0]]: 'sai' });
    state = send(send(state, 'submit'), 'submit');
    assert.equal(sheet(state).wait, 20);
    state = resume(fill(state, answer));
    assert.equal(send(state, 'submit'), state);
    state = send(send(state, 'tick', 20), 'submit');
  }
  assert.equal(total(state), 100);
  assert.ok(ended(state));
});

test('Không được ký bằng bản chép, điểm đóng, dây đảo chiều, thiếu phép chồng hoặc phiếu trước', () => {
  const { threads, answer } = route[1];
  for (const context of [{ opened: [] }, { overlays: [] }, { signed: [] }]) {
    assert.ok(!scoreFocus(dossier, 'F2', threads, answer, context).complete);
  }
  assert.equal(scoreFocus(dossier, 'F2', threads.with(3, ['D11.b', 'trước', 'D12.b']), answer).score, 12);
  const copy = ['D02.a', 'khớp', 'D05.a'];
  const modified = structuredClone(dossier);
  modified.focuses[2].evidence[0] = [copy];
  assert.equal(scoreFocus(modified, 'F3', [copy], {}).score, 0);
  assert.equal(scoreFocus(dossier, 'F3', route[2].threads.with(2, ['D07.a', 'khớp', 'D08.b']), route[2].answer).score, 20);
  const locked = play(start(), { type: 'tune', name: 'carbon', value: settings.carbon });
  assert.equal(play(locked, { type: 'check', name: 'carbon' }), locked);
  assert.equal(send(locked, 'thread', threads[0]), locked);
  assert.equal(resume({ ...start(), done: 5 }).done, 0);
});

test('Thước dùng chung không tự hút, dấu ghim giữ nguyên khi dịch lại; ba rợn chỉ phát khi đủ cặp', () => {
  for (const moment of dossier.chills) {
    const [first, other] = moment.whenAll;
    const state = open(start(), other);
    assert.deepEqual(state.chills, []);
    const triggered = open(state, first);
    assert.deepEqual(triggered.chills, [moment.id]);
    assert.deepEqual(resume(triggered), triggered);
  }
  let state = dossier.overlays.clocks.points.reduce(open, start());
  for (let value = -10; value <= 10; value++) {
    state = send(state, 'shift', value);
    const attempt = play(state, { type: 'check', name: 'clocks' });
    assert.equal(!!attempt.proofs.clocks, value === -4);
  }
  const saved = resume(send(check(state, 'clocks'), 'shift', 11));
  assert.equal(saved.shift, 10);
  assert.equal(alignment(saved, 'call').shift, 10);
  assert.equal(saved.proofs.clocks.shift, -4);
});

test('Gợi ý có chờ, có phí; ba bậc mỗi phiếu vẫn tới báo cáo 70/100', () => {
  let state = send(start(), 'tick', 120);
  assert.equal(hintWait(state), 0);
  state = open(state, 'D01.a');
  assert.equal(hintWait(state), 120);
  for (const focus of dossier.focuses) {
    state = send(state, 'request');
    assert.equal(hintWait(state), 20);
    assert.equal(send(state, 'hint'), state);
    state = send(send(state, 'tick', 20), 'hint');
    for (const threshold of [240, 420]) {
      state = send(state, 'tick', threshold - state.idle);
      state = send(state, 'hint');
    }
    assert.equal(sheet(state).hints, focus.hints.length);
    assert.equal(send(state, 'hint'), state);
    state = send(prepare(state), 'submit');
  }
  assert.equal(total(state), 70);
  assert.ok(ended(state));
});

test('Lưu/khôi phục qua storage thật với bộ nhớ giả: lớp dở, ghim, chữ, phiếu, xoá riêng game', context => {
  const memory = new Map();
  globalThis.localStorage = { getItem: key => memory.get(key), setItem: (key, value) => memory.set(key, value), removeItem: key => memory.delete(key) };
  context.after(() => { delete globalThis.localStorage; });
  let store = createStore();
  store.send('start');
  store.send('quiet', { value: true });
  store.send('act', { id: 'D10.b', action: 'tear' });
  store.send('note', { id: 'D10', value: 'Thử soi than' });
  store.send('desk', { value: { scale: .7, left: 2, top: 10 } });
  store.send('tune', { name: 'carbon', value: { mirror: true } });
  store.send('view', { value: { page: 'reader', doc: 'D10', face: 'page' } });
  const previous = store.state;
  store = createStore();
  assert.deepEqual(store.state, previous);
  assert.equal(nextAction(store.state, 'D10.b'), 'uv');
  const key = 'matthat-lam:game1:state';
  const complete = send(prepare(store.state), 'submit');
  memory.set(key, JSON.stringify(complete));
  store = createStore();
  assert.deepEqual(store.state, complete);
  assert.deepEqual(JSON.parse(memory.get('matthat-lam:game1:progress')), { done: 1, total: 11 });
  memory.set('another', 'ok');
  store.clear();
  assert.deepEqual(createStore().state, { ...fresh(), quiet: true });
  assert.equal(memory.get('another'), 'ok');
  assert.deepEqual(restore({ v: 999 }), fresh());
});
