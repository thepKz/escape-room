// Bảng mạch: kéo dây giữa hai nút (chuột/cảm ứng) hoặc Enter nút này rồi Enter nút kia.
import { audio } from '../../shared/audio.js';
import { validateCircuit } from './logic.js';

const NS = 'http://www.w3.org/2000/svg';
const S = (t, a = {}, p) => {
  const n = document.createElementNS(NS, t);
  for (const k in a) n.setAttribute(k, a[k]);
  if (p) p.append(n);
  return n;
};
const CSS = `
.g3k{max-width:390px;margin:auto;padding:16px;box-sizing:border-box;background:linear-gradient(#0b1d16,#07130f);color:#d8efe3;border:1px solid #1d3a2e;border-radius:16px;font:16px/1.4 system-ui,sans-serif;text-align:center}
.g3k svg{width:100%;touch-action:none;user-select:none;background:#0a1a14;border-radius:12px}
.g3k [data-n]{cursor:pointer;outline:none}
.g3k [data-n] circle{fill:#0e2a20;stroke:#3ddc97;stroke-width:2}
.g3k [data-n="source"] circle{stroke:#c9a45c}
.g3k [data-n]:focus-visible circle,.g3k [data-n].sel circle{stroke:#fff;stroke-width:3}
.g3k text{font:600 12px system-ui,sans-serif;fill:#d8efe3;pointer-events:none}
.g3k .hit{stroke:transparent;stroke-width:24;cursor:pointer;outline:none}
.g3k .hit:focus-visible,.g3k .hit:hover{stroke:#c9a45c55}
.g3k .row{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:10px;min-height:44px}
.g3k .lamp{width:20px;height:20px;border-radius:50%;background:#1d3a2e;border:2px solid #2c5a47;flex:none}
.g3k .lamp.on{background:#3ddc97;border-color:#3ddc97;box-shadow:0 0 14px #3ddc97;animation:g3kp 1.6s ease-in-out infinite}
@keyframes g3kp{50%{box-shadow:0 0 4px #3ddc97}}
@media (prefers-reduced-motion:reduce){.g3k .lamp.on{animation:none}}`;

export function createCircuit({ nodes, rules, onSolve }) {
  // Bố cục tự động: nguồn bên trái, đích bên phải; nút có x,y riêng thì giữ nguyên.
  const place = (arr, x) => arr.map((n, i) => ({ ...n, x: n.x ?? x, y: n.y ?? (420 / (arr.length + 1)) * (i + 1) }));
  const N = [...place(nodes.filter((n) => n.kind !== 'target'), 60), ...place(nodes.filter((n) => n.kind === 'target'), 280)];
  const byId = new Map(N.map((n) => [n.id, n]));
  // ponytail: giả định định dạng dây của validateCircuit; chỉnh tại toWire nếu logic.js khác.
  const toWire = ([a, b]) => ({ from: a, to: b, p1: { x: byId.get(a).x, y: byId.get(a).y }, p2: { x: byId.get(b).x, y: byId.get(b).y } });

  let wires = [], solved = false, pending = null, drag = null;

  const el = document.createElement('div');
  el.className = 'g3k';
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', 'Bảng mạch điện');
  el.innerHTML = `<style>${CSS}</style><svg viewBox="0 0 340 420"></svg>
<div class="row"><div class="lamp" role="img" aria-label="Đèn báo: tắt"></div><span class="msg" role="status" aria-live="polite"></span></div>`;
  const svg = el.querySelector('svg'), lamp = el.querySelector('.lamp'), msg = el.querySelector('.msg');
  const gW = S('g', {}, svg), gT = S('g', {}, svg), gN = S('g', {}, svg);

  const label = (id) => byId.get(id).label ?? id;
  N.forEach((n) => {
    const g = S('g', { 'data-n': n.kind === 'target' ? 'target' : 'source', 'data-id': n.id, tabindex: 0, role: 'button', 'aria-label': `Nút ${label(n.id)}, ${n.kind === 'target' ? 'đích' : 'nguồn'}` }, gN);
    S('circle', { cx: n.x, cy: n.y, r: 24 }, g);
    S('text', { x: n.x, y: n.y, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g).textContent = label(n.id);
    g.addEventListener('keydown', (e) => {
      if (solved) return;
      if (e.key === 'Escape') { pending = null; mark(); }
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (pending === null) pending = n.id; else { connect(pending, n.id); pending = null; }
        mark();
      }
    });
  });
  const mark = () => gN.querySelectorAll('[data-id]').forEach((g) => g.classList.toggle('sel', g.dataset.id === pending));

  const draw = () => {
    gW.replaceChildren();
    wires.forEach(([a, b], i) => {
      const A = byId.get(a), B = byId.get(b), p = { x1: A.x, y1: A.y, x2: B.x, y2: B.y };
      S('line', { ...p, stroke: '#3ddc97', 'stroke-width': 4, 'stroke-linecap': 'round' }, gW);
      const h = S('line', { ...p, class: 'hit', tabindex: solved ? -1 : 0, role: 'button', 'aria-label': `Xoá dây ${label(a)} đến ${label(b)}` }, gW);
      const rm = () => { if (solved) return; wires.splice(i, 1); audio.click(); draw(); check(); };
      h.addEventListener('click', rm);
      h.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); rm(); } });
    });
  };

  const check = () => {
    if (!wires.length) { msg.textContent = 'Kéo dây giữa hai nút.'; return; }
    const r = validateCircuit(wires.map(toWire), rules);
    lamp.classList.toggle('on', !!r.ok);
    lamp.setAttribute('aria-label', `Đèn báo: ${r.ok ? 'sáng' : 'tắt'}`);
    msg.textContent = r.ok ? 'Mạch thông.' : (r.reason || 'Mạch chưa đúng.');
    if (r.ok && !solved) { solved = true; draw(); audio.success(); onSolve?.(); }
  };
  const connect = (a, b) => {
    if (a === b || wires.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return;
    wires.push([a, b]); audio.click(); draw(); check();
  };

  const pt = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  const near = (p) => N.find((n) => Math.hypot(n.x - p.x, n.y - p.y) <= 30);
  svg.addEventListener('pointerdown', (e) => {
    if (solved) return;
    const n = near(pt(e));
    if (!n) return;
    drag = { from: n, line: S('line', { x1: n.x, y1: n.y, x2: n.x, y2: n.y, stroke: '#c9a45c', 'stroke-width': 3, 'stroke-dasharray': '6 5' }, gT) };
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const p = pt(e);
    drag.line.setAttribute('x2', p.x); drag.line.setAttribute('y2', p.y);
  });
  const end = (e) => {
    if (!drag) return;
    const to = e.type === 'pointerup' ? near(pt(e)) : null;
    if (to) connect(drag.from.id, to.id);
    drag.line.remove(); drag = null;
  };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);

  msg.textContent = 'Kéo dây giữa hai nút.';
  return {
    el,
    destroy() { el.remove(); },
    reset() {
      wires = []; solved = false; pending = null; drag = null;
      gT.replaceChildren(); mark(); draw();
      lamp.classList.remove('on'); lamp.setAttribute('aria-label', 'Đèn báo: tắt');
      msg.textContent = 'Kéo dây giữa hai nút.';
    },
  };
}
