// Kéo, chụm zoom, cuộn zoom cho một lớp "world" bên trong "viewport". Dùng chung cho bàn điều tra và trình xem tài liệu.
export function createPanZoom(viewport, world, opts = {}) {
  const o = { min: 0.15, max: 4, bounds: null, onChange: null, ignore: null, ...opts };
  viewport.style.touchAction = 'none';
  const s = { x: 0, y: 0, k: 1 };
  const pts = new Map();
  let pinch = null;
  let drag = null;
  let moved = 0;

  const clampK = (k) => Math.min(o.max, Math.max(o.min, k));
  function apply() {
    if (o.bounds) {
      const b = o.bounds();
      const vw = viewport.clientWidth, vh = viewport.clientHeight;
      const w = b.w * s.k, h = b.h * s.k, m = 80;
      s.x = w + m * 2 <= vw ? (vw - w) / 2 - b.x * s.k : Math.min(m - b.x * s.k, Math.max(vw - m - (b.x + b.w) * s.k, s.x));
      s.y = h + m * 2 <= vh ? (vh - h) / 2 - b.y * s.k : Math.min(m - b.y * s.k, Math.max(vh - m - (b.y + b.h) * s.k, s.y));
    }
    world.style.transform = `translate(${s.x}px, ${s.y}px) scale(${s.k})`;
    o.onChange?.(s);
  }
  function zoomAt(cx, cy, nk) {
    nk = clampK(nk);
    const r = viewport.getBoundingClientRect();
    const px = cx - r.left, py = cy - r.top;
    s.x = px - ((px - s.x) / s.k) * nk;
    s.y = py - ((py - s.y) / s.k) * nk;
    s.k = nk;
    apply();
  }
  function fit(rect, pad = 24) {
    const vw = viewport.clientWidth, vh = viewport.clientHeight;
    const k = clampK(Math.min((vw - pad * 2) / rect.w, (vh - pad * 2) / rect.h));
    s.k = k;
    s.x = (vw - rect.w * k) / 2 - rect.x * k;
    s.y = (vh - rect.h * k) / 2 - rect.y * k;
    apply();
  }
  function focus(rect, pad = 40) { fit(rect, pad); }
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  viewport.addEventListener('pointerdown', (e) => {
    if (o.ignore?.(e)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    viewport.setPointerCapture?.(e.pointerId);
    moved = 0;
    if (pts.size === 1) drag = { x: e.clientX, y: e.clientY, sx: s.x, sy: s.y };
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pinch = { d: dist(a, b), k: s.k, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
      drag = null;
    }
  });
  viewport.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2 && pinch) {
      const [a, b] = [...pts.values()];
      const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
      zoomAt(cx, cy, pinch.k * (dist(a, b) / pinch.d));
      s.x += cx - pinch.cx; s.y += cy - pinch.cy;
      pinch.cx = cx; pinch.cy = cy;
      apply();
      moved = 99;
    } else if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      moved = Math.max(moved, Math.hypot(dx, dy));
      if (moved > 4) { s.x = drag.sx + dx; s.y = drag.sy + dy; apply(); viewport.classList.add('panning'); }
    }
  });
  const end = (e) => {
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (pts.size === 0) { drag = null; viewport.classList.remove('panning'); }
    else if (pts.size === 1) { const [p] = [...pts.values()]; drag = { x: p.x, y: p.y, sx: s.x, sy: s.y }; }
  };
  viewport.addEventListener('pointerup', end);
  viewport.addEventListener('pointercancel', end);
  viewport.addEventListener('wheel', (e) => {
    e.preventDefault();
    const f = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016));
    zoomAt(e.clientX, e.clientY, s.k * f);
  }, { passive: false });
  viewport.addEventListener('keydown', (e) => {
    const step = 60;
    if (e.key === 'ArrowLeft') s.x += step; else if (e.key === 'ArrowRight') s.x -= step;
    else if (e.key === 'ArrowUp') s.y += step; else if (e.key === 'ArrowDown') s.y -= step;
    else if (e.key === '+' || e.key === '=') { const r = viewport.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, s.k * 1.2); return; }
    else if (e.key === '-') { const r = viewport.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, s.k / 1.2); return; }
    else return;
    e.preventDefault(); apply();
  });
  new ResizeObserver(apply).observe(viewport);

  return {
    state: s, apply, fit, focus,
    zoomBy: (f) => { const r = viewport.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, s.k * f); },
    wasDrag: () => moved > 6,
    screenToWorld: (cx, cy) => { const r = viewport.getBoundingClientRect(); return { x: (cx - r.left - s.x) / s.k, y: (cy - r.top - s.y) / s.k }; },
  };
}
