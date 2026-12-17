// Hải đồ SVG: nền giấy, lưới, đồng mức, đá, luồng, hoa gió, lớp lộ dần và lớp công cụ.
import { createPanZoom } from '../shared/panzoom.js';
import * as G from './geo.js';

const NS = 'http://www.w3.org/2000/svg';
export const W = 1500;
export const H = 1700;
export const px = (p) => [p[0] + 1200, 500 - p[1]];
export const fromPx = (x, y) => [x - 1200, 500 - y];

export function svgEl(name, attrs = {}, text) {
  const e = document.createElementNS(NS, name);
  for (const k of Object.keys(attrs)) e.setAttribute(k, attrs[k]);
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}

const fmtD = (n) => String(n).replace('.', ',').replace('-', '\u2212');
const seg = (a, b, cls) => {
  const [x1, y1] = px(a);
  const [x2, y2] = px(b);
  return svgEl('line', { x1, y1, x2, y2, class: cls });
};
const label = (p, text, o = {}) => {
  const [x, y] = px(p);
  return svgEl('text', { x, y, class: 'c-label' + (o.cls ? ' ' + o.cls : ''), 'text-anchor': o.anchor || 'start', 'font-size': o.size || 30 }, text);
};
const poly = (pts, cls) => svgEl('polygon', { points: pts.map((p) => px(p).map((v) => v.toFixed(1)).join(',')).join(' '), class: cls });

export const REVEAL = [
  ['G5-06', ['F40']],
  ['G5-07', ['F43', 'F47']],
  ['G5-08', ['F54']],
  ['G5-09', ['M']],
  ['G5-10', ['V']],
];
const FIXLBL = { F40: '23:40', F43: '23:43', F47: '23:47', F54: '23:54', M: '23:57', V: 'Vũng Khuất 00:12:56' };

export function revealedFixes(data, done) {
  const out = {};
  for (const [lv, list] of REVEAL) {
    if (done[lv]) for (const i of list) out[i] = data.charts[0].fixes[i];
  }
  return out;
}

function rose(g, c, r) {
  const [cx, cy] = px(c);
  const grp = svgEl('g', { class: 'c-rose', transform: `translate(${cx} ${cy})` });
  grp.append(svgEl('circle', { r, class: 'ring' }));
  for (let d = 0; d < 360; d += 10) {
    const k = d % 90 === 0 ? 0.28 : d % 30 === 0 ? 0.17 : 0.09;
    const a = (d * Math.PI) / 180;
    grp.append(svgEl('line', { x1: Math.sin(a) * r, y1: -Math.cos(a) * r, x2: Math.sin(a) * r * (1 - k), y2: -Math.cos(a) * r * (1 - k), class: 'tick' }));
  }
  const mag = svgEl('g', { transform: 'rotate(2)' });
  const ri = r * 0.68;
  mag.append(svgEl('circle', { r: ri, class: 'ring in' }));
  for (let d = 0; d < 360; d += 10) {
    const a = (d * Math.PI) / 180;
    mag.append(svgEl('line', { x1: Math.sin(a) * ri, y1: -Math.cos(a) * ri, x2: Math.sin(a) * ri * 0.92, y2: -Math.cos(a) * ri * 0.92, class: 'tick' }));
  }
  grp.append(mag);
  grp.append(svgEl('path', { d: `M0 ${-r * 0.9} L${-0.08 * r} 0 L${0.08 * r} 0 Z`, class: 'needle' }));
  grp.append(svgEl('path', { d: `M0 ${r * 0.9} L${-0.08 * r} 0 L${0.08 * r} 0 Z`, class: 'needle s' }));
  const t = (x, y, s, anchor) => svgEl('text', { x, y, class: 'c-label', 'text-anchor': anchor, 'font-size': 30 }, s);
  grp.append(t(0, -r - 14, 'Bắc', 'middle'), t(r + 14, 10, 'Đông', 'start'), t(0, r + 40, 'Nam', 'middle'), t(-r - 14, 10, 'Tây', 'end'));
  g.append(grp);
}

function drawBase(g, data) {
  const ch = data.charts[0];
  const defs = svgEl('defs');
  const cp = svgEl('clipPath', { id: 'g5-clip' });
  cp.append(svgEl('rect', { x: 0, y: 0, width: W, height: H }));
  const mk = svgEl('marker', { id: 'g5-arrow', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto' });
  mk.append(svgEl('path', { d: 'M0 0 L10 5 L0 10 z', class: 'c-arrowhead' }));
  const vg = svgEl('radialGradient', { id: 'g5-vig', cx: '50%', cy: '50%', r: '75%' });
  vg.append(svgEl('stop', { offset: '60%', 'stop-color': '#6b4a18', 'stop-opacity': '0' }), svgEl('stop', { offset: '100%', 'stop-color': '#6b4a18', 'stop-opacity': '0.28' }));
  defs.append(cp, mk, vg);
  g.append(defs);
  g.append(svgEl('rect', { class: 'c-paper', x: 0, y: 0, width: W, height: H }));
  g.append(svgEl('rect', { class: 'c-vig', x: 0, y: 0, width: W, height: H }));

  const grid = svgEl('g', { class: 'c-grid' });
  for (let x = -1200; x <= 300; x += 100) grid.append(svgEl('line', { x1: x + 1200, y1: 0, x2: x + 1200, y2: H, class: x % 500 === 0 ? 'maj' : 'min' }));
  for (let y = -1200; y <= 500; y += 100) grid.append(svgEl('line', { x1: 0, y1: 500 - y, x2: W, y2: 500 - y, class: y % 500 === 0 ? 'maj' : 'min' }));
  g.append(grid);
  for (let x = -1000; x <= 200; x += 200) g.append(svgEl('text', { x: x + 1200, y: H - 14, class: 'c-axis', 'text-anchor': 'middle', 'font-size': 24 }, fmtD(x)));
  for (let y = -1000; y <= 400; y += 200) g.append(svgEl('text', { x: 14, y: 500 - y + 8, class: 'c-axis', 'font-size': 24 }, fmtD(y)));
  g.append(svgEl('text', { x: W - 18, y: H - 46, class: 'c-axis', 'text-anchor': 'end', 'font-size': 26 }, 'Đông (m)'));
  g.append(svgEl('text', { x: 14, y: 44, class: 'c-axis', 'font-size': 26 }, 'Bắc (m)'));

  const clip = svgEl('g', { 'clip-path': 'url(#g5-clip)' });
  const rows = ch.profiles['285'].rows;
  const [tx, ty] = px([0, 0]);
  for (const d of [5, 10, 15, 20, 25]) {
    const r = G.profileDist(rows, d);
    if (r == null) continue;
    clip.append(svgEl('circle', { cx: tx, cy: ty, r, class: 'c-contour' }));
    for (const ang of [285, 235]) clip.append(label(G.project([0, 0], ang, r), `${d} m`, { anchor: 'middle', size: 26, cls: 'depth' }));
  }
  const lead = G.project([0, 0], 300, 1300);
  clip.append(seg(ch.points.BT, lead, 'c-lead'));
  clip.append(label(G.project([0, 0], 300, 640), 'Luồng cũ', { anchor: 'middle', cls: 'lead' }));
  g.append(clip);

  const isl = [];
  [52, 64, 46, 58, 70, 50, 56, 62, 44, 60, 52, 48].forEach((r, i) => isl.push(G.project([0, 0], i * 30, r)));
  g.append(poly(isl, 'c-island'));
  g.append(label([50, -70], 'Đảo Cát Lam', { cls: 'sub' }));

  for (const t of ch.hazards.teeth) {
    const [x, y] = px(t.p);
    g.append(svgEl('path', { d: `M${x} ${y - 14} L${x + 14} ${y} L${x} ${y + 14} L${x - 14} ${y} Z`, class: 'c-rock' + (t.depth < 0 ? ' dry' : '') }));
    g.append(label([t.p[0] - 22, t.p[1] - 9], `${t.id} · ${fmtD(t.depth)}`, { anchor: 'end', size: 26 }));
  }
  g.append(label([-300, 128], 'Răng Lược', { anchor: 'middle', cls: 'sub' }));

  const P = ch.points;
  const glyph = (p, kind) => {
    const [x, y] = px(p);
    if (kind === 'tower') return svgEl('g', { class: 'c-sym' }, '').appendChild(svgEl('circle', { cx: x, cy: y, r: 11 })) && (() => { const q = svgEl('g', { class: 'c-sym' }); q.append(svgEl('circle', { cx: x, cy: y, r: 11, class: 'solid' }), svgEl('circle', { cx: x, cy: y, r: 22 })); return q; })();
    const q = svgEl('g', { class: 'c-sym' });
    if (kind === 'buoy') q.append(svgEl('circle', { cx: x, cy: y, r: 9, class: 'solid' }));
    else if (kind === 'ghost') q.append(svgEl('circle', { cx: x, cy: y, r: 9, class: 'ghost' }));
    else if (kind === 'light') q.append(svgEl('circle', { cx: x, cy: y, r: 7, class: 'solid' }), svgEl('path', { d: `M${x - 18} ${y} H${x + 18} M${x} ${y - 18} V${y + 18}` }));
    else if (kind === 'jetty') q.append(svgEl('rect', { x: x - 8, y: y - 8, width: 16, height: 16 }));
    else q.append(svgEl('path', { d: `M${x} ${y - 14} L${x + 13} ${y + 10} L${x - 13} ${y + 10} Z` }));
    return q;
  };
  const M = [
    ['T', 'tower', 'Tháp Cát Lam', [60, 10], 'start'],
    ['BT', 'jetty', 'Cửa Bến Trong', [-120, 70], 'start'],
    ['B0', 'ghost', 'Phao B0 (cũ)', [-200, 150], 'start'],
    ['B1', 'buoy', 'Phao B1', [-245, 25], 'start'],
    ['S', 'light', 'Bậc Tây', [-80, -105], 'start'],
    ['GH', 'tri', 'Đầu ghềnh', [-156, -125], 'end'],
    ['MN', 'tri', 'Mũi Đá Nam', [-396, -708], 'start'],
  ];
  for (const [id, kind, name, off, anchor] of M) {
    g.append(glyph(P[id], kind));
    g.append(label(off, name, { anchor }));
  }
  rose(g, [-960, -950], 130);

  const sb = svgEl('g', { class: 'c-scale' });
  const a = px([-300, -1130]);
  sb.append(svgEl('line', { x1: a[0], y1: a[1], x2: a[0] + 200, y2: a[1] }));
  for (const d of [0, 100, 200]) sb.append(svgEl('line', { x1: a[0] + d, y1: a[1] - 10, x2: a[0] + d, y2: a[1] + 10 }));
  sb.append(svgEl('text', { x: a[0], y: a[1] - 18, 'font-size': 24, 'text-anchor': 'middle', class: 'c-axis' }, '0'));
  sb.append(svgEl('text', { x: a[0] + 200, y: a[1] - 18, 'font-size': 24, 'text-anchor': 'middle', class: 'c-axis' }, '200 m'));
  g.append(sb);
  g.append(svgEl('rect', { x: 8, y: 8, width: W - 16, height: H - 16, class: 'c-frame' }));
}

function drawReveal(g, data, done) {
  g.replaceChildren();
  const ch = data.charts[0];
  const fx = revealedFixes(data, done);
  const known = { S: ch.points.S, ...fx };
  if (done['G5-04']) {
    g.append(seg([0, 0], G.project([0, 0], 285, 1300), 'c-lead new'));
    g.append(label(G.project([0, 0], 285, 540), 'Luồng mới', { anchor: 'middle', cls: 'lead' }));
  }
  for (const grp of ['sao_nau', 'thuyen_nan']) {
    for (const leg of data.tracks[grp]) {
      const a = known[leg.from];
      const b = known[leg.to];
      if (!a || !b) continue;
      const ln = seg(a, b, 'c-track' + (grp === 'thuyen_nan' ? ' skiff' : ''));
      ln.setAttribute('marker-end', 'url(#g5-arrow)');
      g.append(ln);
    }
  }
  for (const id of Object.keys(fx)) {
    const [x, y] = px(fx[id]);
    g.append(svgEl('circle', { cx: x, cy: y, r: 12, class: 'c-fix' }));
    g.append(label([fx[id][0] + 20, fx[id][1] + 8], FIXLBL[id] || id, { size: 28, cls: 'fixl' }));
  }
}

function drawOverlay(g, model, k) {
  g.replaceChildren();
  const ext = (a, b) => {
    const br = G.bearing(a, b);
    return [G.project(a, br + 180, 4000), G.project(a, br, 4000)];
  };
  for (const L of model.lines || []) {
    if (L.kind === 'compa') {
      g.append(seg(L.a, L.b, 'o-compa'));
      if (L.text) {
        const m = [(L.a[0] + L.b[0]) / 2, (L.a[1] + L.b[1]) / 2];
        g.append(label([m[0] + 12 / k, m[1] + 12 / k], L.text, { size: 28, cls: 'o-text' }));
      }
    } else {
      const [p, q] = ext(L.a, L.b);
      if (L.kind === 'ruler') {
        const br = (G.bearing(L.a, L.b) * Math.PI) / 180;
        const o = 8 / k;
        const n = [Math.cos(br) * o, -Math.sin(br) * o];
        g.append(seg([p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]], 'o-ruler' + (L.active ? ' on' : '')));
        g.append(seg([p[0] - n[0], p[1] - n[1]], [q[0] - n[0], q[1] - n[1]], 'o-ruler' + (L.active ? ' on' : '')));
        g.append(seg(p, q, 'o-ruler-c'));
      } else g.append(seg(p, q, 'o-kept'));
    }
    if (L.active && L.id) {
      for (const w of ['a', 'b']) {
        const [x, y] = px(L[w]);
        const hg = svgEl('g', { class: 'o-handle', 'data-handle': `${L.id}:${w}` });
        hg.append(svgEl('circle', { cx: x, cy: y, r: 26 / k, class: 'o-hit' }), svgEl('circle', { cx: x, cy: y, r: 9 / k, class: 'o-ring' }));
        hg.append(svgEl('text', { x: x + 14 / k, y: y - 12 / k, 'font-size': 22 / k, class: 'o-text c-label' }, w.toUpperCase()));
        g.append(hg);
      }
    }
  }
  for (const p of model.plots || []) {
    const [x, y] = px(p.p);
    if (p.tol) g.append(svgEl('circle', { cx: x, cy: y, r: p.tol, class: 'o-tol' }));
    const s = 14 / k;
    g.append(svgEl('path', { d: `M${x - s} ${y} H${x + s} M${x} ${y - s} V${y + s}`, class: 'o-cross' }));
    g.append(svgEl('text', { x: x + s + 4, y: y - s, 'font-size': 26, class: 'o-text c-label' }, 'Điểm đặt'));
  }
  if (model.cand) {
    const [x, y] = px(model.cand);
    g.append(svgEl('circle', { cx: x, cy: y, r: 12 / k, class: 'o-cand' }));
    g.append(svgEl('text', { x: x + 16 / k, y: y + 28 / k, 'font-size': 26, class: 'o-text c-label' }, 'Thử'));
  }
}

export function createChart(viewport, data, hooks) {
  const world = document.createElement('div');
  world.className = 'chart-world';
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': 'Hải đồ giấy CL-1, mỗi ô lưới 100 mét' });
  const base = svgEl('g');
  const rev = svgEl('g');
  const ov = svgEl('g', { class: 'o' });
  svg.append(base, rev, ov);
  world.append(svg);
  viewport.append(world);
  drawBase(base, data);

  let ready = false;
  let raf = 0;
  let suppress = false;
  const refresh = () => drawOverlay(ov, hooks.model(), pz.state.k);
  const pz = createPanZoom(viewport, world, {
    min: 0.1,
    max: 4,
    bounds: () => ({ x: 0, y: 0, w: W, h: H }),
    ignore: (e) => !!e.target.closest?.('[data-handle]'),
    onChange: () => {
      if (!ready) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(refresh);
    },
  });
  ready = true;

  ov.addEventListener('pointerdown', (e) => {
    const hd = e.target.closest?.('[data-handle]');
    if (!hd) return;
    e.preventDefault();
    e.stopPropagation();
    const id = hd.getAttribute('data-handle');
    suppress = true;
    const mv = (ev) => {
      const w = pz.screenToWorld(ev.clientX, ev.clientY);
      hooks.onHandle?.(id, fromPx(w.x, w.y));
    };
    const up = () => {
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      setTimeout(() => { suppress = false; }, 0);
    };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  });

  viewport.addEventListener('pointerup', (e) => {
    if (suppress || pz.wasDrag()) return;
    const w = pz.screenToWorld(e.clientX, e.clientY);
    const m = fromPx(w.x, w.y);
    if (m[0] < -1200 || m[0] > 300 || m[1] < -1200 || m[1] > 500) return;
    hooks.onTap?.(m, 1 / pz.state.k);
  });

  let first = true;
  let landscape = null;
  new ResizeObserver(() => {
    const w = viewport.clientWidth;
    const hh = viewport.clientHeight;
    if (!w || !hh) return;
    const ls = w > hh;
    if (first || ls !== landscape) {
      first = false;
      landscape = ls;
      pz.fit({ x: 0, y: 0, w: W, h: H }, 6);
    }
  }).observe(viewport);

  return {
    pz,
    refresh,
    redraw: () => drawReveal(rev, data, hooks.done()),
    fit: () => pz.fit({ x: 0, y: 0, w: W, h: H }, 6),
    focusMeters(x0, y0, x1, y1, pad = 20) {
      const [x, y] = px([x0, y1]);
      pz.focus({ x, y, w: x1 - x0, h: y1 - y0 }, pad);
    },
  };
}
