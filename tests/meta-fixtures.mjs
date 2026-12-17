import assert from 'node:assert/strict';
import { route, settings } from './game1-route.mjs';
import { current, dossier, fresh, nextAction, play, points, progress, restore } from '../src/game1/game.js';
import room from '../data/game2/game2.js';
import { Game2Engine } from '../src/game2/engine.js';
import radio from '../data/game3/puzzles.json' with { type: 'json' };
import { restore as tune } from '../src/game3/session.js';
import film from '../data/game4/frames.json' with { type: 'json' };
import { Game4Engine } from '../src/game4/logic.js';
import chart from '../data/game5/charts.json' with { type: 'json' };
import { Game5Engine } from '../src/game5/logic.js';
import { reconstruct } from '../data/game5/scripts/pilot.mjs';
import { readGames } from '../src/shared/crossref.js';

function investigate(all) {
  let state = play(fresh(), { type: 'start' });
  function open(id) {
    for (const action of points.get(id).point.actions) {
      if (nextAction(state, id) === action) state = play(state, { type: 'act', id, action });
    }
  }
  if (all) for (const id of points.keys()) open(id);
  for (const { threads, answer } of route) {
    for (const name of current(state).overlays) {
      dossier.overlays[name].points.forEach(open);
      const { shift, ...value } = settings[name];
      if (shift != null) state = play(state, { type: 'shift', value: shift });
      state = play(state, { type: 'tune', name, value });
      state = play(state, { type: 'check', name });
    }
    for (const value of threads) {
      open(value[0]);
      open(value[2]);
      state = play(state, { type: 'thread', value });
    }
    for (const [name, value] of Object.entries(answer)) state = play(state, { type: 'answer', name, value });
    state = play(state, { type: 'submit' });
  }
  return restore(state);
}

export function playFive(all = true) {
  const memory = new Map();
  const storage = {
    load: key => structuredClone(memory.get(key) ?? null),
    save: (key, value) => memory.set(key, structuredClone(value)),
  };
  const first = investigate(all);
  storage.save('game1:state', first);
  storage.save('game1:progress', progress(first));

  const beforeDoor = new Game2Engine(room, { storage }).state;
  beforeDoor.scene = 'buong-den';
  beforeDoor.flags['lock:D3'] = true;
  for (const goal of room.goals) if (goal.id !== 'D3') beforeDoor.flags[goal.done.flag] = true;
  storage.save('game2:state', beforeDoor);
  const second = new Game2Engine(room, { storage });
  second.dispatch({ type: 'tap', hotspot: all ? 'got-khuyet' : 'khan-xo' });
  assert(second.state.flags.won);

  const third = tune(radio, null);
  for (const puzzle of radio.puzzles) {
    assert(third.visit(puzzle.id));
    assert.equal(third.submit(puzzle.id, puzzle.answer), '');
  }
  assert(third.visit('decision'));
  assert(third.choose(all ? 'seal' : 'air'));
  storage.save('game3:state', third.state);
  storage.save('game3:progress', { done: third.state.solved.length, total: third.index.size });

  const fourth = new Game4Engine(film, { storage });
  for (const level of film.levels) fourth.dispatch({ type: 'answer', level: level.id, value: level.answer.value });
  const fifth = new Game5Engine(chart, { storage });
  const { values } = reconstruct(chart);
  for (const level of chart.levels) fifth.dispatch({ type: 'answer', id: level.id, values: values[level.n - 1] });
  const saves = readGames(storage.load);
  assert.deepEqual(saves.map(snapshot => snapshot.progress.done), [5, 14, 9, 12, 12]);
  return saves;
}

export function permutations(values) {
  if (!values.length) return [[]];
  return values.flatMap((value, index) => permutations(values.filter((_, pos) => index !== pos)).map(rest => [value, ...rest]));
}
