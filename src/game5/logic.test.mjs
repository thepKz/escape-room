import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from './geo.js';
import { Game5Engine } from './logic.js';

const data = JSON.parse(readFileSync(new URL('../../data/game5/charts.json', import.meta.url), 'utf8'));
const ch = data.charts[0];
const P = ch.points;
const F = ch.fixes;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} ${a} != ${b} ±${tol}`);

function memStorage() {
  const m = new Map();
  return {
    m,
    load: (k, f) => (m.has(k) ? JSON.parse(m.get(k)) : f),
    save: (k, v) => m.set(k, JSON.stringify(v)),
  };
}

test('geo: bearing, distance, project', () => {
  near(G.bearing(P.S, P.T), 52.1, 0.1);
  near(G.distance(P.S, P.T), 114.0, 0.1);
  near(G.bearing([0, 0], [0, 10]), 0, 1e-9);
  near(G.bearing([0, 0], [-10, 0]), 270, 1e-9);
  const e = G.project([0, 0], 90, 100);
  near(e[0], 100, 1e-9); near(e[1], 0, 1e-9);
  const n = G.project([0, 0], 0, 50);
  near(n[0], 0, 1e-9); near(n[1], 50, 1e-9);
  const f43 = G.project(F.F40, 105, 4 * G.KN * 3);
  near(G.distance(f43, F.F43), 0, 1);
  near(G.bearing(P.T, P.B1), 284.9, 0.1);
  near(G.distance(P.B0, P.B1), 74.6, 0.1);
});

test('geo: angleDiff, polygon, hazard, depth', () => {
  assert.equal(G.angleDiff(350, 10), 20);
  assert.equal(G.angleDiff(10, 350), -20);
  const sq = [[0, 0], [10, 0], [10, 10], [0, 10]];
  assert.ok(G.pointInPolygon([5, 5], sq));
  assert.ok(!G.pointInPolygon([15, 5], sq));
  assert.deepEqual(G.segmentCrossesHazard([-5, 5], [15, 5], [{ id: 'Q', poly: sq }]), ['Q']);
  const teeth = ch.hazards.teeth.map((t) => ({ id: t.id, p: t.p }));
  assert.deepEqual(G.segmentCrossesHazard([0, 0], [-500, 134], teeth, 10), ['R5']);
  near(G.depthAt(ch, G.project([0, 0], 285, 1100)), 25, 1e-6);
  assert.equal(G.depthAt(ch, [-300, 80]), -1.5);
  assert.equal(G.depthAt(ch, [500, 500]), null);
});

test('geo: giờ, triều, la bàn, điểm tàu', () => {
  assert.equal(G.redToTower('00:16:56'), '00:12:56');
  assert.equal(G.redToTower('23:34'), '23:30:00');
  assert.equal(G.spanSec('23:43:00', '23:47:00'), 240);
  assert.equal(G.spanSec('23:58', '00:12:56'), 896);
  near(G.tideAt(data.tide, '21:44'), 2.28, 0.001);
  near(G.tideAt(data.tide, '23:47'), 3.27, 0.01);
  assert.equal(G.c2t(102), 105);
  assert.equal(G.c2t(139), 141);
  assert.equal(G.c2t(199), 200);
  const fx = G.fix2(P.S, 100, P.B1, 76);
  assert.ok(G.distance(fx, F.F54) <= 15);
  assert.equal(G.fix2([0, 0], 90, [5, 5], 90), null);
  near(G.nearestApproach(['F40', 'F43', 'F47', 'F54', 'M', 'V'].map((k) => F[k]), ch.hazards.teeth.map((t) => ({ id: t.id, p: t.p }))), 109, 1);
  const a = G.applyCurrent([0, 0], 105, 2, 0, 0, 4);
  assert.deepEqual(a, G.dr([0, 0], 105, 2, 4));
});

test('hồi quy: expect của màn design khớp hàm thuần', () => {
  const teeth = ch.hazards.teeth.map((t) => ({ id: t.id, p: t.p }));
  assert.equal(G.onLine(P.T, P.B1, teeth, 10), 'R5');
  const surge = data.constants.surge_m;
  const depth = 28.6 - G.tideAt(data.tide, '23:40') - surge;
  near(depth, 24.95, 0.2);
  near(G.profileDist(ch.profiles['285'].rows, depth), 1098, 10);
  near(G.distance(F.F47, [-300, 80]), 173, 1);
  const eta = G.etaSeconds(F.F47, [-300, 80], 2);
  near(eta, 168, 10);
  near(G.waterOver(data.tide, -1.5, G.parseTime('23:47') + eta, surge), 2.18, 0.08);
  near(G.distance(F.F47, F.F54), 129, 10);
  near(G.bearing(P.S, P.M), 239.4, 0.1);
  near(G.distance(P.S, P.M), 281, 1);
  near(G.speedKn(G.distance(P.S, P.M), 5), 1.82, 0.01);
  const span = G.spanSec('23:58', '00:12:56') / 60;
  near(span, 14.93, 0.02);
  near(G.distance(G.dr(P.M, 200, 2, span), F.V), 0, 20);
  const pass = Object.fromEntries(ch.hazards.teeth.map((t) => [t.id, G.passable(data.tide, t.depth, 3.1, surge)]));
  assert.deepEqual(pass, { R1: true, R2: false, R3: false, R4: false, R5: false });
  assert.equal(G.firstOk(data.tide, 0.4, 3.1, surge), '21:46');
  assert.equal(G.firstOk(data.tide, -0.8, 3.1, surge), null);
});

const PLAN = [
  ['G5-01', { values: { bearing_deg: 52, dist_m: 114 } }],
  ['G5-02', { values: { true_1: 105, true_2: 141, true_3: 200 } }],
  ['G5-03', { values: { tower_1: '23:30:00', tower_2: '23:43:00', tower_3: '23:45:00', tower_4: '23:47:00', tower_5: '00:12:56', gap_silent_to_shutter_s: 240 } }],
  ['G5-05', { values: { table_2144: 2.28, surge: 0.4, table_2347: 3.27, real_2347: 3.67 } }],
  ['G5-04', { values: { bearing_TB1: 285, tooth: 'R5', dist_B0B1: 75, bearing_B0B1: 235 } }],
  ['G5-06', { plots: [{ from: 'T', bearing: 285, dist: 1100 }], values: { chart_depth: 24.95, profile_dist: 1098 } }],
  ['G5-07', { plots: [{ from: 'F43', bearing: 105, dist: 2 * G.KN * 4 }], values: { dist_to_R5: 173, eta_s: 168, water_over_R5: 2.18, grounds: true } }],
  ['G5-08', { plots: [{ point: G.fix2(P.S, 100, P.B1, 76) }], values: { light_A: 'S', light_B: 'B1', bearing_A: 100, bearing_B: 76, drift_m: 129 } }],
  ['G5-09', { values: { bearing_S_M: 239.4, dist_m: 281, speed_kn: 1.82, needs_sprint: true } }],
  ['G5-10', { plots: [{ from: 'M', bearing: 200, dist: 2 * G.KN * 14.9333 }], values: { span_min: 14.93, dist_m: 922 } }],
  ['G5-11', { values: { passable_R1: true, passable_R2: false, passable_R3: false, passable_R4: false, passable_R5: false, first_ok_R1: '21:46' } }],
  ['G5-12', { values: { nearest_approach: 109, choice: 'C' } }],
];

function step(eng, id, { plots = [], values = {} }) {
  const out = [];
  for (const p of plots) out.push(...eng.dispatch({ type: 'plotLeg', id, ...p }));
  out.push(...eng.dispatch({ type: 'answer', id, values }));
  return out;
}

test('chuỗi event giải mọi màn tới win', () => {
  const eng = new Game5Engine(data, { storage: memStorage() });
  assert.deepEqual(eng.skipped, []);
  const all = [];
  for (const [id, plan] of PLAN) {
    assert.ok(eng.isUnlocked(id), `${id} phải mở`);
    const fx = step(eng, id, plan);
    all.push(...fx);
    assert.ok(fx.some((f) => f.kind === 'levelDone' && f.id === id), `${id} phải xong: ${JSON.stringify(fx)}`);
  }
  assert.deepEqual(eng.progress(), { done: 12, total: 12 });
  assert.ok(all.some((f) => f.kind === 'win'));
  assert.deepEqual(all.filter((f) => f.kind === 'chill').map((f) => f.moment), [1, 2, 3]);
  assert.ok(all.some((f) => f.kind === 'unlock' && f.id === 'G5-04'));
});

test('đáp án sai không mở khoá', () => {
  const eng = new Game5Engine(data, { storage: memStorage() });
  let fx = eng.dispatch({ type: 'answer', id: 'G5-01', values: { bearing_deg: 232, dist_m: 114 } });
  assert.ok(!fx.some((f) => f.kind === 'levelDone'));
  assert.deepEqual(fx[0].failed, ['bearing_deg']);
  assert.equal(eng.state.done['G5-01'], undefined);
  assert.ok(!eng.isUnlocked('G5-04'));
  fx = eng.dispatch({ type: 'answer', id: 'G5-04', values: PLAN[4][1].values });
  assert.equal(fx[0].text, 'Màn chưa mở khoá.');
  assert.equal(eng.state.done['G5-04'], undefined);
  fx = eng.dispatch({ type: 'openChart', id: 'G5-07' });
  assert.equal(fx[0].text, 'Màn chưa mở khoá.');
  assert.equal(eng.state.current, null);
  assert.equal(eng.state.attempts['G5-01'], 1);
});

test('gợi ý 0..3', () => {
  const eng = new Game5Engine(data, { storage: memStorage() });
  assert.equal(eng.state.hints['G5-01'] || 0, 0);
  const seen = [];
  for (let i = 0; i < 4; i++) {
    const [h] = eng.dispatch({ type: 'hint', id: 'G5-01' });
    seen.push(h.index);
    assert.equal(h.text, data.levels[0].hints[Math.min(i, 2)]);
  }
  assert.deepEqual(seen, [1, 2, 3, 3]);
  assert.equal(eng.state.hints['G5-01'], 3);
  step(eng, 'G5-01', PLAN[0][1]);
  const [h] = eng.dispatch({ type: 'hint', id: 'G5-04' });
  assert.equal(h.index, 1);
  assert.ok(h.text.length > 0);
});

test('công cụ đo và goto/openChart', () => {
  const eng = new Game5Engine(data, { storage: memStorage() });
  assert.equal(eng.dispatch({ type: 'measure', tool: 'bearing', a: 'S', b: 'T' })[0].value, 52.1);
  assert.equal(eng.dispatch({ type: 'measure', tool: 'c2t', compass: 102 })[0].value, 105);
  assert.equal(eng.dispatch({ type: 'measure', tool: 'red', label: '00:16:56' })[0].value, '00:12:56');
  assert.equal(eng.dispatch({ type: 'measure', tool: 'xyz' })[0].kind, 'say');
  eng.dispatch({ type: 'goto', id: 'G5-02' });
  assert.equal(eng.state.current, 'G5-02');
  const fx = eng.dispatch({ type: 'openChart' });
  assert.ok(fx.some((f) => f.kind === 'reveal' && f.what === 'chart'));
  assert.equal(eng.dispatch({ type: 'bogus' })[0].kind, 'say');
});

test('lưu và khôi phục', () => {
  const st = memStorage();
  const a = new Game5Engine(data, { storage: st });
  step(a, 'G5-01', PLAN[0][1]);
  a.dispatch({ type: 'hint', id: 'G5-02' });
  assert.equal(JSON.parse(st.m.get('game5:state')).version, 1);
  assert.deepEqual(JSON.parse(st.m.get('game5:progress')), { done: 1, total: 12 });
  const b = new Game5Engine(data, { storage: st });
  assert.equal(b.state.done['G5-01'], true);
  assert.equal(b.state.hints['G5-02'], 1);
  assert.ok(b.isUnlocked('G5-04'));
  assert.deepEqual(b.progress(), { done: 1, total: 12 });
  b.reset();
  assert.deepEqual(b.progress(), { done: 0, total: 12 });
  assert.deepEqual(JSON.parse(st.m.get('game5:progress')), { done: 0, total: 12 });

  const old = memStorage();
  old.save('game5:state', { version: 99, done: { 'G5-01': true } });
  assert.deepEqual(new Game5Engine(data, { storage: old }).progress(), { done: 0, total: 12 });
});

test('màn thiếu dữ liệu bị bỏ qua', () => {
  const d = structuredClone(data);
  delete d.levels[11].expect;
  const eng = new Game5Engine(d, { storage: memStorage() });
  assert.deepEqual(eng.skipped, ['G5-12']);
  assert.equal(eng.progress().total, 11);
  for (const [id, plan] of PLAN.slice(0, 11)) step(eng, id, plan);
  assert.deepEqual(eng.progress(), { done: 11, total: 11 });
  assert.equal(eng.state.won, true);
});
