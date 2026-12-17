import data from '../../data/shared/scares.json' with { type: 'json' };
import { load, save } from '../shared/storage.js';

const { timing } = data;
const opening = timing.openingMin * 60;
const empty = () => ({ due: opening, lastL1: -1e9, lastL2: -1e9, previous: '' });

export function roomRhythm(game, random = Math.random) {
  const key = `game${game}:room-rhythm`;
  const jolt = data.moments.find(moment => moment.game === game && moment.level === 'L3');
  let state = { ...empty(), ...load(key, {}) };

  function reschedule(seconds) {
    state.due = seconds + 90 + Math.floor(random() * 61);
    save(key, state);
  }

  function tick(seconds, effects, story, { busy, quiet, reduced, reserve = [], joltPending = true } = {}) {
    if (seconds < opening || seconds < state.due) return null;
    if (quiet || reduced || seconds - state.due > timing.maxBusySec) {
      reschedule(seconds);
      return null;
    }
    if (busy || !effects?.length || seconds - story.lastL1 * 60 < 90 ||
        seconds - story.lastL3 * 60 < timing.afterL3Min * 60) return null;

    const untilJolt = joltPending && !story.fired.includes(jolt.id) ? jolt.minPlayMin * 60 - seconds : Infinity;
    const eligible = effects.filter(({ level }) => {
      if (!level || level === 'L0') return true;
      if (reserve.includes(level) || untilJolt <= timing.l1BeforeL3Sec) return false;
      if (level === 'L1') return seconds - Math.max(state.lastL1, story.lastL1 * 60) >= timing.betweenL1Min * 60;
      return level === 'L2' && untilJolt > timing.beforeL3Min * 60 &&
        seconds - Math.max(state.lastL2, story.lastL2 * 60) >= timing.betweenL2PlusMin * 60;
    });
    if (!eligible.length) return null;
    const choices = eligible.length > 1 ? eligible.filter(effect => effect.kind !== state.previous) : eligible;
    const pool = choices.length ? choices : eligible;
    const effect = pool[Math.floor(random() * pool.length)];
    state.previous = effect.kind;
    if (effect.level === 'L2') state.lastL2 = seconds;
    if (effect.level === 'L1' || effect.level === 'L2') state.lastL1 = seconds;
    reschedule(seconds);
    return effect;
  }

  return { tick, reset() { state = empty(); save(key, state); } };
}

export function trackHands(signal, interrupt) {
  const held = new Set();
  let released = -Infinity;
  const options = { signal, capture: true };
  function release(event) {
    held.delete(event.pointerId);
    released = performance.now();
  }
  window.addEventListener('pointerdown', event => {
    held.add(event.pointerId);
    interrupt();
  }, options);
  window.addEventListener('pointerup', release, options);
  window.addEventListener('pointercancel', release, options);
  window.addEventListener('blur', () => held.clear(), options);
  return () => held.size > 0 || performance.now() - released <= timing.releaseBeforeL3Ms;
}
