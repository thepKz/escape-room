import { judge } from './puzzles/rules.js';
import { load, save } from '../shared/storage.js';

const KEY = 'game3:state';
const PROGRESS = 'game3:progress';

export function restore(data, saved = load(KEY, null)) {
  const version = `cat-lam:1:${data.version}`;
  const source = saved?.version === version ? saved : {};
  const state = {
    version, current: data.puzzles[0].id, solved: [], hints: {}, drafts: {},
    pinned: null, seenIntro: source.seenIntro === true, firstEnding: null, seenEndings: [], ending: null,
  };
  const index = new Map(data.puzzles.map(puzzle => [puzzle.id, puzzle]));
  const { decision } = data;
  const done = id => state.solved.includes(id);
  const open = id => !!index.get(id)?.requires.every(done);
  const ready = () => done(decision.after) && state.solved.length === index.size;
  const available = () => data.puzzles.filter(({ id }) => open(id) && !done(id));
  const results = () => Object.fromEntries(state.solved.map(id => [id, index.get(id).answer]));
  const validEnding = id => ready() && decision.endings.some(end => end.id === id);

  if (Array.isArray(source.solved)) {
    const pending = new Set(source.solved);
    let previous;
    do {
      previous = pending.size;
      for (const id of pending) {
        if (!open(id)) continue;
        state.solved.push(id);
        pending.delete(id);
      }
    } while (pending.size && pending.size < previous);
  }
  for (const { id, hints } of data.puzzles) {
    if (!open(id)) continue;
    const count = source.hints?.[id];
    if (Number.isInteger(count) && count > 0) state.hints[id] = Math.min(count, hints.length);
    const draft = source.drafts?.[id];
    if (draft && typeof draft === 'object' && !Array.isArray(draft) && !done(id)) state.drafts[id] = draft;
  }
  if (done(source.pinned)) state.pinned = source.pinned;
  if (Array.isArray(source.seenEndings)) state.seenEndings = [...new Set(source.seenEndings.filter(validEnding))];
  state.firstEnding = state.seenEndings[0] ?? null;
  if (state.seenEndings.includes(source.ending)) state.ending = source.ending;

  function visit(id) {
    if (!open(id) && !(id === 'decision' && ready()) && !(id === 'ending' && state.ending)) return false;
    state.current = id;
    return true;
  }
  if (!visit(source.current)) visit(available()[0]?.id ?? (state.ending ? 'ending' : 'decision'));

  function hint(id) {
    if (id !== state.current || !open(id) || done(id)) return;
    const steps = index.get(id).hints;
    state.hints[id] = Math.min((state.hints[id] ?? 0) + 1, steps.length);
  }

  function submit(id, candidate) {
    if (id !== state.current || !open(id) || done(id)) return 'Trạm này không nhận thêm tín hiệu.';
    const error = judge(index.get(id), candidate, results());
    if (error) return error;
    state.solved.push(id);
    delete state.drafts[id];
    return '';
  }

  function choose(id) {
    if (state.current !== 'decision' || !validEnding(id)) return false;
    state.firstEnding ??= id;
    if (!state.seenEndings.includes(id)) state.seenEndings.push(id);
    state.ending = id;
    return visit('ending');
  }

  function persist() {
    const progress = { done: state.solved.length, total: index.size };
    save(KEY, state);
    save(PROGRESS, progress);
    return JSON.stringify(load(KEY, null)) === JSON.stringify(state) && JSON.stringify(load(PROGRESS, null)) === JSON.stringify(progress);
  }

  return { state, index, open, done, ready, available, results, visit, hint, submit, choose, persist };
}
