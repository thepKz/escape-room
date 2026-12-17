import { createPanZoom } from '../shared/panzoom.js';
import { h } from './dom.js';

export const W = 3200, H = 2000;
const COLS = 5, ROWS = 3;
const COL = { 'khớp': '#5ad1ff', 'bác': '#ff6b7a', 'trước': '#ffd27a' };
const hash = (s) => { let a = 7; for (const ch of s) a = (a * 31 + ch.charCodeAt(0)) >>> 0; return a; };

export async function loadBoard() {
  try {
    const r = await fetch('/data/game1/board.json');
    if (!r.ok) return null;
    const j = await r.json();
    return Array.isArray(j) ? j : (j.documents ?? j.items ?? j.docs ?? null);
  } catch { return null; } // 404 hoặc không phải JSON: dùng bố cục tự động
}

// ponytail: 'faces' trong board.json được giữ nguyên nhưng chưa dùng.
export function mergeLayout(docs, extra) {
  const by = new Map((Array.isArray(extra) ? extra : []).map((e) => [e.id, e]));
  const cw = W / COLS, ch = H / ROWS, w = 400, hh = 500;
  return docs.map((d, i) => {
    const hs = hash(d.id);
    const auto = {
      id: d.id, w, h: hh,
      x: Math.round((i % COLS) * cw + (cw - w) / 2 + (hs % 41) - 20),
      y: Math.round(Math.floor(i / COLS) * ch + (ch - hh) / 2 + ((hs >> 5) % 41) - 20),
      rotate: ((hs % 9) - 4) * 0.7,
    };
    return { ...auto, ...by.get(d.id) };
  });
}

export function createBoard({ c, layout, store, tools, viewport, world, strings, zoomEl, toast, onOpen }) {
  const s = store.s;
  const pos = new Map(layout.map((l) => [l.id, l]));
  const els = new Map();
  let tool = 'hand', from = null;
  const bounds = () => ({ x: 0, y: 0, w: W, h: H });
  const pz = createPanZoom(viewport, world, {
    min: 0.1, max: 3, bounds,
    ignore: (e) => !!e.target.closest('.note textarea, .note button'),
    onChange: (st) => { zoomEl.textContent = Math.round(st.k * 100) + '%'; },
  });

  // ---- Sợi chỉ
  const ctr = (id, off = 0) => { const l = pos.get(id); return { x: l.x + l.w / 2 + 4000 + off, y: l.y + l.h / 2 + 4000 + off }; };
  function draw() {
    const out = [];
    const seg = (a, b, col, label) => {
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + 40;
      out.push(`<path d="M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}" style="stroke:${col}"/><circle cx="${a.x}" cy="${a.y}" r="7"/><circle cx="${b.x}" cy="${b.y}" r="7"/>`);
      if (label) out.push(`<text x="${mx}" y="${my - 8}">${label}</text>`);
    };
    for (const [a, b] of s.links) if (pos.has(a) && pos.has(b)) seg(ctr(a), ctr(b), '#ff6b7a');
    for (const [a, r, b] of s.threads) {
      const da = a.split('.')[0], db = b.split('.')[0];
      if (da === db || !pos.has(da) || !pos.has(db)) continue;
      seg(ctr(da, (hash(a) % 81) - 40), ctr(db, (hash(b) % 81) - 40), COL[r] ?? '#fff', r);
    }
    strings.innerHTML = out.join('');
  }
  function pick(id) {
    if (!from) { from = id; els.get(id).classList.add('sel'); return toast('Chọn tài liệu thứ hai để nối.'); }
    els.get(from).classList.remove('sel');
    if (from !== id) {
      const i = s.links.findIndex(([a, b]) => (a === from && b === id) || (a === id && b === from));
      if (i >= 0) { s.links.splice(i, 1); toast('Đã gỡ sợi chỉ.'); } else { s.links.push([from, id]); toast('Đã nối hai tài liệu.'); }
      store.persist(); draw();
    }
    from = null;
  }

  // ---- Thẻ tài liệu
  for (const l of layout) {
    const d = c.documents.find((x) => x.id === l.id);
    if (!d) continue;
    const el = h('article', { className: 'doc', role: 'button', tabIndex: 0, 'aria-label': `${d.id} ${d.title}` },
      h('span', { className: 'tag', textContent: d.id }),
      h('div', { className: 'inner' },
        h('small', { textContent: d.type }),
        h('h3', { textContent: d.title }),
        h('p', { className: 'meta', textContent: `${d.author} · ${d.date.split('-').reverse().join('/')} ${d.time}` }),
        h('p', { className: 'sum', textContent: d.summary })),
      h('span', { className: 'prog' }));
    Object.assign(el.style, { left: l.x + 'px', top: l.y + 'px', width: l.w + 'px', height: l.h + 'px', transform: `rotate(${l.rotate}deg)` });
    el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tool === 'link' ? pick(d.id) : onOpen(d.id); } };
    world.append(el); els.set(d.id, el);
  }
  // Ủy quyền click: pointer capture của panzoom có thể làm đổi target.
  viewport.addEventListener('click', (e) => {
    if (pz.wasDrag()) return;
    const t = document.elementFromPoint(e.clientX, e.clientY);
    if (tool === 'note' && !t?.closest('.note')) {
      const p = pz.screenToWorld(e.clientX, e.clientY);
      const n = { x: Math.round(p.x - 95), y: Math.round(p.y - 60), text: '' };
      s.notes.push(n); store.persist(); addNote(n).querySelector('textarea').focus();
      return;
    }
    const id = t?.closest('.doc')?.dataset.id ?? [...els].find(([, el]) => el === t?.closest('.doc'))?.[0];
    if (!id) return;
    tool === 'link' ? pick(id) : onOpen(id);
  });

  // ---- Ghi chú
  function addNote(n) {
    const ta = h('textarea', { value: n.text || '', placeholder: 'Ghi chú...', 'aria-label': 'Ghi chú', oninput: () => { n.text = ta.value; store.persist(); } });
    const el = h('div', { className: 'note' },
      h('button', { type: 'button', textContent: '×', 'aria-label': 'Xoá ghi chú', onclick: () => { s.notes = s.notes.filter((x) => x !== n); store.persist(); el.remove(); } }), ta);
    Object.assign(el.style, { left: n.x + 'px', top: n.y + 'px' });
    world.append(el);
    return el;
  }
  s.notes.forEach(addNote);

  function setTool(t) {
    tool = t; viewport.dataset.tool = t;
    if (from) els.get(from)?.classList.remove('sel');
    from = null;
    document.querySelectorAll('.tool[data-tool]').forEach((b) => { const on = b.dataset.tool === t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  function badges() {
    for (const d of c.documents) {
      const n = d.points.filter((p) => tools.isOpen(p.id)).length;
      const el = els.get(d.id);
      if (!el) continue;
      el.querySelector('.prog').textContent = `${n}/${d.points.length}`;
      el.classList.toggle('full', n === d.points.length);
    }
  }
  const focusDoc = (id) => { const l = pos.get(id); if (l) pz.focus({ x: l.x, y: l.y, w: l.w, h: l.h }, 30); };

  draw(); badges(); setTool('hand');
  return { pz, setTool, draw, badges, focusDoc, fit: () => pz.fit(bounds()), zoomBy: (f) => pz.zoomBy(f) };
}
