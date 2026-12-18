import island from '../../data/game1/cases/lam-dao/case.json' with { type:'json' };
import islandBoard from '../../data/game1/cases/lam-dao/board.json' with { type:'json' };
import shore from '../../data/game1/cases/bac-tay/case.json' with { type:'json' };
import shoreBoard from '../../data/game1/cases/bac-tay/board.json' with { type:'json' };
import { indexPoints } from './case-loader.js';
import { clampShift } from './clocks.js';
import { scoreFocus, threadKey } from './focus.js';
import { audience } from './turns.js';
import { applyTool, dueChills } from './tools.js';

export function createGame(dossier, layout) {
  const positions = new Map(layout.documents.map(position => [position.id, position]));
  const watch = new Map(layout.watch.map(person => [person.doc, person]));
  const points = indexPoints(dossier);
  const { focuses, overlays, scoring, clocks } = dossier;
  const documents = new Map(dossier.documents.map(doc => [doc.id, doc]));
  const progress = state => ({ done: state.done, total: focuses.length });
  const current = state => focuses[state.done];
  const sheet = state => state.sheets[state.done];
  const ended = state => state.done === focuses.length;
  const ledger = state => state.opened.map(id => {
    const { point, doc } = points.get(id);
    return { id, doc, point, facts: point.facts ?? {} };
  });

  function fresh() {
    return {
      v: 2, caseVersion: dossier.version, intro: false, quiet: false,
      view: { page: 'desk' }, desk: {}, notes: {}, marks: [],
      opened: [], steps: {}, chills: [], shift: clocks.initialShift, drafts: {}, proofs: {},
      done: 0, idle: 0, early: null, pin: '',
      sheets: focuses.map(() => ({ threads: [], answer: {}, hints: 0, errors: 0, wait: 0, first: null })),
    };
  }

  function nextAction(state, id) {
    return points.get(id)?.point.actions[state.steps[id] ?? 0];
  }

  function alignment(state, name) {
    const values = state.drafts[name] ?? {};
    return 'shift' in overlays[name].expected ? { ...values, shift: state.shift } : values;
  }

  function fits(name, values, opened) {
    const { expected, points: required } = overlays[name];
    return required.every(id => opened.includes(id)) && Object.entries(expected).every(([field, value]) =>
      field === 'pins' ? Array.isArray(values?.pins) && values.pins.length === value.length &&
        new Set(values.pins).size === value.length && value.every(id => values.pins.includes(id)) :
        JSON.stringify(values?.[field]) === JSON.stringify(value));
  }

  function grade(state, number = state.done) {
    const { threads, answer } = state.sheets[number];
    return scoreFocus(dossier, focuses[number].id, threads, answer, {
      opened: state.opened,
      signed: focuses.slice(0, state.done).map(focus => focus.id),
      overlays: Object.keys(overlays).filter(name => fits(name, state.proofs[name], state.opened)),
    });
  }

  const cost = form => scoring.hintCosts.slice(0, form.hints).reduce((sum, price) => sum + price, 0);
  const total = state => Math.max(0, state.sheets.reduce((sum, form, number) =>
    sum + (number < state.done ? grade(state, number).score : 0) - cost(form), 0));
  const hintWait = state => Math.max(0, Math.min(state.early ?? Infinity,
    ([120, 240, 420][sheet(state)?.hints] ?? 0) - state.idle));

  function editSheet(state, patch) {
    const sheets = [...state.sheets];
    sheets[state.done] = { ...sheet(state), ...patch };
    return { ...state, sheets };
  }

  function threadError(state, edge) {
    if (!Array.isArray(edge) || edge.length !== 3) return 'Dây không hợp lệ.';
    const [from, relation, to] = edge;
    if (ended(state)) return 'Hồ sơ đã khép.';
    if (sheet(state).threads.length >= scoring.threadsPerFocus) return 'Đã đủ bốn dây. Gỡ một dây để thử lại.';
    if (![from, to].every(id => state.opened.includes(id))) return 'Chọn hai dòng bạn đã đọc.';
    if (from === to) return 'Bạn cần chọn hai dòng khác nhau.';
    if (!scoring.relations.includes(relation)) return 'Hai dòng này có khớp nhau không?';
    if (sheet(state).threads.some(old => threadKey(scoring, old) === threadKey(scoring, edge))) return 'Bạn đã nối hai dòng này rồi.';
    return '';
  }

  function blocked(state) {
    const focus = current(state), form = sheet(state);
    if (!focus) return 'Đã ký hết.';
    if (form.wait) return `Thử lại sau ${form.wait} giây.`;
    if (focus.overlays.some(name => !state.proofs[name])) return 'Bạn cần so hai tờ trước.';
    if (form.threads.length !== scoring.threadsPerFocus) return 'Chọn Nối ý rồi ghép đủ bốn cặp.';
    const empty = Object.keys(focus.fields).find(key => !String(form.answer[key] ?? '').trim());
    if (empty) return `Bạn còn thiếu ô “${focus.fields[empty].label}” trong Trả lời.`;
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

  function play(state, event) {
    const { id, type, name, value } = event;
    switch (type) {
      case 'start': return { ...state, intro: true };
      case 'audience': return ended(state) && Object.hasOwn(audience, value) ? { ...state, audience:value } : state;
      case 'quiet': return { ...state, quiet: !!value };
      case 'view': return { ...state, view: value };
      case 'desk': return { ...state, desk: value };
      case 'note': return { ...state, notes: { ...state.notes, [id]: value } };
    }
    if (ended(state)) return state;
    const form = sheet(state), focus = current(state);
    switch (type) {
      case 'inspect': {
        const doc = documents.get(id);
        if (!doc) return state;
        let next = state;
        for (const point of doc.points) {
          if (point.detail && point.detail.tool !== event.tool) continue;
          if (point.actions.includes('tear') || (doc.id.startsWith('B') && point.actions.includes('stamp'))) continue;
          for (const action of point.actions.slice(state.steps[point.id] ?? 0)) {
            next = play(next, { type:'act', id:point.id, action });
          }
        }
        return next;
      }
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
        const wait = Math.max(0, form.wait - value);
        if (idle === state.idle && early === state.early && wait === form.wait) return state;
        return editSheet({ ...state, early, idle }, { wait });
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

  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const count = (value, max) => Number.isSafeInteger(value) && value >= 0 && value <= max;

  function validForm(form, focus) {
    const answer = fields => record(fields) && Object.entries(fields).every(([name, value]) =>
      Object.hasOwn(focus.fields, name) && (typeof value === 'string' || Number.isFinite(value)));
    const missing = item => record(item) && Object.keys(item).length === 1 &&
      (count(item.group, focus.slots.length - 1) || (typeof item.field === 'string' && Object.hasOwn(focus.fields, item.field)));
    return record(form) && answer(form.answer) && Array.isArray(form.threads) && count(form.hints, focus.hints.length) &&
      count(form.wait, 20) && count(form.errors, Number.MAX_SAFE_INTEGER) && (form.errors === 0 ? form.first === null :
        answer(form.first?.answer) && Array.isArray(form.first.missing) && form.first.missing.every(missing));
  }

  function restore(raw) {
    let state = fresh();
    if (raw?.v !== state.v || raw.caseVersion !== dossier.version || !count(raw.done, focuses.length) ||
        !Array.isArray(raw.sheets) || raw.sheets.length !== focuses.length || !record(raw.steps) ||
        !Array.isArray(raw.opened) || new Set(raw.opened).size !== raw.opened.length ||
        !Array.isArray(raw.marks) || !raw.marks.every(id => raw.opened.includes(id)) ||
        (raw.pin !== '' && !raw.opened.includes(raw.pin)) || !count(raw.idle, 420) ||
        (raw.early !== null && !count(raw.early, 20)) || !Number.isInteger(raw.shift) ||
        typeof raw.intro !== 'boolean' || typeof raw.quiet !== 'boolean' || typeof raw.view?.page !== 'string' ||
        ![raw.desk, raw.notes, raw.drafts, raw.proofs].every(record) ||
        !Object.values(raw.notes).every(note => typeof note === 'string') ||
        (raw.desk.moved != null && (!record(raw.desk.moved) || !Object.entries(raw.desk.moved).every(([id, pos]) =>
          documents.has(id) && Number.isFinite(pos?.x) && Number.isFinite(pos?.y))))) return state;
    for (const id of new Set([...raw.opened, ...Object.keys(raw.steps)])) {
      const actions = points.get(id)?.point.actions;
      const step = raw.steps[id];
      if (!actions || !count(step, actions.length) || !step || raw.opened.includes(id) !== (step === actions.length)) return fresh();
      for (const action of actions.slice(0, step)) state = play(state, { type:'act', action, id });
    }
    for (const [name, draft] of Object.entries(raw.drafts)) {
      if (!Object.hasOwn(overlays, name) || !record(draft) || (draft.columns != null && !Array.isArray(draft.columns)) ||
          (draft.pins != null && (!Array.isArray(draft.pins) || !draft.pins.every(id => state.opened.includes(id))))) return fresh();
    }
    for (const [name, proof] of Object.entries(raw.proofs)) {
      if (!Object.hasOwn(overlays, name) || !fits(name, proof, state.opened)) return fresh();
    }
    const restored = { ...raw, done:0, chills:state.chills, shift:clampShift(dossier, raw.shift), sheets:state.sheets };
    for (const [index, form] of raw.sheets.entries()) {
      if (!validForm(form, focuses[index])) return fresh();
      if (index > raw.done && (form.threads.length || form.errors || form.hints || form.wait || Object.keys(form.answer).length)) return fresh();
      for (const edge of form.threads) {
        if (threadError(restored, edge)) return fresh();
        sheet(restored).threads.push(edge);
      }
      restored.sheets[index] = form;
      if (index < raw.done) {
        if (!grade(restored).complete) return fresh();
        restored.done++;
      }
    }
    if (!ended(restored) || !Object.hasOwn(audience, restored.audience)) delete restored.audience;
    if (ended(restored) && ['thread', 'focus'].includes(restored.view.page)) restored.view = { page:'report' };
    return restored;
  }
  return {
    dossier, layout, positions, watch, points, documents, progress, current, sheet, ended, ledger, fresh,
    nextAction, alignment, grade, cost, total, hintWait, threadError, blocked, play, restore,
  };
}

export const cases = {
  'lam-dao': createGame(island, islandBoard),
  'bac-tay': createGame(shore, shoreBoard),
};

export const {
  dossier, points, documents, progress, current, sheet, ended, ledger, fresh,
  nextAction, alignment, grade, cost, total, hintWait, threadError, blocked, play, restore,
} = cases['lam-dao'];
