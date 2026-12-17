import assert from 'node:assert/strict';
import { route, settings } from './game1-route.mjs';
import { cases, current, dossier, fresh, nextAction, play, points, progress, restore } from '../src/game1/game.js';
import { steps } from './game1-route2.mjs';
import room, { withWater } from '../data/game2/game2.js';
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

export function playExpanded() {
  const saves = playFive();
  const island = saves[0].state;
  const west = cases['bac-tay'];
  let state = west.play(west.fresh(), { type: 'start' });
  for (const index of west.dossier.focuses.keys()) {
    for (const action of steps(west, index)) state = west.play(state, action);
  }
  for (const [id, { point }] of west.points) {
    for (const action of point.actions) state = west.play(state, { type: 'act', id, action });
  }
  const shore = west.restore(state);
  assert(west.ended(shore));
  saves[0].state = { ...island, version: 3, active: 'bac-tay', cases: { 'lam-dao': island, 'bac-tay': shore } };
  saves[0].progress = { done: 11, total: 11 };

  const before = { ...saves[1].state, scene: 'ham-may', flags: { 'done:H1': true, 'done:H2': true, 'done:H3': true, 'done:H4': true } };
  const water = new Game2Engine(withWater, { storage: { load: key => key === 'game2:state' ? before : {}, save() {} } });
  const tap = hotspot => water.dispatch({ type: 'tap', hotspot });
  tap('len-ham-nuoc');
  for (const { id } of withWater.goals.filter(goal => goal.optional)) {
    for (const item of withWater.hotspots[id].tools ?? []) {
      const recipe = withWater.combine.find(entry => entry.result === item);
      if (recipe) water.dispatch({ type: 'combine', ...recipe });
      water.dispatch({ type: 'use', hotspot: id, item });
    }
    tap(id);
    if (withWater.locks[id]) water.dispatch({ type: 'submitLock', lock: id, value: withWater.locks[id].answer });
    assert(water.state.flags[`done:${id}`]);
  }
  tap('ve-may');
  saves[1].state.extensionVersion = water.state.extensionVersion;
  Object.assign(saves[1].state.flags, water.state.flags);

  const game = tune(radio, saves[2].state);
  for (const puzzle of game.coast.puzzles) {
    assert(game.visit(puzzle.id));
    assert.equal(game.submit(puzzle.id, puzzle.answer), '');
  }
  saves[2].state = game.state;
  saves[3].state.campaign = { version: 2, active: 'second', solved: [
    { shift:'4', gap:'8', time:'23:47' }, { dark:'14', launch:'19', minute:'52' },
    { order:'DACB', reverse:'A', join:'5' }, { dx:'-2', dy:'1', east:'7', south:'7' },
    { seconds:'12', low:'6', high:'18' }, { first:'3', pattern:'312', span:'9' },
    { dx:'1', dy:'-2', travel:'4', minute:'54' }, { fake:'B', correct:'53', seal:'9' },
    { date:'15', minute:'2', wait:'27' }, { silent:'43', black:'4', launch:'9', seal:'9' },
  ] };
  saves[4].state.campaign = { version: 2, active: 'second', solved: [
    { correction:'1', heading:'1', reverse:'181' }, { run:'480', west:'1560', north:'380' },
    { angle1:'135', angle2:'90', west:'1200', length:'369' }, { west:'10', south:'20', length:'134' },
    { via:'C', length:'417', extra:'84' }, { minute:'35', wait:'5', before:'308' },
    { via:'B', length:'474', clear:'102' }, { heading:'217', speed:'40', distance:'320' },
    { day:'16', minute:'4', south:'580', elapsed:'85864' }, { span:'896', length:'1434', short:'512' },
  ] };
  for (const index of [3, 4]) saves[index].progress = { done: 22, total: 22 };
  return saves;
}

export function permutations(values) {
  if (!values.length) return [[]];
  return values.flatMap((value, index) => permutations(values.filter((_, pos) => index !== pos)).map(rest => [value, ...rest]));
}
