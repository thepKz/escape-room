import catalogue from '../../data/meta/links.json' with { type: 'json' };
import sources from '../../data/meta/sources.json' with { type: 'json' };
import { load } from './storage.js';

export const linkCount = catalogue.length;
export const gameNames = sources.map(source => source.name);

export function readGames(read = load) {
  return sources.map((source, index) => {
    const key = `game${index + 1}`;
    return { state: read(`${key}:state`, null), progress: read(`${key}:progress`, null) };
  });
}

const countInRange = (count, total) => Number.isInteger(count) && count >= 0 && count <= total;

function inspect(source, game, { state, progress } = {}) {
  const total = source.focuses?.length ?? source.goals?.length ?? Object.keys(source.needs).length;
  const evidence = new Set();
  const result = (done, finished = done === total) => ({ game, name: source.name, done, total, finished, evidence });
  if (!state) {
    const valid = progress?.total === total && countInRange(progress.done, total);
    return result(valid ? progress.done : 0, false);
  }
  if ((game <= 2 ? state.v : state.version) !== source.version) return result(0);

  if (game === 1) {
    if (state.caseVersion !== source.caseVersion || !Array.isArray(state.opened)) return result(0);
    for (const point of state.opened) if (source.points.includes(point)) evidence.add(point);
    let done = 0;
    for (const focus of source.focuses) {
      const sheet = state.sheets?.[done];
      if (!focus.points.every(point => evidence.has(point)) || !focus.overlays.every(name => state.proofs?.[name])) break;
      if (!Array.isArray(sheet?.threads) || sheet.threads.length !== source.threadsPerFocus ||
          !sheet.threads.every(edge => Array.isArray(edge) && evidence.has(edge[0]) && evidence.has(edge[2])) ||
          !focus.fields.every(field => String(sheet.answer?.[field] ?? '').trim())) break;
      done++;
    }
    return result(done);
  }
  if (game === 2) {
    if (!source.scenes.includes(state.scene)) return result(0);
    for (const goal of source.goals) if (state.flags?.[`done:${goal}`] === true) evidence.add(goal);
    const won = state.flags?.won === true && source.endings.some(id => state.flags[`ending:${id}`] === true);
    return result(evidence.size, evidence.size === total && won);
  }

  const solved = game === 3 && Array.isArray(state.solved) ? new Set(state.solved) : new Set();
  for (const [id, needs] of Object.entries(source.needs)) {
    if (!needs.every(parent => evidence.has(parent))) continue;
    if (game === 3 && solved.has(id)) evidence.add(id);
    if (game === 4 && state.answers?.[id]?.ok === true) evidence.add(id);
    if (game === 5 && state.done?.[id] === true) evidence.add(id);
  }
  const done = evidence.size;
  if (game !== 3) return result(done);
  if (done === total && Array.isArray(state.seenEndings)) {
    for (const id of source.endings) if (state.seenEndings.includes(id)) evidence.add(id);
  }
  return result(done, evidence.size > total);
}

export function crossref(saves) {
  const games = sources.map((source, index) => inspect(source, index + 1, saves?.[index] ?? undefined));
  const has = ({ game, id }) => games[game - 1].evidence.has(id);
  const links = catalogue.filter(link => has(link.from) && has(link.to));
  return { games, links };
}
