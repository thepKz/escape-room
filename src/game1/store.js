import { load, reset, save } from '../shared/storage.js';
import { prefs } from '../shared/prefs.js';
import { fresh, play, progress, restore } from './game.js';

const key = 'game1:state';
export function createStore() {
  const raw = load(key, null);
  let state = restore(raw);
  state.quiet = prefs.get().quiet;
  let verified = false, lastSaved;
  function persist() {
    if (verified && lastSaved === state) return;
    save(key, state);
    save('game1:progress', progress(state));
    verified = JSON.stringify(load(key, null)) === JSON.stringify(state);
    lastSaved = state;
  }
  persist();
  return {
    get state() { return state; },
    get saved() { return verified; },
    send(type, fields = {}) {
      const next = play(state, { ...fields, type });
      if (next === state) return false;
      state = next;
      if (type === 'quiet' && state.quiet !== prefs.get().quiet) prefs.set({ quiet: state.quiet });
      if (type !== 'tick' || !state.idle || state.idle % 10 === 0) persist();
      return true;
    },
    persist,
    clear() {
      reset(key);
      state = { ...fresh(), quiet: state.quiet };
      persist();
    },
  };
}
