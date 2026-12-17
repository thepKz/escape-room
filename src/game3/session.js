import { judge } from './puzzles/rules.js';
import { load, save } from '../shared/storage.js';
import coast from '../../data/game3/puzzles2.json' with { type: 'json' };
import { domains, inDomain } from './puzzles/coast.js';

const KEY = 'game3:state';
const PROGRESS = 'game3:progress';

export function restore(data, saved = load(KEY, null)) {
  const version = `cat-lam:1:${data.version}`;
  const source = saved?.version === version ? saved : {};
  const legacy = source.coast?.version !== coast.version;
  const state = {
    version, current: data.puzzles[0].id, solved: [], hints: {}, drafts: {},
    coast: { version: coast.version, solved: [] },
    pinned: null, seenIntro: source.seenIntro === true, firstEnding: null, seenEndings: [], ending: null,
  };
  const all = [...data.puzzles, ...coast.puzzles];
  const mainIndex = new Map(data.puzzles.map(puzzle => [puzzle.id, puzzle]));
  const coastIndex = new Map(coast.puzzles.map(puzzle => [puzzle.id, puzzle]));
  const index = new Map([...mainIndex, ...coastIndex]);
  const extra = id => coastIndex.has(id);
  const { decision } = data;
  const completed = id => extra(id) ? state.coast.solved : state.solved;
  const done = id => completed(id).includes(id);
  const open = id => (!extra(id) || !!state.ending) && !!index.get(id)?.requires.every(done);
  const ready = () => done(decision.after) && data.puzzles.every(station => done(station.id));
  const available = () => data.puzzles.filter(({ id }) => open(id) && !done(id));
  const nextCoast = () => coast.puzzles.find(station => open(station.id) && !done(station.id));
  const progress = (tape = data) => ({ done: tape.puzzles.filter(station => done(station.id)).length, total: tape.puzzles.length });
  const results = () => Object.fromEntries([...state.solved, ...state.coast.solved].map(id => [id, index.get(id).answer]));
  const validEnding = id => ready() && decision.endings.some(end => end.id === id);

  if (Array.isArray(source.solved)) {
    const pending = new Set(source.solved.filter(id => mainIndex.has(id)));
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
  if (Array.isArray(source.seenEndings)) state.seenEndings = [...new Set(source.seenEndings.filter(validEnding))];
  state.firstEnding = state.seenEndings[0] ?? null;
  if (state.seenEndings.includes(source.ending)) state.ending = source.ending;
  if (!legacy && state.ending && Array.isArray(source.coast.solved)) {
    for (const { id } of coast.puzzles) if (open(id) && source.coast.solved.includes(id)) state.coast.solved.push(id);
  }
  for (const { id, hints, type, input } of legacy ? data.puzzles : all) {
    if (!open(id)) continue;
    const count = source.hints?.[id];
    if (Number.isInteger(count) && count > 0) state.hints[id] = Math.min(count, hints.length);
    const draft = source.drafts?.[id];
    if (draft && typeof draft === 'object' && !Array.isArray(draft) && !done(id) &&
        (!extra(id) || inDomain(domains(type, input), draft))) state.drafts[id] = draft;
  }
  if (done(source.pinned)) state.pinned = source.pinned;

  function visit(id) {
    if (!open(id) && !(id === 'decision' && ready()) && !(id === 'ending' && state.ending)) return false;
    state.current = id;
    return true;
  }
  if ((legacy && extra(source.current)) || !visit(source.current)) visit(available()[0]?.id ?? (state.ending ? 'ending' : 'decision'));

  function hint(id) {
    if (id !== state.current || !open(id) || done(id)) return;
    const steps = index.get(id).hints;
    state.hints[id] = Math.min((state.hints[id] ?? 0) + 1, steps.length);
  }

  function submit(id, candidate) {
    if (id !== state.current || !open(id) || done(id)) return 'Trạm này không nhận thêm tín hiệu.';
    const error = judge(index.get(id), candidate, results());
    if (error) return error;
    completed(id).push(id);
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
    const primary = progress();
    save(KEY, state);
    save(PROGRESS, primary);
    return JSON.stringify(load(KEY, null)) === JSON.stringify(state) && JSON.stringify(load(PROGRESS, null)) === JSON.stringify(primary);
  }

  return {
    state, open, done, ready, available, results, visit, hint, submit, choose, persist, coast, extra, nextCoast, progress,
    get index() { return extra(state.current) ? coastIndex : mainIndex; },
  };
}
