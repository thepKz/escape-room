import { load, save } from '../shared/storage.js';

const KEY = 'game1:state', V = 1;
const fresh = () => ({
  v: V, opened: [], threads: [], links: [], notes: [], overlays: [], intro: false, ended: false,
  focus: { threads: {}, answers: {}, hints: {}, best: {}, cleared: [] },
});

export function createStore(total) {
  const raw = load(KEY, null);
  // ponytail: khác version thì bỏ save cũ. Thêm migrate khi đổi schema.
  const s = raw && raw.v === V ? { ...fresh(), ...raw } : fresh();
  const persist = () => { save(KEY, s); save('game1:progress', { done: s.focus.cleared.length, total }); };
  const reset = () => { save(KEY, fresh()); save('game1:progress', { done: 0, total }); };
  return { s, persist, reset };
}
