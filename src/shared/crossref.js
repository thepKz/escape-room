import catalogue from '../../data/meta/links.json' with { type: 'json' };
import sources from '../../data/meta/sources.json' with { type: 'json' };
import { load } from './storage.js';
import { compatible, sameRevision } from '../game3/save.js';

export const linkCount = catalogue.length;
export const gameNames = sources.map(source => source.name);

export function readGames(read = load) {
  return sources.map((source, index) => {
    const key = `game${index + 1}`;
    return { state: read(`${key}:state`, null), progress: read(`${key}:progress`, null) };
  });
}

const countInRange = (count, total) => Number.isInteger(count) && count >= 0 && count <= total;

function collect(evidence, needs, solved) {
  for (const [id, parents] of Object.entries(needs)) {
    if (parents.every(parent => evidence.has(parent)) && solved(id)) evidence.add(id);
  }
}

function collectCampaign(evidence, campaign, saved) {
  if (saved?.version !== campaign.version || !Array.isArray(saved.solved)) return;
  for (const [index, [id, fields]] of Object.entries(campaign.levels).entries()) {
    const sheet = saved.solved[index];
    if (!sheet || Object.keys(sheet).length !== fields.length ||
        !fields.every(field => typeof sheet[field] === 'string' && sheet[field].length <= 24 && sheet[field].trim())) break;
    evidence.add(id);
  }
}

function inspect(source, game, { state, progress } = {}) {
  const total = source.focuses?.length ?? Object.keys(source.needs).length;
  const evidence = new Set();
  const result = (done, finished = done === total) => ({ game, name: source.name, done, total, finished, evidence });
  if (!state) {
    const valid = progress?.total === total && countInRange(progress.done, total);
    return result(valid ? progress.done : 0, false);
  }
  if (game === 1) {
    const cases = state.version === 3 ? state.cases : null;
    state = cases?.['lam-dao'] ?? state;
    if (state.v !== source.version || state.caseVersion !== source.caseVersion || !Array.isArray(state.opened)) return result(0);
    for (const point of state.opened) if (source.points.includes(point)) evidence.add(point);
    let done = 0;
    for (const focus of source.focuses) {
      const sheet = state.sheets?.[done];
      if (!focus.points.every(point => evidence.has(point)) || !focus.overlays.every(name => state.proofs?.[name])) break;
      if (!Array.isArray(sheet?.threads) || sheet.threads.length !== source.threadsPerFocus ||
          !sheet.threads.every(edge => Array.isArray(edge) && evidence.has(edge[0]) && evidence.has(edge[2])) ||
          !focus.fields.every(field => ['string', 'number'].includes(typeof sheet.answer?.[field]) && String(sheet.answer[field]).trim())) break;
      done++;
    }
    const west = cases?.['bac-tay'];
    if (done === total && west?.v === source.version && west.caseVersion === source.west.caseVersion && Array.isArray(west.opened)) {
      for (const [id, steps] of Object.entries(source.west.steps)) {
        if (west.opened.includes(id) && west.steps?.[id] === steps) evidence.add(id);
      }
    }
    return result(done);
  }
  if (game === 2) {
    if (state.v !== source.version || !source.scenes.includes(state.scene)) return result(0);
    const won = state.scene === source.winScene && state.flags?.won === true &&
      source.endings.filter(id => state.flags[`ending:${id}`] === true).length === 1;
    const cleared = id => state.flags?.[`done:${id}`] === true;
    collect(evidence, source.needs, id => cleared(id) && (id !== 'D3' || won));
    const done = evidence.size;
    if (state.extensionVersion === source.extension.version) collect(evidence, source.extension.needs, cleared);
    return result(done, done === total && won);
  }

  if (game === 3) {
    if (!compatible(state) || !Array.isArray(state.solved)) return result(0);
    collect(evidence, source.needs, id => state.solved.includes(id));
    const done = evidence.size;
    if (done !== total || !Array.isArray(state.seenEndings)) return result(done, false);
    const seen = source.endings.filter(id => state.seenEndings.includes(id));
    for (const id of seen) evidence.add(id);
    if (seen.includes(state.ending) && Array.isArray(state.coast?.solved)) {
      collect(evidence, source.coast.needs, id => state.coast.solved.includes(id) && sameRevision(state.coast, id, source.coast.revisions[id]));
    }
    return result(done, seen.length > 0);
  }

  if (state.version !== source.version) return result(0);
  collect(evidence, source.needs, id => game === 4 ? state.answers?.[id]?.ok === true : state.done?.[id] === true);
  const done = evidence.size;
  if (done === total) collectCampaign(evidence, source.campaign, state.campaign);
  return result(done);
}

export function crossref(saves) {
  const games = sources.map((source, index) => inspect(source, index + 1, saves?.[index] ?? undefined));
  const has = ({ game, id }) => games[game - 1].evidence.has(id);
  const links = catalogue.filter(link => has(link.from) && has(link.to));
  return { games, links };
}
