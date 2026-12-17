import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { moments, timing } = JSON.parse(readFileSync(new URL('../scares.json', import.meta.url), 'utf8'));
const hasText = value => typeof value === 'string' && value.trim().length > 0;
const ids = entries => entries.map(entry => entry.id).sort();
const games = [1, 2, 3];
const minute = 60_000;
const trials = 1000;
const seed = 2347;
let state = seed;
function random() {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return state / 2 ** 32;
}

function checkCast(events) {
  assert.deepEqual(ids(events.filter(event => event.level === 'L3')), ['M10', 'M13']);
  assert.deepEqual(ids(events.filter(event => event.ambiguous)), ['M03', 'M08', 'M13']);
}

assert.equal(moments.length, 15);
assert.equal(timing.clock, 'playClock');
assert.equal(timing.onceOnly, true);
assert(timing.openingMin >= 8 && timing.betweenL1Min >= 4 && timing.betweenL2PlusMin >= 6);
assert(timing.beforeL3Min >= 10 && timing.afterL3Min >= 8 && timing.l1BeforeL3Sec >= 90);
assert(timing.releaseBeforeL3Ms >= 400 && timing.maxBusySec === 90);
for (const [index, moment] of moments.entries()) {
  const { id, game, level, minPlayMin, trigger, ambiguous } = moment;
  assert.equal(id, `M${String(index + 1).padStart(2, '0')}`);
  assert.equal(game, index < 5 ? 1 : index < 11 ? 2 : 3, id);
  assert(['L1', 'L2', 'L3'].includes(level), id);
  assert(Number.isFinite(minPlayMin) && minPlayMin >= timing.openingMin, id);
  assert(hasText(trigger.event) && Object.keys(trigger).length > 1, `Thiếu điều kiện: ${id}`);
  for (const field of ['visual', 'audio', 'quiet', 'reading']) assert(hasText(moment[field]), `${id}: ${field}`);
  assert.equal(ambiguous, moment.reading.startsWith('[M]'), id);
}
checkCast(moments);

function schedule(moment, clock, request) {
  if (timing.onceOnly && clock.fired.includes(moment.id)) return null;
  if (request.busyMs > timing.maxBusySec * 1000) return null;
  const floor = Math.max(timing.openingMin, moment.minPlayMin) * minute;
  let at = Math.max(floor, request.at + request.busyMs);
  if (moment.level === 'L1') {
    at = Math.max(at, clock.light + timing.betweenL1Min * minute);
    clock.light = at;
  } else {
    const jolt = moment.level === 'L3';
    at = Math.max(at, clock.strong + (jolt ? timing.beforeL3Min : timing.betweenL2PlusMin) * minute,
      clock.jolt + timing.afterL3Min * minute);
    if (jolt) {
      at = Math.max(at, clock.light + timing.l1BeforeL3Sec * 1000, request.release + timing.releaseBeforeL3Ms + 1);
      clock.jolt = at;
    }
    clock.strong = at;
  }
  clock.fired.push(moment.id);
  return at;
}

function checkTimeline(events) {
  let light = -Infinity, strong = -Infinity, jolt = -Infinity;
  for (const { id, level, at, elapsed, minPlayMin } of events) {
    assert(elapsed >= 8 * minute && elapsed >= minPlayMin * minute, `Quá sớm: ${id}`);
    if (level === 'L1') {
      assert(at - light >= 4 * minute, `Hai L1 quá gần: ${id}`);
      light = at;
      continue;
    }
    assert(at - strong >= 6 * minute, `Hai L2+ quá gần: ${id}`);
    assert(at - jolt >= 8 * minute, `Thiếu phút thở sau L3: ${id}`);
    if (level === 'L3') {
      assert(at - jolt >= 10 * minute && at - strong >= 10 * minute, `Quá sát L3: ${id}`);
      assert(at - light >= 90_000, `L1 sát trước L3: ${id}`);
      jolt = at;
    }
    strong = at;
  }
}

const byGame = games.map(game => moments.filter(moment => moment.game === game));
for (const game of byGame) {
  checkTimeline(game.map(moment => ({ ...moment, at: moment.minPlayMin * minute, elapsed: moment.minPlayMin * minute })));
}

let delayed = 0, early = 0;
for (let trial = 0; trial < trials; trial++) {
  const events = [];
  let start = 0;
  for (const game of byGame) {
    const speed = 0.5 + random() * 2.5;
    let clock = { light: -Infinity, strong: -Infinity, jolt: -Infinity, fired: [] };
    let elapsed = 0;
    for (const moment of game) {
      const target = (moment.minPlayMin + random() * 20 - 10) * minute / speed;
      const at = Math.max(elapsed, Math.round(target));
      const busyMs = random() < 0.3 ? Math.round(random() * 90_000) : 0;
      const request = { at, busyMs, release: at + busyMs };
      assert.equal(schedule(moment, clock, { ...request, busyMs: 90_001 }), null);
      elapsed = schedule(moment, clock, request);
      assert(Number.isFinite(elapsed) && elapsed >= at + busyMs, moment.id);
      if (moment.level === 'L3') assert(elapsed - request.release > 400, moment.id);
      if (at < 8 * minute) early++;
      if (elapsed > Math.max(at + busyMs + 401, moment.minPlayMin * minute)) delayed++;
      events.push({ ...moment, elapsed, at: start + elapsed });
      if (random() < 0.2) clock = structuredClone(clock);
      assert.equal(schedule(moment, clock, request), null, `Phát lại: ${moment.id}`);
    }
    start += elapsed;
  }
  assert.deepEqual(ids(events), ids(moments));
  checkCast(events);
  checkTimeline(events);
}
assert(early > 0 && delayed > 0, 'Chưa thử ván nhanh hoặc yêu cầu dồn dập');
console.log(`${moments.length} khoảnh khắc (${byGame.map(game => game.length).join('/')}). L3: M10 (game 2), M13 (game 3). [M]: M03, M08, M13.`);
console.log(`${trials} ván × 3 game, hạt giống ${seed}, tốc độ 0,5–3×: ${early} yêu cầu trước phút 8, ${delayed} lượt giãn nhịp.`);
console.log('Đạt: 8 phút đầu yên, L2+ cách ≥ 6 phút, L3 cách ≥ 10 phút, trước/sau L3 ≥ 10/8 phút. Không phát lặp.');
