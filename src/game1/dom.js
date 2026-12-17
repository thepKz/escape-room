import { icons } from '../shared/icons.js';

export const h = (t, p = {}, ...k) => {
  const e = document.createElement(t);
  for (const [a, v] of Object.entries(p)) {
    if (a.startsWith('aria-') || a.startsWith('data-') || a === 'role') e.setAttribute(a, v);
    else e[a] = v;
  }
  e.append(...k.flat(2).filter((x) => x != null && x !== false));
  return e;
};

export const ico = (n) => { const i = h('i'); i.innerHTML = icons[n] ?? ''; return i; };

// actions: [[nhãn, fn, chính?]]. fn trả false thì không đóng.
export function dialog(root, { title, body = [], actions = [], closable = true, cls = '' }) {
  let box;
  const close = () => { if (root.firstChild === box) { root.hidden = true; root.replaceChildren(); } };
  const x = h('button', { type: 'button', className: 'x', 'aria-label': 'Đóng', onclick: close, 'data-close': '' }, ico('close'));
  box = h('div', { className: `card ${cls}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title, tabIndex: -1 },
    h('div', { className: 'card-h' }, h('h2', { textContent: title }), closable ? x : null),
    h('div', { className: 'card-b' }, body),
    actions.length ? h('div', { className: 'card-a' }, actions.map(([t, fn, pri]) =>
      h('button', { type: 'button', className: 'btn' + (pri ? ' pri' : ''), textContent: t, onclick: () => { if (fn?.() !== false) close(); } }))) : null);
  root.replaceChildren(box);
  root.hidden = false;
  root.onclick = (e) => { if (e.target === root && closable) close(); };
  box.focus();
  return { close };
}
