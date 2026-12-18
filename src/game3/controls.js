import { audio } from '../shared/audio.js';
import { judge } from './puzzles/rules.js';

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = value => String(value).replace(/[&<>"']/g, char => entities[char]);

export const signed = number => number > 0 ? `+${number}` : String(number).replace('-', '−');
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const times = (count, render) => Array.from({ length: count }, (_, index) => render(index)).join('');
export const valid = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

export function key(command, content, selected, label = '', attrs = {}) {
  const pressed = selected === undefined ? '' : `aria-pressed="${!!selected}"`;
  const extra = Object.entries(attrs).map(([name, value]) => `${name}="${esc(value)}"`).join(' ');
  return `<button data-key="${esc(command)}" ${pressed} ${label ? `aria-label="${esc(label)}"` : ''} ${extra}>${esc(content)}</button>`;
}

export function options(values, current) {
  return values.map(([value, label]) => `<option value="${esc(value)}" ${value === current ? 'selected' : ''}>${esc(label)}</option>`).join('');
}

export function stepper(name, title, center) {
  return `<div class="stepper">${key(`${name}:-1`, '−', undefined, `Giảm ${title}`)}${center}${key(`${name}:1`, '+', undefined, `Tăng ${title}`)}</div>`;
}

export function slider(name, title, value, min, max, graphic, className = '') {
  return `<div tabindex="0" role="slider" data-step="${esc(name)}" aria-label="${esc(title)}" aria-valuenow="${esc(value)}" aria-valuemin="${esc(min)}" aria-valuemax="${esc(max)}" class="${esc(className)}">${graphic}</div>`;
}

function pick(scale, clientX) {
  const peaks = scale.dataset.pick === 'peak';
  let distance = Infinity;
  let nearest;
  for (const mark of scale.querySelectorAll(peaks ? '[data-drop]' : '[data-run]')) {
    const { left, right } = mark.getBoundingClientRect();
    const delta = peaks ? Math.abs(clientX - (left + right) / 2) : Math.max(left - clientX, clientX - right, 0);
    if (delta < distance) {
      distance = delta;
      nearest = mark;
    }
  }
  return nearest;
}

function dropTarget({ clientX, clientY }) {
  const element = document.elementFromPoint(clientX, clientY);
  const scale = element?.closest('[data-pick]');
  return scale ? pick(scale, clientX) : element?.closest('[data-drop]');
}

export function mount(box, device, { draft, change, report, track }) {
  let state = draft && device.valid(draft) ? draft : structuredClone(device.initial);
  const controller = new AbortController();
  const listen = (event, handler) => box.addEventListener(event, handler, { signal: controller.signal });
  let gesture;
  let ignoreClick = false;

  function draw() {
    const active = document.activeElement;
    const focus = box.contains(active) && active !== box ? active.dataset : null;
    box.innerHTML = device.render(state);
    if (focus) {
      for (const attr of ['step', 'key', 'field']) {
        if (!focus[attr]) continue;
        const replacement = box.querySelector(`[data-${attr}="${CSS.escape(focus[attr])}"]:not(:disabled)`);
        (replacement || box.querySelector('button:enabled, input, select'))?.focus({ preventScroll: true });
        break;
      }
    }
  }

  function announce(message) {
    const status = device.status(state);
    report(message || device.summary?.(state) || '', false, status);
  }

  function run(command, value, redraw = true) {
    track.stop();
    const [action, argument] = command.split(':');
    const message = device.act(state, action, argument, value, box);
    if (redraw) draw();
    announce(message);
    change(state);
  }

  listen('click', event => {
    if (ignoreClick && event.detail) return;
    const scale = event.target.closest('[data-pick]');
    if (scale) {
      const mark = pick(scale, event.clientX);
      return run(mark.dataset.key ?? `run:${mark.dataset.run}`);
    }
    const button = event.target.closest('[data-key]');
    if (button) run(button.dataset.key);
    else if (event.target.dataset.field && device.point) {
      device.point(state, event.target, box);
      announce();
      change(state);
    }
  });
  listen('input', event => {
    const field = event.target.dataset.field;
    if (field && !event.target.matches('select, [type="range"]')) run(field, event.target.value, false);
  });
  listen('change', event => {
    const field = event.target.dataset.field;
    if (field && event.target.matches('select, [type="range"]')) run(field, event.target.value);
  });
  listen('focusin', event => device.focus?.(state, event.target.dataset.field));
  listen('keydown', event => {
    const name = event.target.dataset.step;
    if (name && device.confirm?.(state, name) && ['Enter', ' '].includes(event.key)) {
      event.preventDefault();
      run(device.confirm(state, name));
      return;
    }
    const delta = { ArrowUp: 1, ArrowRight: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
    if (name && delta) {
      event.preventDefault();
      run(`${name}:${delta}`);
    }
  });
  listen('wheel', event => {
    const current = document.activeElement;
    if (!current.dataset.step || !current.contains(event.target) || event.ctrlKey) return;
    event.preventDefault();
    run(`${current.dataset.step}:${-Math.sign(event.deltaY)}`);
  });

  listen('pointerdown', event => {
    ignoreClick = false;
    const source = event.target.closest('[data-drag],[data-step]');
    if (!source || source.hasAttribute('data-plot') || event.button !== 0 || !event.isPrimary) return;
    source.setPointerCapture(event.pointerId);
    gesture = {
      id: event.pointerId, source: source.dataset.pick === 'run' ? pick(source, event.clientX).dataset.run : source.dataset.drag || source.dataset.step,
      left: event.clientX, top: event.clientY, rect: source.getBoundingClientRect(), steps: 0,
    };
  });
  listen('pointermove', event => {
    if (!gesture || event.pointerId !== gesture.id || !event.buttons) return;
    const { source, rect, left, top } = gesture;
    const across = event.clientX - left;
    const down = event.clientY - top;
    if (!ignoreClick && Math.hypot(across, down) < 6) return;
    if (!ignoreClick) box.setPointerCapture(gesture.id);
    ignoreClick = true;
    if (device.drag) {
      const [command, steps] = device.drag({ source, across, down, rect, left, top, box }) || [];
      if (command && steps !== gesture.steps) {
        run(`${command}:${steps - gesture.steps}`);
        gesture.steps = steps;
      }
    }
    const target = dropTarget(event);
    box.querySelector('.drag-over')?.classList.remove('drag-over');
    if (target && box.contains(target)) target.classList.add('drag-over');
  });
  listen('pointerup', event => {
    if (event.pointerId !== gesture?.id) return;
    if (ignoreClick) {
      const target = dropTarget(event);
      box.querySelector('.drag-over')?.classList.remove('drag-over');
      if (target && box.contains(target)) run('drop:' + gesture.source, target.dataset.drop ?? target.dataset.run);
    }
    gesture = null;
  });
  listen('pointercancel', () => { gesture = null; box.querySelector('.drag-over')?.classList.remove('drag-over'); });
  const read = () => device.read(state);
  draw();
  announce();
  return {
    read,
    reset() {
      track.stop();
      state = structuredClone(device.initial);
      draw();
      announce('Đã đặt lại máy.');
      change(state);
    },
    check: (puzzle, results) => judge(puzzle, read(), results),
    stop() { track.stop(); device.stop?.(box); },
    destroy() { controller.abort(); track.stop(); },
  };
}

export function ringDrag({ source, rect, left, top, across, down }, size) {
  const horizontal = left - rect.left - rect.width / 2;
  const vertical = top - rect.top - rect.height / 2;
  const turn = Math.atan2(vertical + down, horizontal + across) - Math.atan2(vertical, horizontal);
  const angle = Math.atan2(Math.sin(turn), Math.cos(turn));
  return [source, Math.round(angle * size / (2 * Math.PI)) || 0];
}
