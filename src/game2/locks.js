// Ba ổ khoá cảm ứng. Mỗi hàm trả {el, reset(), shake()}.
// onSubmit(value) -> true/false do engine quyết. Đáp án không có trong DOM.
import { icons } from '../shared/icons.js';

const sv = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

export const ic = {
  ...icons,
  up: sv('<path d="M6 15l6-6 6 6"/>'),
  down: sv('<path d="M6 9l6 6 6-6"/>'),
  del: sv('<path d="M9 5h11v14H9l-6-7z"/><path d="M13 9l4 6M17 9l-4 6"/>'),
  home: sv('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'),
  replay: sv('<path d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5"/>'),
  item: sv('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>'),
};

export const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

export const btn = (cls, label, html, fn) => {
  const b = el('button', cls);
  b.type = 'button';
  if (label) b.setAttribute('aria-label', label);
  b.innerHTML = html;
  b.addEventListener('click', fn);
  return b;
};

function shell(cls, onSubmit) {
  const root = el('div', `lock ${cls}`);
  const msg = el('p', 'lock-msg');
  msg.setAttribute('role', 'status');
  let timer;
  const shake = () => {
    root.classList.remove('shake');
    void root.offsetWidth;
    root.classList.add('shake');
    clearTimeout(timer);
    timer = setTimeout(() => root.classList.remove('shake'), 450);
  };
  const submit = (value) => {
    const ok = onSubmit(value);
    msg.textContent = ok ? '' : 'Chưa đúng. Thử lại.';
    if (!ok) shake();
    return ok;
  };
  return { root, msg, shake, submit };
}

// Bàn phím số. Giá trị gửi đi: chuỗi chữ số.
export function createNumberLock({ digits = 4, onSubmit }) {
  const { root, msg, shake, submit } = shell('lock-num', onSubmit);
  let v = '';
  const disp = el('div', 'lock-display');
  disp.setAttribute('role', 'group');
  const cells = Array.from({ length: digits }, () => disp.appendChild(el('span', 'cell')));
  cells.forEach((c) => c.setAttribute('aria-hidden', 'true'));

  const paint = () => {
    cells.forEach((c, i) => {
      c.textContent = v[i] ?? '';
      c.classList.toggle('on', i === v.length);
