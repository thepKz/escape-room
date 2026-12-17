import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import data from '../frames.json' with { type: 'json' };
import { Game4Engine, analyzeGraph, checkAnswer, derive, towerTime } from '../../../src/game4/logic.js';

function* permutations(ids) {
  if (!ids.length) yield [];
  for (const id of ids) {
    for (const tail of permutations(ids.filter(item => item !== id))) yield [id, ...tail];
  }
}

function* sets(ids) {
  for (let mask = 0; mask < 2 ** ids.length; mask++) yield ids.filter((id, index) => mask & (1 << index));
}

function* candidates(level, frames) {
  if (level.pieces) yield* permutations(level.pieces.map(piece => piece.frame));
  else if (level.bell) {
    for (let offset = 0; offset < 1440; offset++) yield level.frames.map(id => towerTime(frames.get(id).stamp.time, offset));
  } else if (level.anchors) {
    for (const anchors of sets(level.anchors.map(point => point.id))) {
      for (const diff of level.diffs) yield { anchors, mark: diff.id };
    }
  } else if (level.pins) {
    for (const pins of sets(level.pins.map(pin => pin.id))) {
      for (const option of level.options) yield { pick: option.id, pins };
    }
  } else if (level.people) {
    for (const option of level.options) for (const people of level.people) yield { pick: option.id, people: people.id };
  } else if (level.answer.type === 'set') yield* sets(level.frames);
  else if (level.strips) yield* level.strips.map(strip => strip.sec);
  else yield* (level.plates || level.options).map(option => option.id);
}

function validateAnchors(level, frames) {
  const [base, overlay] = level.frames;
  const { dx, dy } = frames.get(overlay).transform;
  const fixed = level.anchors.filter(point => point.fixed);
  assert.equal(fixed.length, 3, level.id);
  for (const point of fixed) {
    const errorX = point[overlay][0] - point[base][0] - dx;
    const errorY = point[overlay][1] - point[base][1] - dy;
    assert.ok(Math.max(Math.abs(errorX), Math.abs(errorY)) <= level.alignTolerance + 1e-9,
      `${level.id}: mốc ${point.id} lệch giữa ${base} và ${overlay}`);
  }
}

export function validate(source) {
  const frames = new Map(source.frames.map(frame => [frame.id, frame]));
  assert.equal(frames.size, 24);
  const images = new Set([source.meta.harbour, ...source.endings.map(ending => ending.img),
    ...source.levels.flatMap(level => [level.scene, ...(level.plates ?? []).map(plate => plate.img)]),
    ...source.frames.flatMap(frame => [frame.img, ...[frame.base, frame.print].filter(Boolean)])]);
  assert.deepEqual([...images].sort(), Array.from({ length: 33 }, (_, index) => `I${String(index + 1).padStart(2, '0')}`));
  assert.deepEqual(source.frames.filter(frame => frame.print).map(frame => [frame.id, frame.print]),
    [['F10', 'I31'], ['F11', 'I32'], ['F17', 'I33']]);
  assert.deepEqual(source.endings.map(ending => ending.img), ['I26', 'I27']);
  for (const image of images) {
    const name = `g4-${image}.webp`;
    assert.ok(existsSync(new URL(`../../../public/img/${name}`, import.meta.url)), name);
  }
  const times = source.frames.filter(frame => frame.kind === 'key').map(frame => {
    assert.equal(towerTime(frame.stamp.time, 4), frame.towerTime);
    return frame.towerTime;
  });
  assert.deepEqual(times, ['20:34', '20:55', '23:30', '23:47', '00:36']);
  const graph = analyzeGraph(source.levels);
  assert.ok(graph.ok);
  assert.equal(graph.order.length, 12);
  const bot = new Game4Engine(source, { storage: { load() {}, save() {} } });
  const counts = {};
  for (const id of graph.order) {
    const level = source.levels.find(item => item.id === id);
    assert.ok(level.status === 'full' && level.task && level.finding && level.traps.length && level.tools.length, id);
    assert.ok(level.frames.every(frame => frames.has(frame)) && level.tools.every(tool => source.tools.includes(tool)), id);
    assert.equal(new Set(level.hints).size, 3, id);
    if (level.anchors) validateAnchors(level, frames);
    const choices = [...candidates(level, frames)];
    counts[id] = choices.length;
    const expected = derive(level, source);
    assert.notEqual(expected, null, id);
    assert.equal(choices.filter(value => checkAnswer(level, value)).length, 1, id);
    bot.dispatch({ type: 'goto', level: id });
    assert.ok(bot.dispatch({ type: 'answer', level: id, value: expected }).some(effect => effect.kind === 'levelDone'), id);
  }
  assert.equal(bot.state.flags.won, true);
  assert.equal(bot.state.score, 1200);
  for (const ending of source.endings) {
    bot.dispatch({ type: 'ending', id: ending.id });
    assert.equal(bot.state.ending, ending.id);
    assert.match(ending.line, /Chưa rõ vì sao\./);
  }
  return counts;
}

if (import.meta.main) console.log('Game 4: bot 12/12, hai kết, mỗi màn một nghiệm.', JSON.stringify(validate(data)));
