import { icons } from '../shared/icons.js';
import { asset } from '../shared/assets.js';

const path = (shape) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${shape}"/></svg>`;
export const icon = {
  ...icons,
  pause: path('M8 4v16M16 4v16'),
  home: path('M2 11l10-8 10 8M5 9v11h5v-6h4v6h5V9'),
  bag: path('M4 7h16l1 13H3L4 7ZM9 7V5a3 3 0 0 1 6 0v2M4 12h16m-9 0v2h2v-2'),
  info: path('M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v6m0-10v1'),
  wave: path('M2 9q2.5-3 5 0t5 0 5 0 5 0M2 15q2.5-3 5 0t5 0 5 0 5 0'),
  up: path('M5 11l7-7 7 7m-7-7v16'),
  down: path('M5 13l7 7 7-7m-7 7V4'),
};

export function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

export function button(label, click, graphic = '', className = '') {
  const node = element('button', className);
  node.type = 'button';
  node.setAttribute('aria-label', label);
  node.innerHTML = graphic;
  if (className !== 'icon') node.append(element('span', '', label));
  else node.title = label;
  node.addEventListener('click', click);
  return node;
}

export function image(source, alt = '', className = '') {
  const node = element('img', className);
  node.decoding = 'async';
  if (!['g2-bg', 'lamp', 'exit-photo', 'ending-photo'].includes(className)) node.loading = 'lazy';
  node.src = source.startsWith('/') ? asset(source) : source;
  node.alt = alt;
  node.draggable = false;
  return node;
}

const waterItems = ['ong-cong','vong-da','ong-kin','bau-noi','sap-ong','giay-dau','to-sap'];
export const itemImage = id => waterItems.includes(id)
  ? image(`${new URL('./water-items.svg?no-inline', import.meta.url).href}#${id}`)
  : image(`/img/item-${id}.webp`);

export function link(text, href) {
  const node = element('a', 'link', text);
  node.href = href;
  return node;
}

export function panel(ui, title, kind, { goal, pause = false, fixed = false } = {}) {
  const previous = ui.current;
  const opener = document.activeElement;
  const dialog = element('dialog', `g2-modal ${kind}`);
  dialog.setAttribute('aria-label', title);
  if (goal) dialog.dataset.goal = goal;
  if (pause) dialog.dataset.pause = '';
  const head = element('header', 'g2-mhead');
  const body = element('div', 'g2-mbody');
  const controller = new AbortController();
  function dismiss() {
    controller.abort();
    if (previous) previous.hidden = false;
    else ui.root.classList.remove('in-panel');
    dialog.close();
    dialog.remove();
    if (opener?.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
    ui.syncClock();
  }
  head.append(element('h2', '', title));
  if (!fixed) {
    head.dataset.safetySlot = '';
    if (goal) head.append(button('Gợi ý', () => ui.hint(goal), icon.bulb, 'icon'));
    if (kind !== 'pause') head.append(button('Đóng', dismiss, icon.close, 'icon'));
  }
  dialog.append(head, body);
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    if (!fixed) dismiss();
  });
  dialog.dismiss = dismiss;
  ui.root.append(dialog);
  dialog.showModal();
  ui.root.classList.add('in-panel');
  if (previous) previous.hidden = true;
  ui.syncClock();
  return { dialog, head, body, dismiss, signal: controller.signal };
}
