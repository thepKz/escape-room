import { h, ico } from './dom.js';
import { renderDocument } from './doc-render.js';

const TOOLS = {
  read: ['Đọc', 'list'], flip: ['Lật', 'fit'], unfold: ['Mở nếp', 'fit'], uv: ['Đèn UV', 'uv'],
  lens: ['Kính lúp', 'lens'], stamp: ['Ép dấu', 'check'], hands: ['Tách nét', 'hand'], tear: ['Tách góc', 'close'],
};

export function createReader({ c, tools, root }) {
  let paper = null, off = null;
  function close() {
    paper?.dispose?.(); off?.();
    paper = off = null;
    root.hidden = true; root.replaceChildren();
  }
  function open(id) {
    close();
    const doc = c.documents.find((d) => d.id === id);
    if (!doc) return;
    paper = renderDocument(doc, { tools });
    const hint = h('p', { className: 'rhint', role: 'status' });
    const btns = Object.keys(TOOLS).filter((t) => c.actions[t]).map((t) => {
      const b = h('button', { type: 'button', className: 'rt', title: c.actions[t], onclick: () => tools.set(t) }, ico(TOOLS[t][1]), h('span', { textContent: TOOLS[t][0] }));
      b.dataset.t = t;
      return b;
    });
    const sync = () => {
      btns.forEach((b) => { const on = b.dataset.t === tools.tool; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      root.dataset.tool = tools.tool;
      hint.textContent = c.actions[tools.tool] ?? '';
    };
    off = tools.on('change', sync);
    root.replaceChildren(
      h('header', {},
        h('button', { type: 'button', className: 'x', 'aria-label': 'Đóng tài liệu', onclick: close, 'data-close': '' }, ico('close')),
        h('h2', { textContent: `${doc.id} · ${doc.title}` })),
      h('div', { className: 'rbody' }, paper),
      hint,
      h('nav', { className: 'rtools', 'aria-label': 'Công cụ tài liệu' }, btns));
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Đọc tài liệu');
    root.hidden = false;
    sync();
    root.querySelector('.x').focus();
  }
  return { open, close };
}
