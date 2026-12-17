import { load, save } from '../shared/storage.js';
import { prefs } from '../shared/prefs.js';
import { cases } from './game.js';

const key = 'game1:state';
const ids = Object.keys(cases);
const [first] = ids;

export function restoreLibrary(raw) {
  const source = raw?.version === 3 ? raw.cases : { [first]: raw?.version == null ? raw : null };
  const states = Object.fromEntries(ids.map(id => [id, cases[id].restore(source?.[id])]));
  const active = raw?.version === 3 && ids.includes(raw.active) && cases[first].ended(states[first]) ? raw.active : first;
  return { states, active };
}

export function combinedProgress(states) {
  return ids.reduce((sum, id) => {
    const { done, total } = cases[id].progress(states[id]);
    return { done:sum.done + done, total:sum.total + total };
  }, { done:0, total:0 });
}

export function createStore() {
  const library = restoreLibrary(load(key, null));
  const { states } = library;
  let active = library.active;
  const unlocked = id => id === first || (ids.includes(id) && cases[first].ended(states[first]));
  states[active].quiet = prefs.get().quiet;
  let verified = false, lastSaved;
  function persist() {
    const state = states[active];
    if (verified && lastSaved === state) return;
    const snapshot = { ...states[first], quiet:state.quiet, version:3, active, cases:states };
    save(key, snapshot);
    verified = JSON.stringify(load(key, null)) === JSON.stringify(snapshot);
    if (verified) save('game1:progress', combinedProgress(states));
    lastSaved = state;
  }
  persist();
  return {
    get active() { return active; },
    get game() { return cases[active]; },
    get state() { return states[active]; },
    get saved() { return verified; },
    list: () => ids.map(id => ({ id, unlocked:unlocked(id), title:cases[id].dossier.title, ...cases[id].progress(states[id]) })),
    select(id) {
      if (!unlocked(id) || active === id) return false;
      states[id] = { ...states[id], quiet:states[active].quiet };
      active = id;
      persist();
      return true;
    },
    send(type, fields = {}) {
      const state = states[active];
      const next = cases[active].play(state, { ...fields, type });
      if (next === state) return false;
      states[active] = next;
      if (type === 'quiet' && next.quiet !== prefs.get().quiet) prefs.set({ quiet: next.quiet });
      if (type !== 'tick' || !next.idle || next.idle % 10 === 0) persist();
      return true;
    },
    persist,
    clear() {
      states[active] = { ...cases[active].fresh(), quiet:states[active].quiet };
      persist();
    },
  };
}
