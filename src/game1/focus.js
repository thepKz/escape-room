import { indexPoints } from './case-loader.js';

export function threadKey(scoring, [from, relation, to]) {
  return scoring.symmetric.includes(relation) && from > to
    ? `${to}|${relation}|${from}` : `${from}|${relation}|${to}`;
}

export function scoreFocus(data, focusId, threads = [], answer = {}, context = {}) {
  const focus = data.focuses.find(item => item.id === focusId);
  if (!focus) throw new Error(`Không có trọng điểm ${focusId}`);
  const { scoring } = data;
  const index = indexPoints(data);
  const revealed = new Set(context.opened ?? index.keys());
  const source = id => index.get(id)?.point.source ?? index.get(id)?.doc.id;
  const key = edge => threadKey(scoring, edge);
  const unique = new Map();
  const extra = [], missing = [];
  let invalid = threads.length > scoring.threadsPerFocus;
  for (const thread of threads) {
    const edge = Array.isArray(thread) ? thread : [thread.a, thread.rel, thread.b];
    const [from, relation, to] = edge;
    if (edge.length !== 3 || !scoring.relations.includes(relation) || !revealed.has(from) ||
        !revealed.has(to) || unique.has(key(edge)) || from === to) {
      invalid = true;
      extra.push(edge);
    } else if (source(from) === source(to)) extra.push(edge);
    else unique.set(key(edge), edge);
  }
  const matched = focus.evidence.map((group, position) => {
    const match = group.map(edge => unique.get(key(edge))).find(Boolean);
    if (match) unique.delete(key(match));
    else missing.push({ group: position });
    return match;
  });
  extra.push(...unique.values());
  for (const [field, value] of Object.entries(focus.answer)) {
    if (String(answer[field] ?? '').trim() !== String(value)) missing.push({ field });
  }
  for (const name of focus.overlays) {
    if (context.overlays && !context.overlays.includes(name)) missing.push({ overlay: name });
  }
  for (const prior of focus.requires) {
    if (context.signed && !context.signed.includes(prior)) missing.push({ prior });
  }
  const complete = !invalid && !missing.length && !extra.length && threads.length === scoring.threadsPerFocus;
  const bonus = focus.completeBonus ?? scoring.completeBonus;
  const score = invalid ? 0 : matched.filter(Boolean).length * scoring.perGroup + (complete ? bonus : 0);
  const max = scoring.threadsPerFocus * scoring.perGroup + bonus;
  return { score, max, complete, matched, missing, extra, explanation: complete ? focus.explanation : focus.retry };
}
