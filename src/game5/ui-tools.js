// Bảng công cụ: thước song song, compa, la bàn, thủy triều, đồng hồ, đặt điểm và kính ngắm.
import * as G from './geo.js';
import { svgEl } from './ui-chart.js';

export function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}

const num = (v, d = 1) => String(+Number(v).toFixed(d)).replace('.', ',');
export const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',');
export const f2 = (v) => (Math.round(v * 100) / 100).toFixed(2).replace('.', ',');

export function stepper({ label, value = 0, step = 1, big = 10, min = -Infinity, max = Infinity, wrap = 0, unit = '', onChange }) {
  let v = value;
  const clamp = (x) => (wrap ? ((x % wrap) + wrap) % wrap : Math.min(max, Math.max(min, x)));
  const input = h('input', { type: 'text', inputmode: 'decimal', class: 'num', 'aria-label': label });
  const show = () => { input.value = num(v, 2); };
  const apply = (x) => { v = clamp(x); show(); onChange?.(v); };
  const btn = (t, d, a) => h('button', { type: 'button', class: 'btn step', 'aria-label': a, onclick: () => apply(v + d) }, t);
  input.addEventListener('change', () => {
    const x = Number(input.value.replace(',', '.'));
    if (Number.isFinite(x)) apply(x); else show();
  });
  show();
  const el = h('div', { class: 'stepper' },
    h('span', { class: 'lab' }, label),
    h('div', { class: 'ctl' },
      btn(`\u2212${big}`, -big, `${label}: giảm ${big}`),
      btn('\u2212', -step, `${label}: giảm ${step}`),
      input,
      h('span', { class: 'unit' }, unit),
      btn('+', step, `${label}: tăng ${step}`),
      btn(`+${big}`, big, `${label}: tăng ${big}`)));
  return { el, set(x) { v = clamp(x); show(); }, get: () => v };
}

function markSelect(X, text, value, onChange) {
  const s = h('select', { class: 'sel', 'aria-label': text });
  const fill = () => {
    s.replaceChildren(h('option', { value: '' }, 'Tự chọn hoặc kéo thả'));
    for (const [id, m] of Object.entries(X.marks())) s.append(h('option', { value: id }, m.label));
    s.value = value || '';
  };
  s.addEventListener('change', () => onChange(s.value));
  fill();
  return { el: h('label', { class: 'fld' }, h('span', { class: 'lab' }, text), s), sel: s };
}

const copy = (p) => [p[0], p[1]];

export function panelRuler(X) {
  const R = X.S.ruler;
  X.S.used.thuoc = true;
  const out = h('output', { class: 'readout', 'aria-live': 'polite' });
  const bs = stepper({ label: 'Hướng thật A→B', unit: '°', step: 1, big: 5, wrap: 360, onChange: (v) => { R.b = G.project(R.a, v, Math.max(G.distance(R.a, R.b), 1)); upd(bs); } });
  const ls = stepper({ label: 'Độ dài A→B', unit: 'm', step: 10, big: 50, min: 1, onChange: (v) => { R.b = G.project(R.a, G.bearing(R.a, R.b), v); upd(ls); } });
  const A = markSelect(X, 'Đầu A: chọn mốc', '', (id) => { if (id) { R.a = copy(X.marks()[id].p); upd(); } });
  const B = markSelect(X, 'Đầu B: chọn mốc', '', (id) => { if (id) { R.b = copy(X.marks()[id].p); upd(); } });
  function upd(skip) {
    const b = X.meas({ tool: 'bearing', a: R.a, b: R.b });
    const d = X.meas({ tool: 'dist', a: R.a, b: R.b });
    const mag = ((b ?? 0) - X.data.constants.variation_deg_E + 360) % 360;
    out.textContent = b == null ? 'Chưa có đường.' : `Vòng ngoài (thật) ${f1(b)}° · vòng trong (từ) ${f1(mag)}° · dài ${Math.round(d)} m`;
    if (skip !== bs) bs.set(b ?? 0);
    if (skip !== ls) ls.set(d ?? 1);
    X.overlay();
  }
  const rot = (d) => { R.b = G.project(R.a, G.bearing(R.a, R.b) + d, Math.max(G.distance(R.a, R.b), 1)); upd(); };
  const el = h('div', { class: 'tool' },
    h('p', { class: 'hint' }, 'Kéo hai đầu A, B trên hải đồ, hoặc chạm hải đồ để đặt A rồi B. Phím mũi tên xoay 1°, Shift xoay 5°.'),
    h('div', { class: 'row2' }, A.el, B.el),
    bs.el, ls.el, out,
    h('div', { class: 'btns' },
      h('button', { type: 'button', class: 'btn', onclick: () => { const t = R.a; R.a = R.b; R.b = t; upd(); } }, 'Đảo chiều'),
      h('button', { type: 'button', class: 'btn', onclick: () => { X.S.kept.push({ a: copy(R.a), b: copy(R.b) }); if (X.S.kept.length > 6) X.S.kept.shift(); X.say(`Đã giữ đường (${X.S.kept.length}).`); X.overlay(); } }, 'Giữ đường'),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => { X.S.kept.length = 0; X.say('Đã xoá các đường giữ.'); X.overlay(); } }, 'Xoá đường giữ')));
  upd();
  return {
    el, upd,
    key(e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return false;
      rot((e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 5 : 1));
      return true;
    },
  };
}

export function panelCompa(X) {
  const C = X.S.compa;
  X.S.used.compa = true;
  const out = h('output', { class: 'readout', 'aria-live': 'polite' });
  const A = markSelect(X, 'Chân A: chọn mốc', '', (id) => { if (id) { C.a = copy(X.marks()[id].p); upd(); } });
  const B = markSelect(X, 'Chân B: chọn mốc', '', (id) => { if (id) { C.b = copy(X.marks()[id].p); upd(); } });
  function upd() {
    const d = X.meas({ tool: 'dist', a: C.a, b: C.b });
    C.text = d == null ? '' : `${Math.round(d)} m`;
    out.textContent = d == null ? 'Chưa có số đo.' : `Khoảng cách ${Math.round(d)} m · ${num(d / X.data.constants.grid_m, 2)} ô lưới · ${num(G.toNm(d), 3)} hải lý`;
    X.overlay();
  }
  const el = h('div', { class: 'tool' },
    h('p', { class: 'hint' }, 'Kéo hai chân A, B, hoặc chạm hải đồ hai lần. Một ô lưới là 100 m.'),
    h('div', { class: 'row2' }, A.el, B.el), out,
    h('div', { class: 'btns' }, h('button', { type: 'button', class: 'btn', onclick: () => { const t = C.a; C.a = C.b; C.b = t; upd(); } }, 'Đảo chân')));
  upd();
  return { el, upd };
}

export function panelCompass(X) {
  const out = h('output', { class: 'readout', 'aria-live': 'polite' });
  const st = stepper({ label: 'Hướng la bàn', unit: '°', step: 1, big: 10, wrap: 360, value: X.S.compass, onChange: (v) => { X.S.compass = v; upd(); } });
  const upd = () => {
    const t = X.meas({ tool: 'c2t', compass: X.S.compass });
    out.textContent = `La bàn ${Math.round(X.S.compass)}° + lệch tàu + biến sai Đông ${X.data.constants.variation_deg_E}° = thật ${t}°`;
  };
  const card = h('div', { class: 'devtab', role: 'table', 'aria-label': 'Bảng lệch la bàn' });
  for (const [c, d] of X.data.deviation_card.slice(0, -1)) card.append(h('span', { role: 'row' }, `${String(c).padStart(3, '0')}: ${d > 0 ? '+' : d < 0 ? '\u2212' : ''}${Math.abs(d)}`));
  const el = h('div', { class: 'tool' },
    h('p', { class: 'hint' }, 'Đổi la bàn sang hướng thật. Lệch nội suy giữa hai hàng kẹp, làm tròn độ.'),
    st.el, out, h('p', { class: 'lab' }, 'Bảng lệch tàu (độ)'), card);
  upd();
  return { el, upd };
}

export function panelTide(X) {
  const marks = X.data.tide.marks;
  const start = G.parseTime(marks[0][0]);
  const tstr = (off) => G.fmtTime(start + off * 60).slice(0, 5);
  const x = (m) => 12 + (m / 360) * 276;
  const y = (v) => 100 - (v / 3.6) * 84;
  const sv = svgEl('svg', { viewBox: '0 0 300 124', class: 'tide', role: 'img', 'aria-label': 'Đường triều từ 18:20 đến 00:20' });
  const pts = marks.map(([t, v]) => { let s = G.parseTime(t); if (s < start) s += 86400; return [(s - start) / 60, v]; });
  sv.append(svgEl('rect', { x: 0, y: 0, width: 300, height: 124, class: 'bg' }));
  sv.append(svgEl('polyline', { points: pts.map(([m, v]) => `${x(m)},${y(v)}`).join(' '), class: 'line' }));
  for (const [m, v] of pts) sv.append(svgEl('circle', { cx: x(m), cy: y(v), r: 3.5, class: 'dot' }));
  sv.append(svgEl('text', { x: 12, y: 118, 'font-size': 12, class: 'tx' }, marks[0][0]));
  sv.append(svgEl('text', { x: 288, y: 118, 'font-size': 12, 'text-anchor': 'end', class: 'tx' }, marks[marks.length - 1][0]));
  const cur = svgEl('line', { y1: 8, y2: 104, class: 'cur' });
  const cd = svgEl('circle', { r: 5, class: 'cd' });
  sv.append(cur, cd);
  const out = h('output', { class: 'readout', 'aria-live': 'polite' });
  const range = h('input', { type: 'range', min: '0', max: '360', step: '1', value: String(X.S.tideOff), class: 'range', 'aria-label': 'Giờ trên bảng triều, phút kể từ 18:20' });
  const st = stepper({ label: 'Phút kể từ 18:20', unit: 'phút', step: 1, big: 10, min: 0, max: 360, value: X.S.tideOff, onChange: (v) => { range.value = String(v); X.S.tideOff = v; upd(); } });
  range.addEventListener('input', () => { X.S.tideOff = Number(range.value); st.set(X.S.tideOff); upd(); });
  function upd() {
    const off = X.S.tideOff;
    const v = X.meas({ tool: 'tide', time: tstr(off) });
    cur.setAttribute('x1', x(off)); cur.setAttribute('x2', x(off));
    cd.setAttribute('cx', x(off)); cd.setAttribute('cy', y(v ?? 0));
    out.textContent = `Giờ ${tstr(off)} · thước đọc ${f2(v ?? 0)} m (số bảng, chưa có nước dâng bão)`;
  }
  const list = h('div', { class: 'devtab' });
  for (const [t, v] of marks) list.append(h('span', {}, `${t}: ${f2(v)}`));
  const el = h('div', { class: 'tool' },
    h('p', { class: 'hint' }, 'Mốc của bảng nằm ở phút :20. Giờ nằm giữa hai mốc thì nội suy.'),
    sv, range, st.el, out, list);
  upd();
  return { el, upd };
}

export function panelClock(X) {
  const ahead = X.data.constants.red_ahead_s / 60;
  const ok = (s) => /^\d{1,2}:\d{2}(:\d{2})?$/.test(s.trim());
  const lab = h('input', { type: 'text', inputmode: 'numeric', class: 'txt', placeholder: 'HH:MM hoặc HH:MM:SS', 'aria-label': 'Nhãn giờ trên dải đỏ' });
  const o1 = h('output', { class: 'readout', 'aria-live': 'polite' }, 'Nhập nhãn đỏ rồi bấm Đổi.');
  const t1 = h('input', { type: 'text', inputmode: 'numeric', class: 'txt', placeholder: 'Từ HH:MM:SS', 'aria-label': 'Giờ bắt đầu' });
  const t2 = h('input', { type: 'text', inputmode: 'numeric', class: 'txt', placeholder: 'Đến HH:MM:SS', 'aria-label': 'Giờ kết thúc' });
  const o2 = h('output', { class: 'readout', 'aria-live': 'polite' }, 'Nhập hai giờ rồi bấm Tính. Qua nửa đêm vẫn đúng.');
  const conv = (e) => {
    e.preventDefault();
    if (!ok(lab.value)) { o1.textContent = 'Nhập đúng dạng HH:MM hoặc HH:MM:SS.'; return; }
    const r = X.meas({ tool: 'red', label: lab.value.trim() });
    o1.textContent = `Nhãn đỏ ${lab.value.trim()} = giờ tháp ${r} (đỏ nhanh ${ahead} phút)`;
  };
  const span = (e) => {
    e.preventDefault();
    if (!ok(t1.value) || !ok(t2.value)) { o2.textContent = 'Nhập đúng dạng HH:MM hoặc HH:MM:SS.'; return; }
    const s = X.meas({ tool: 'span', t1: t1.value.trim(), t2: t2.value.trim() });
    o2.textContent = `${s} giây = ${Math.floor(s / 60)} phút ${s % 60} giây = ${f2(s / 60)} phút`;
  };
  const el = h('div', { class: 'tool' },
    h('form', { class: 'sub', onsubmit: conv },
      h('p', { class: 'lab' }, 'Giờ nhãn đỏ sang giờ tháp'), lab,
      h('button', { type: 'submit', class: 'btn' }, 'Đổi'), o1),
    h('form', { class: 'sub', onsubmit: span },
      h('p', { class: 'lab' }, 'Khoảng giờ (qua 00:00)'), t1, t2,
      h('button', { type: 'submit', class: 'btn' }, 'Tính'), o2));
  return { el, upd() {} };
}

export function panelPlace(X) {
  const C = X.S.cand;
  const K = X.S.sight;
  const info = h('output', { class: 'readout', 'aria-live': 'polite' });
  const sv = svgEl('svg', { viewBox: '0 0 300 76', class: 'sight', role: 'img', 'aria-label': 'Kính ngắm hai chấm trắng' });
  const dA = svgEl('circle', { cx: 150, cy: 30, r: 10, class: 'wd' });
  const dB = svgEl('circle', { cx: 150, cy: 30, r: 10, class: 'wd b' });
  const st = svgEl('text', { x: 150, y: 66, 'text-anchor': 'middle', 'font-size': 14, class: 'tx' }, '');
  sv.append(svgEl('rect', { x: 0, y: 0, width: 300, height: 76, class: 'bg' }), svgEl('line', { x1: 0, y1: 52, x2: 300, y2: 52, class: 'hz' }), dA, dB, st);

  const from = markSelect(X, 'Tính từ mốc', C.from, (id) => { if (id) { C.from = id; recompute(); } });
  const ma = markSelect(X, 'Chấm thứ nhất', K.a, (id) => { if (id) { K.a = id; upd(); } });
  const mb = markSelect(X, 'Chấm thứ hai', K.b, (id) => { if (id) { K.b = id; upd(); } });
  const bs = stepper({ label: 'Hướng từ mốc', unit: '°', step: 1, big: 10, wrap: 360, value: C.brg, onChange: (v) => { C.brg = v; recompute(); } });
  const ds = stepper({ label: 'Khoảng cách', unit: 'm', step: 10, big: 50, min: 0, value: C.d, onChange: (v) => { C.d = v; recompute(); } });
  function recompute() {
    const f = X.marks()[C.from];
    if (f) C.p = G.project(f.p, C.brg, C.d);
    upd();
  }
  function upd() {
    const M = X.marks();
    if (C.p) {
      info.textContent = `Điểm thử: Đông ${Math.round(C.p[0])} m, Bắc ${Math.round(C.p[1])} m`;
      const a = M[K.a];
      const b = M[K.b];
      if (a && b) {
        const off = G.offsetDeg(C.p, a.p, b.p);
        const dx = Math.max(-140, Math.min(140, off * 12));
        dB.setAttribute('cx', 150 + dx);
        st.textContent = Math.abs(off) <= 0.25 ? 'Chồng nhau' : `Lệch ${f1(off)}°`;
      }
    } else {
      info.textContent = 'Chưa có điểm thử. Chọn mốc và nhập hướng, khoảng cách, hoặc chạm hải đồ.';
      st.textContent = 'Chưa có điểm thử';
    }
    X.overlay();
  }
  const el = h('div', { class: 'tool' },
    h('p', { class: 'hint' }, 'Đặt điểm theo hướng và khoảng cách từ một mốc, hoặc chạm hải đồ. Kính ngắm cho thấy hai chấm có chồng nhau tại điểm thử.'),
    from.el, bs.el, ds.el, info,
    h('div', { class: 'row2' }, ma.el, mb.el), sv,
    h('div', { class: 'btns' },
      h('button', { type: 'button', class: 'btn primary', onclick: () => { if (!C.p) { X.say('Chưa có điểm thử.'); return; } X.plot(C.p); } }, 'Đặt làm điểm tàu'),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => { C.p = null; upd(); } }, 'Xoá điểm thử')));
  upd();
  return {
    el, upd,
    tap(p) {
      C.p = copy(p);
      const f = X.marks()[C.from];
      if (f) { C.brg = G.bearing(f.p, p); C.d = G.distance(f.p, p); bs.set(C.brg); ds.set(C.d); }
      upd();
    },
  };
}
