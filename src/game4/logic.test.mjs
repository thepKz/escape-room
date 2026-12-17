import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Game4Engine, STATE_VERSION, analyzeGraph, checkAnswer, derive, stampKey } from './logic.js';

const data = JSON.parse(readFileSync(new URL('../../data/game4/frames.json', import.meta.url), 'utf8'));
const L = (id) => data.levels.find((l) => l.id === id);

function fakeStorage() {
  const m = new Map();
  return {
    m,
    load: (k, f) => (m.has(k) ? JSON.parse(m.get(k)) : f),
    save: (k, v) => { m.set(k, JSON.stringify(v)); },
    reset: (k) => { m.delete(k); },
  };
}

const answer = (e, id, value = L(id).answer.value) => e.dispatch({ type: 'answer', level: id, value });
const solve = (e, ids) => ids.flatMap((id) => answer(e, id));

function solveAll(e) {
  const out = [];
  for (let guard = 0; guard < 50 && e.progress().done < e.progress().total; guard++) {
    const st = e.state;
    const next = data.levels.find((l) => l.answer && st.unlocked.includes(l.id) && !st.done.includes(l.id));
    e.dispatch({ type: 'goto', level: next.id });
    for (const f of next.frames || []) e.dispatch({ type: 'openFrame', frame: f });
    e.dispatch({ type: 'tool', tool: 'stampReader', frame: next.frames?.[0] });
    out.push(...answer(e, next.id));
  }
  return out;
}

const subsets = (a) => a.reduceRight((acc, x) => acc.flatMap((s) => [s, [x, ...s]]), [[]]);
const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));

test('đồ thị: không vòng, không màn nào khoá vĩnh viễn', () => {
  const g = analyzeGraph(data.levels);
  assert.equal(g.ok, true);
  assert.deepEqual(g.locked, []);
  assert.equal(g.order.length, 12);
  assert.equal(g.order[0], 'M1');
  assert.deepEqual([...L('M12').needs].sort(), ['M2', 'M5', 'M8', 'M9', 'M10', 'M11'].sort());
  const cyc = [
    { id: 'A', needs: ['B'], answer: { type: 'choice', value: 1 } },
    { id: 'B', needs: ['A'], answer: { type: 'choice', value: 1 } },
  ];
  assert.equal(analyzeGraph(cyc).ok, false);
  assert.throws(() => new Game4Engine({ ...data, levels: cyc }, { storage: fakeStorage() }));
});

test('có chuỗi event giải toàn bộ màn tới win', () => {
  const e = new Game4Engine(data, { storage: fakeStorage() });
  const fx = solveAll(e);
  assert.deepEqual(e.progress(), { done: 12, total: 12 });
  assert.equal(fx.filter((x) => x.kind === 'levelDone').length, 12);
  assert.equal(fx.filter((x) => x.kind === 'win').length, 1);
  assert.equal(fx.at(-1).kind, 'win');
  assert.equal(fx.at(-1).endings.length, 2);
  assert.equal(e.state.flags.won, true);
  assert.ok(e.state.score > 0);
  assert.equal(e.state.unlocked.length, 12);
});

test('mỗi màn mở khoá đúng lúc: unlock effect khớp đồ thị', () => {
  const e = new Game4Engine(data, { storage: fakeStorage() });
  assert.deepEqual(e.state.unlocked, ['M1']);
  const fx = answer(e, 'M1');
  const un = fx.filter((x) => x.kind === 'unlock').map((x) => x.level).sort();
  assert.deepEqual(un, ['M2', 'M3', 'M6']);
});

test('đáp án sai không mở khoá và không lộ đáp án', () => {
  const e = new Game4Engine(data, { storage: fakeStorage() });
  // màn khoá: đáp án đúng cũng bị từ chối
  const locked = answer(e, 'M2');
  assert.deepEqual(locked.map((x) => x.kind), ['say']);
  assert.equal(e.state.answers.M2, undefined);
  // sai ở M1 (bẫy quên ngày 15)
  const bad = answer(e, 'M1', ['F17', 'F01', 'F04', 'F10', 'F11']);
  assert.ok(bad.every((x) => x.kind === 'say'));
  assert.equal(e.state.wrong.M1, 1);
  assert.deepEqual(e.state.unlocked, ['M1']);
  assert.equal(JSON.stringify(bad).includes('F01'), false);
  answer(e, 'M1', ['F01']);
  assert.equal(e.state.wrong.M1, 2);
  assert.equal(e.progress().done, 0);
  // M5: mốc sai bị từ chối đúng lý do, chưa xong
  solve(e, ['M1', 'M2', 'M3', 'M4']);
  const m5 = answer(e, 'M5', { anchors: ['cot_cua', 'thung_giay', 'ghe'], mark: 'd_chuong' });
  assert.ok(m5.some((x) => x.text === L('M5').anchors.find((a) => a.id === 'ghe').reject));
  assert.ok(m5.some((x) => x.text === L('M5').diffs.find((d) => d.id === 'd_chuong').explain));
  assert.ok(m5.every((x) => x.kind === 'say'));
  assert.equal(e.state.done.includes('M5'), false);
  assert.equal(e.state.unlocked.includes('M10'), false);
});

test('chuỗi đúng: đúng một ứng viên cho mỗi màn có ứng viên liệt kê được', () => {
  const count = (lv, cands) => cands.filter((c) => checkAnswer(lv, c)).length;
  // M1: mọi hoán vị
  const m1 = L('M1');
  assert.equal(count(m1, perms(m1.frames)), 1);
  const byId = new Map(data.frames.map((f) => [f.id, f]));
  const inc = perms(m1.frames).filter((p) => p.every((f, i) => i === 0 || stampKey(byId.get(f).stamp) > stampKey(byId.get(p[i - 1]).stamp)));
  assert.equal(inc.length, 1);
  assert.deepEqual(inc[0], m1.answer.value);
  // M3, M7: mọi tập con
  for (const id of ['M3', 'M7']) assert.equal(count(L(id), subsets(L(id).frames)), 1, id);
  // M4: mỗi dải
  const m4 = L('M4');
  assert.equal(count(m4, m4.strips.map((s) => s.sec)), 1);
  // M5: mọi tập mốc x mọi vệt
  const m5 = L('M5');
  const c5 = subsets(m5.anchors.map((a) => a.id)).flatMap((an) => m5.diffs.map((d) => ({ anchors: an, mark: d.id })));
  assert.equal(count(m5, c5), 1);
  // M6: mọi tấm
  const m6 = L('M6');
  assert.equal(count(m6, m6.plates.map((p) => p.id)), 1);
  // suy từ dữ liệu thô khớp đáp án
  for (const id of ['M1', 'M4', 'M5', 'M6']) {
    const d = derive(L(id), data);
    assert.ok(d !== null, id);
    assert.equal(checkAnswer(L(id), d), true, id);
  }
});

test('dấu in - 4 phút = giờ tháp ở 5/5 khung key', () => {
  const keys = data.frames.filter((f) => f.kind === 'key');
  assert.equal(keys.length, 5);
  for (const f of keys) {
    const [h, m] = f.stamp.time.split(':').map(Number);
    const t = (h * 60 + m - data.meta.stampOffsetMin + 1440) % 1440;
    assert.equal(`${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`, f.towerTime);
  }
});

test('gợi ý chỉ tiến 0..3', () => {
  const e = new Game4Engine(data, { storage: fakeStorage() });
  const out = [];
  for (let i = 0; i < 6; i++) out.push(...e.dispatch({ type: 'hint', level: 'M1' }));
  const hints = out.filter((x) => x.kind === 'hint');
  assert.deepEqual(hints.map((h) => h.n), [1, 2, 3]);
  assert.deepEqual(hints.map((h) => h.text), L('M1').hints);
  assert.equal(e.state.hints.M1, 3);
  assert.equal(out.slice(3).every((x) => x.kind === 'say'), true);
  // màn khoá: không tiến
  assert.equal(e.dispatch({ type: 'hint', level: 'M2' })[0].kind, 'say');
  assert.equal(e.state.hints.M2, undefined);
  // màn stub: có gợi ý chung
  solve(e, ['M1']);
  const h2 = [0, 1, 2].map(() => e.dispatch({ type: 'hint', level: 'M2' })[0]);
  assert.ok(h2.every((h) => h.kind === 'hint' && typeof h.text === 'string' && h.text.length > 0));
  // gợi ý trừ điểm
  const e2 = new Game4Engine(data, { storage: fakeStorage() });
  answer(e2, 'M1');
  const s0 = e2.state.score;
  const e3 = new Game4Engine(data, { storage: fakeStorage() });
  e3.dispatch({ type: 'hint', level: 'M1' });
  answer(e3, 'M1');
  assert.ok(e3.state.score < s0);
});

test('lưu và khôi phục', () => {
  const st = fakeStorage();
  const e1 = new Game4Engine(data, { storage: st });
  e1.dispatch({ type: 'openFrame', frame: 'F01' });
  e1.dispatch({ type: 'tool', tool: 'negative', frame: 'F01' });
  e1.dispatch({ type: 'hint', level: 'M1' });
  solve(e1, ['M1', 'M2']);
  assert.deepEqual(st.load('game4:progress'), { done: 2, total: 12 });
  assert.equal(st.load('game4:state').version, STATE_VERSION);
  const e2 = new Game4Engine(data, { storage: st });
  assert.deepEqual(e2.state, e1.state);
  assert.deepEqual(e2.progress(), { done: 2, total: 12 });
  // tiếp tục giải tới win sau khi khôi phục
  const fx = solveAll(e2);
  assert.equal(fx.at(-1).kind, 'win');
});

test('khôi phục chịu được dữ liệu hỏng hoặc sai version', () => {
  const mk = (raw) => { const st = fakeStorage(); st.save('game4:state', raw); return new Game4Engine(data, { storage: st }); };
  assert.equal(mk({ version: STATE_VERSION + 1, answers: { M1: { value: L('M1').answer.value, ok: true } } }).progress().done, 0);
  assert.equal(mk('rác').progress().done, 0);
  // làm giả: M5 xong khi chưa mở khoá
  assert.equal(mk({ version: STATE_VERSION, answers: { M5: { value: L('M5').answer.value, ok: true } } }).progress().done, 0);
  // làm giả: ok true nhưng giá trị sai
  assert.equal(mk({ version: STATE_VERSION, answers: { M1: { value: ['F01'], ok: true } } }).progress().done, 0);
  // gợi ý ngoài khoảng bị kẹp
  assert.equal(mk({ version: STATE_VERSION, hints: { M1: 99 } }).state.hints.M1, 3);
});

test('reset xoá khoá lưu', () => {
  const st = fakeStorage();
  const e = new Game4Engine(data, { storage: st });
  solve(e, ['M1']);
  e.reset();
  assert.equal(st.load('game4:state', null), null);
  assert.deepEqual(st.load('game4:progress'), { done: 0, total: 12 });
  assert.deepEqual(e.state.unlocked, ['M1']);
  assert.equal(e.state.score, 0);
});

test('khoảnh khắc rợn: chỉ một lần, cần màn mở khoá, có biến thể yên tĩnh', () => {
  const e = new Game4Engine(data, { storage: fakeStorage() });
  const neg = { type: 'tool', tool: 'negative', frame: 'F11', args: { zoom: 2 } };
  assert.equal(e.dispatch(neg).some((x) => x.kind === 'chill'), false); // M3 còn khoá
  solve(e, ['M1']);
  const c = e.dispatch(neg).find((x) => x.kind === 'chill');
  assert.equal(c.id, 'S2');
  assert.equal(c.quiet, false);
  assert.equal(e.dispatch(neg).some((x) => x.kind === 'chill'), false);
  solve(e, ['M2', 'M3', 'M4']);
  const q = e.dispatch({ type: 'tool', tool: 'redlight', frame: 'F12', args: { reducedMotion: true } });
  assert.equal(q.find((x) => x.kind === 'chill').quiet, true);
  assert.ok(q.some((x) => x.kind === 'reveal' && x.what === 'pinhole'));
  const s1 = e.dispatch({ type: 'tool', tool: 'testStrip', frame: 'F11', args: { sec: 16 } });
  assert.equal(s1.find((x) => x.kind === 'chill').id, 'S1');
  assert.ok(s1.some((x) => x.kind === 'reveal' && x.what === 'strip' && x.clip === 0.38));
});

test('stampReader: khung key đọc được, khung nền lem, không lộ giờ tháp', () => {
  const e = new Game4Engine(data, { storage: fakeStorage() });
  const k = e.dispatch({ type: 'tool', tool: 'stampReader', frame: 'F17' });
  assert.deepEqual(k[0], { kind: 'reveal', what: 'stamp', frame: 'F17', date: '15.11.99', time: '00:40' });
  assert.equal(JSON.stringify(k).includes('00:36'), false);
  assert.equal(e.dispatch({ type: 'tool', tool: 'stampReader', frame: 'F02' })[0].kind, 'say');
});

test('event không hợp lệ không làm hỏng trạng thái', () => {
  const e = new Game4Engine(data, { storage: fakeStorage() });
  const before = JSON.stringify(e.state);
  for (const ev of [null, 5, {}, { type: 'x' }, { type: 'openFrame', frame: 'F99' }, { type: 'tool', tool: 'zzz' },
    { type: 'tool', tool: 'zoom', frame: 'F99' }, { type: 'answer', level: 'M99' }, { type: 'hint', level: 'M99' }, { type: 'goto', level: 'M99' }]) {
    const fx = e.dispatch(ev);
    assert.ok(fx.every((x) => x.kind === 'say'));
  }
  assert.equal(JSON.stringify(e.state), before);
  assert.equal(e.dispatch({ type: 'goto', level: 'M12' })[0].kind, 'say');
  assert.equal(e.state.current, 'M1');
});
