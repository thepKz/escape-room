import dossier from '../../data/game1/case.json' with { type: 'json' };
import { indexPoints } from './case-loader.js';
import { clampShift } from './clocks.js';
import { scoreFocus, threadKey } from './focus.js';
import { applyTool, dueChills } from './tools.js';

export { dossier };
export const points = indexPoints(dossier);
const { focuses, overlays, scoring, clocks } = dossier;
export const documents = new Map(dossier.documents.map(doc => [doc.id, doc]));
export const progress = state => ({ done: state.done, total: focuses.length });
export const current = state => focuses[state.done];
export const sheet = state => state.sheets[state.done];
export const ended = state => state.done === focuses.length;
export const ledger = state => state.opened.map(id => {
  const { point, doc } = points.get(id);
  return { id, doc, point, facts: point.facts ?? {} };
});

export function fresh() {
  return {
    v: 2, caseVersion: dossier.version, intro: false, quiet: false,
    view: { page: 'desk' }, desk: {}, notes: {}, marks: [],
    opened: [], steps: {}, chills: [], shift: clocks.initialShift, drafts: {}, proofs: {},
    done: 0, idle: 0, early: null, pin: '',
    sheets: focuses.map(() => ({ threads: [], answer: {}, hints: 0, errors: 0, wait: 0, first: null })),
  };
}

export function nextAction(state, id) {
  return points.get(id)?.point.actions[state.steps[id] ?? 0];
}

export function alignment(state, name) {
  const values = state.drafts[name] ?? {};
  return 'shift' in overlays[name].expected ? { ...values, shift: state.shift } : values;
}

function fits(name, values, opened) {
  const { expected, points: required } = overlays[name];
  return required.every(id => opened.includes(id)) && Object.entries(expected).every(([field, value]) =>
    JSON.stringify(values?.[field]) === JSON.stringify(value));
}

export function grade(state, number = state.done) {
  const { threads, answer } = state.sheets[number];
  return scoreFocus(dossier, focuses[number].id, threads, answer, {
    opened: state.opened,
    signed: focuses.slice(0, state.done).map(focus => focus.id),
    overlays: Object.keys(overlays).filter(name => fits(name, state.proofs[name], state.opened)),
  });
}

export const cost = form => scoring.hintCosts.slice(0, form.hints).reduce((sum, price) => sum + price, 0);
export const total = state => Math.max(0, state.sheets.reduce((sum, form, number) =>
  sum + (number < state.done ? grade(state, number).score : 0) - cost(form), 0));
export const hintWait = state => Math.max(0, Math.min(state.early ?? Infinity,
  ([120, 240, 420][sheet(state)?.hints] ?? 0) - state.idle));

function editSheet(state, patch) {
  const sheets = [...state.sheets];
  sheets[state.done] = { ...sheet(state), ...patch };
  return { ...state, sheets };
}

export function threadError(state, edge) {
  const [from, relation, to] = edge;
  if (ended(state)) return 'Hồ sơ đã khép.';
  if (sheet(state).threads.length >= scoring.threadsPerFocus) return 'Đã đủ bốn dây. Gỡ một dây để thử lại.';
  if (![from, to].every(id => state.opened.includes(id))) return 'Chọn hai vị trí đã mở.';
  if (from === to) return 'Hai đầu chỉ phải khác nhau.';
  if (!scoring.relations.includes(relation)) return 'Chọn quan hệ giữa hai đầu chỉ.';
  if (sheet(state).threads.some(old => threadKey(scoring, old) === threadKey(scoring, edge))) return 'Dây này đã có.';
  return '';
}

export function blocked(state) {
  const focus = current(state), form = sheet(state);
  if (!focus) return 'Đã ký hết.';
  if (form.wait) return `Thử lại sau ${form.wait} giây.`;
  if (focus.overlays.some(name => !state.proofs[name])) return 'Chưa kiểm đủ các phép chồng.';
  if (form.threads.length !== scoring.threadsPerFocus) return 'Còn bằng chứng chưa nối. Mỗi mục cần một dây.';
  if (Object.keys(focus.fields).some(key => !String(form.answer[key] ?? '').trim())) return 'Vẫn còn ô trống.';
  return '';
}

function submit(state) {
  if (blocked(state)) return state;
  const form = sheet(state);
  const result = grade(state);
  if (result.complete) {
    const done = state.done + 1;
    return { ...state, done, pin: '', idle: 0, early: null, view: { page: done === focuses.length ? 'report' : 'focus' } };
  }
  const errors = form.errors + 1;
  const first = form.first ?? { answer: form.answer, missing: result.missing };
  return editSheet(state, { first, errors, wait: errors % 3 === 0 ? 20 : 0 });
}

export function play(state, event) {
  const { id, type, name, value } = event;
  switch (type) {
    case 'start': return { ...state, intro: true };
    case 'quiet': return { ...state, quiet: !!value };
    case 'view': return { ...state, view: value };
    case 'desk': return { ...state, desk: value };
    case 'note': return { ...state, notes: { ...state.notes, [id]: value } };
  }
  if (ended(state)) return state;
  const form = sheet(state), focus = current(state);
  switch (type) {
    case 'act': {
      const result = applyTool(points.get(id)?.point, event.action, state.steps[id]);
      if (!result.ok) return state;
      const steps = { ...state.steps, [id]: result.step };
      if (!result.complete) return { ...state, steps };
      const opened = [...state.opened, id];
      const chills = dueChills(dossier, new Set(opened), new Set(state.chills));
      return { ...state, opened, steps, idle: 0, early: null, chills: [...state.chills, ...chills.map(chill => chill.id)] };
    }
    case 'mark': {
      if (!state.opened.includes(id)) return state;
      const marks = state.marks.includes(id) ? state.marks.filter(pointId => pointId !== id) : [...state.marks, id];
      return { ...state, marks };
    }
    case 'shift': return Number.isFinite(value) ? { ...state, shift: clampShift(dossier, value) } : state;
    case 'tune': {
      if (!Object.hasOwn(overlays, name)) return state;
      const draft = { ...state.drafts[name], ...value };
      return { ...state, drafts: { ...state.drafts, [name]: draft } };
    }
    case 'check': {
      if (!Object.hasOwn(overlays, name)) return state;
      const attempt = alignment(state, name);
      if (!fits(name, attempt, state.opened)) return state;
      return { ...state, idle: 0, early: null, proofs: { ...state.proofs, [name]: attempt } };
    }
    case 'pin': return !id || state.opened.includes(id) ? { ...state, pin: id } : state;
    case 'thread': {
      if (threadError(state, value)) return state;
      return editSheet({ ...state, pin: '' }, { threads: [...form.threads, value] });
    }
    case 'remove': return editSheet(state, { threads: form.threads.filter((edge, index) => index !== value) });
    case 'answer': {
      if (!Object.hasOwn(focus.fields, name)) return state;
      return editSheet(state, { answer: { ...form.answer, [name]: value } });
    }
    case 'tick': {
      if (!Number.isFinite(value) || value <= 0) return state;
      const idle = Math.min(420, state.idle + value);
      const early = state.early === null ? null : Math.max(0, state.early - value);
      return editSheet({ ...state, early, idle }, { wait: Math.max(0, form.wait - value) });
    }
    case 'request': return state.early === null && hintWait(state) ? { ...state, early: 20 } : state;
    case 'hint': {
      if (form.hints >= focus.hints.length || hintWait(state)) return state;
      return editSheet({ ...state, early: null }, { hints: form.hints + 1 });
    }
    case 'submit': return submit(state);
    default: return state;
  }
}

export function restore(raw) {
  let state = fresh();
  if (raw?.v !== state.v || raw.caseVersion !== dossier.version || !Array.isArray(raw.opened) ||
      !Array.isArray(raw.sheets) || raw.sheets.length !== focuses.length) return state;
  try {
    for (const id of new Set([...raw.opened, ...Object.keys(raw.steps)])) {
      if (!points.has(id)) continue;
      for (const action of points.get(id).point.actions.slice(0, raw.steps[id])) {
        state = play(state, { type: 'act', action, id });
      }
    }
    const proofs = Object.fromEntries(Object.entries(raw.proofs).filter(([name, proof]) =>
      Object.hasOwn(overlays, name) && fits(name, proof, state.opened)));
    const restored = { ...state, ...raw, done: 0, proofs, opened: state.opened, steps: state.steps,
      chills: state.chills, shift: Number.isInteger(raw.shift) ? clampShift(dossier, raw.shift) : clocks.initialShift };
    if (!raw.view?.page || !raw.drafts || !raw.desk || !raw.notes || !Array.isArray(raw.marks)) return fresh();
    for (const form of raw.sheets) {
      if (!Array.isArray(form.threads) || !form.answer || !Number.isInteger(form.hints) || form.hints < 0 || form.hints > 3) return fresh();
    }
    while (restored.done < raw.done && !ended(restored) && grade(restored).complete) restored.done++;
    return restored;
  } catch { return fresh(); }
}
