import { icons } from '../shared/icons.js';

// ponytail: icons giả định là chuỗi SVG/HTML; nếu là hàm, đổi chỗ dùng.
const ico = (k) => {
  const v = icons && icons[k];
  return typeof v === 'function' ? v() : v || '';
};

const REDUCED = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function h(tag, cls, attrs = {}, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (html != null) e.innerHTML = html;
  return e;
}

function btn(cls, label, content, onClick) {
  const b = h('button', cls, { type: 'button', 'aria-label': label });
  b.style.minWidth = '44px';
  b.style.minHeight = '44px';
  if (typeof content === 'string' && content.startsWith('<')) b.innerHTML = content;
  else b.textContent = content;
  b.addEventListener('click', onClick);
  return b;
}

function makeShake(el) {
  let t;
  return () => {
    if (REDUCED()) return;
    clearTimeout(t);
    el.classList.remove('lk-shake');
    void el.offsetWidth;
    el.classList.add('lk-shake');
    if (el.animate) {
      el.animate(
        [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-8px)' },
          { transform: 'translateX(8px)' },
          { transform: 'translateX(-6px)' },
          { transform: 'translateX(6px)' },
          { transform: 'translateX(0)' },
        ],
        { duration: 300 }
      );
    }
    t = setTimeout(() => el.classList.remove('lk-shake'), 300);
  };
}

function submit(onSubmit, value, shake, after) {
  const ok = onSubmit ? onSubmit(value) : false;
  if (!ok) shake();
  else if (after) after();
  return ok;
}

export function createNumberLock({ digits = 3, onSubmit } = {}) {
  const el = h('div', 'lk-lock lk-number', { role: 'group', 'aria-label': 'Ổ khoá số', tabindex: '0' });
  const display = h('div', 'lk-display', { 'aria-live': 'polite' });
  const cells = [];
  for (let i = 0; i < digits; i++) {
    const c = h('span', 'lk-cell', { 'aria-label': `Ô số ${i + 1}` });
    cells.push(c);
    display.appendChild(c);
  }
  const pad = h('div', 'lk-pad');
  let value = '';
  const shake = makeShake(el);

  const render = () => cells.forEach((c, i) => (c.textContent = value[i] || '_'));
  const add = (d) => {
    if (value.length < digits) {
      value += d;
      render();
    }
  };
  const del = () => {
    value = value.slice(0, -1);
    render();
  };
  const reset = () => {
    value = '';
    render();
  };
  const enter = () => {
    if (value.length < digits) return shake();
    submit(onSubmit, value, shake);
  };

  for (const d of '1234567890') pad.appendChild(btn('lk-key', `Số ${d}`, d, () => add(d)));
  pad.appendChild(btn('lk-key lk-del', 'Xoá', `${ico('close')}<span>Xoá</span>`, del));
  pad.appendChild(btn('lk-key lk-ok', 'Nhập', `${ico('check')}<span>Nhập</span>`, enter));

  el.addEventListener('keydown', (e) => {
    if (e.target !== el) return; // nút tự xử lý Enter/Space
    if (/^[0-9]$/.test(e.key)) add(e.key);
    else if (e.key === 'Backspace') {
      e.preventDefault();
      del();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      enter();
    }
  });

  el.append(display, pad);
  render();
  return { el, reset, shake };
}

export function createDialLock({ rings = [], onSubmit } = {}) {
  const el = h('div', 'lk-lock lk-dial', { role: 'group', 'aria-label': 'Ổ khoá quay' });
  const row = h('div', 'lk-rings');
  const shake = makeShake(el);
  const idx = rings.map(() => 0);
  const views = [];

  const render = (i) => {
    const chars = [...rings[i].chars];
    views[i].textContent = chars[idx[i]];
  };
  const step = (i, d) => {
    const n = [...rings[i].chars].length;
    idx[i] = (idx[i] + d + n) % n;
    render(i);
  };

  rings.forEach((_, i) => {
    const col = h('div', 'lk-ring', { role: 'spinbutton', tabindex: '0', 'aria-label': `Vòng ${i + 1}` });
    const view = h('div', 'lk-char', { 'aria-live': 'polite' });
    views.push(view);
    col.append(
      btn('lk-up', `Vòng ${i + 1} lên`, '▲', () => step(i, 1)),
      view,
      btn('lk-down', `Vòng ${i + 1} xuống`, '▼', () => step(i, -1))
    );
    col.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        step(i, 1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        step(i, -1);
      }
    });
    // vuốt dọc
    let y0 = null;
    col.style.touchAction = 'none';
    col.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      y0 = e.clientY;
    });
    col.addEventListener('pointerup', (e) => {
      if (y0 == null) return;
      const dy = e.clientY - y0;
      y0 = null;
      if (Math.abs(dy) > 20) step(i, dy < 0 ? 1 : -1);
    });
    col.addEventListener('pointercancel', () => (y0 = null));
    row.appendChild(col);
    render(i);
  });

  const open = btn('lk-ok', 'Mở', `${ico('check')}<span>Mở</span>`, () =>
    submit(onSubmit, rings.map((r, i) => [...r.chars][idx[i]]), shake)
  );

  const reset = () => {
    idx.fill(0);
    rings.forEach((_, i) => render(i));
  };

  el.append(row, open);
  return { el, reset, shake };
}

export function createSwitchLock({ count = 3, labels = [], onSubmit } = {}) {
  const el = h('div', 'lk-lock lk-switch', { role: 'group', 'aria-label': 'Ổ khoá công tắc' });
  const grid = h('div', 'lk-switches');
  const seq = h('div', 'lk-seq', { 'aria-live': 'polite' });
  const shake = makeShake(el);
  let order = [];
  const sw = [];

  const render = () => {
    sw.forEach((b, i) => {
      const pos = order.indexOf(i);
      const on = pos >= 0;
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('lk-on', on);
      b.querySelector('.lk-n').textContent = on ? String(pos + 1) : '';
    });
    seq.textContent = order.length ? 'Thứ tự: ' + order.map((i) => i + 1).join(' - ') : 'Chưa bấm công tắc nào';
  };

  for (let i = 0; i < count; i++) {
    const name = labels[i] != null ? labels[i] : `Công tắc ${i + 1}`;
    const b = btn('lk-sw', name, `<span class="lk-l"></span><span class="lk-n"></span>`, () => {
      if (!order.includes(i)) {
        order.push(i);
        render();
      }
    });
    b.querySelector('.lk-l').textContent = name;
    b.setAttribute('aria-pressed', 'false');
    sw.push(b);
    grid.appendChild(b);
  }

  const reset = () => {
    order = [];
    render();
  };
  const actions = h('div', 'lk-actions');
  actions.append(
    btn('lk-redo', 'Làm lại', `${ico('close')}<span>Làm lại</span>`, reset),
    btn('lk-ok', 'Nhập', `${ico('check')}<span>Nhập</span>`, () => {
      if (order.length < count) return shake();
      submit(onSubmit, order.slice(), shake);
    })
  );

  el.append(grid, seq, actions);
  render();
  return { el, reset, shake };
}

export const el = (tag, cls, text) => { const e = h(tag, cls); if (text != null) e.textContent = text; return e; };
export const ic = new Proxy({ ...icons, home: icons.back, replay: icons.fit, snd: icons.sound }, { get: (t, k) => t[k] ?? '' });
export { btn };
