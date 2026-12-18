import { bindDrag } from '../drag.js';

export const two = (value) => String(value).padStart(2, '0');
export const series = (count, draw) => Array.from({ length: count }, (_, index) => draw(index)).join('');
export const art = (name) => `<img class="part" src="./img/item-${name}.webp" draggable="false" alt="">`;
export const key = (action, content, attrs = '') =>
  `<button type="button" data-act="${action}" ${attrs}>${content}</button>`;
export const pressed = (active) => `aria-pressed="${!!active}"`;
export const slide = (name, label, value, min, max) =>
  `<label class="slide">${label}<input type="range" aria-label="${label}" data-act="${name}" min="${min}" max="${max}" value="${value}"></label>`;

export function place(slots, action, target) {
  if (target != null && !(Number(target) >= 0 && Number(target) < slots.length)) return slots;
  const next = slots.slice();
  if (action.startsWith('slot:')) {
    const index = Number(action.slice(5));
    if (!target) next[index] = '';
    else [next[index], next[target]] = [next[target], next[index]];
  } else {
    const index = target == null ? next.indexOf('') : Number(target);
    if (index < 0) return slots;
    const old = next.indexOf(action);
    if (old >= 0 && target == null) return slots;
    if (old >= 0) next[old] = next[index];
    next[index] = action;
  }
  return next;
}

export function socket(index, content, label) {
  return key(`slot:${index}`, content, `data-drag data-drop="${index}" aria-label="${label}"`);
}

function validDraft(value, template) {
  if (template === null) return value === null || Number.isFinite(value);
  if (Array.isArray(template)) {
    if (!Array.isArray(value)) return false;
    if (!template.length) return value.every((entry) => /^echo[0-8][CTV]$/.test(entry));
    return value.length === template.length && template.every((part, index) => validDraft(value[index], part));
  }
  if (typeof template === 'object') {
    return !!value && Object.keys(template).every((name) => validDraft(value[name], template[name]));
  }
  if (typeof template === 'string') return typeof value === 'string' && /^[A-Z0-9]{0,4}$/.test(value);
  return typeof value === typeof template;
}

export function instrument({ initial, move, view, encode, submit, miss }) {
  function mount({ draft, onChange, onSubmit, sound }) {
    const el = document.createElement('div');
    el.className = 'instrument';
    const controller = new AbortController();
    const { signal } = controller;
    let state = validDraft(draft, initial) ? draft : structuredClone(initial);
    el.innerHTML = `<div class="apparatus"></div><p class="miss" role="status"></p>
      <div class="attempt">${key('reset', 'Đặt lại')}${key('submit', submit, 'class="primary"')}</div>`;
    const body = el.querySelector('.apparatus');
    const failure = el.querySelector('.miss');
    const tryButton = el.querySelector('[data-act="submit"]');

    function paint(live = false) {
      failure.textContent = '';
      tryButton.disabled = encode(state) == null;
      if (live) {
        const next = document.createElement('template');
        next.innerHTML = view(state);
        const readings = next.content.querySelectorAll('[data-reading]');
        body.querySelectorAll('[data-reading]').forEach((reading, index) => reading.replaceWith(readings[index]));
        return;
      }
      const focus = body.contains(document.activeElement) && document.activeElement.dataset.act;
      body.innerHTML = view(state);
      if (focus) {
        const same = body.querySelector(`[data-act="${focus}"]:enabled`);
        (same || body.querySelector('button:enabled, input') || tryButton).focus({ preventScroll: true });
      }
    }
    function apply(action, target, swipe, live = false) {
      if (action === 'submit') {
        const value = encode(state);
        if (value == null) return;
        const result = onSubmit(value);
        if (!result.ok) failure.textContent = typeof miss === 'function' ? miss(state) : miss;
        return;
      }
      state = action === 'reset' ? structuredClone(initial) : move(state, action, target, swipe);
      onChange(state);
      if (!live) sound(action);
      paint(live);
    }
    el.addEventListener('click', (event) => {
      const control = event.target.closest('button[data-act], output[data-swipe], [data-step]');
      if (control) apply(control.dataset.act ?? control.dataset.step);
    }, { signal });
    el.addEventListener('input', ({ target }) => {
      if (target.dataset.act) apply(target.dataset.act, target.value === '' ? null : target.valueAsNumber, null, true);
    }, { signal });
    bindDrag(el, (source, over, swipe) => {
      if (source.hasAttribute('data-swipe') || over) apply(source.dataset.act, over?.dataset.drop, swipe);
    }, signal);
    try { paint(); } catch (error) {
      if (state !== draft) throw error;
      state = structuredClone(initial);
      paint();
    }
    return { el, reset: () => apply('reset'), destroy: () => controller.abort() };
  }
  return Object.assign(mount, { initial, move, view, encode });
}
