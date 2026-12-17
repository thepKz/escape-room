import { h, dialog } from './dom.js';
import { redToTower, initialShift, shiftRange } from './clocks.js';

const NAME = {
  carbon: 'Bản can trên sổ nhận', clocks: 'Hai thước giờ', photo: 'Ảnh và thước giờ',
  call: 'Rãnh gọi và sổ người gác', chart: 'Lá can trên bản luồng', sole: 'Dấu giày',
};

export function createOverlay({ c, tools, store, root, toast, onDone }) {
  const s = store.s;
  const fact = (id) => tools.idx.get(id).point.facts ?? {};
  const docsOf = (o) => new Set(o.points.map((id) => tools.idx.get(id).doc.id));
  const btn = (t, fn, label) => h('button', { type: 'button', className: 'btn step', textContent: t, 'aria-label': label ?? t, onclick: fn });

  function carbon(o) {
    const car = fact('D10.c').holes, { holes, columns: N } = fact('D09.b');
    const rows = Object.entries(holes);
    let mirror = false, sel = null;
    const cells = (on) => h('span', { className: 'cells' }, Array.from({ length: N }, (_, i) => h('i', { className: on.includes(i + 1) ? 'on' : '' })));
    const top = h('div'), sheet = h('div');
    const draw = () => {
      top.replaceChildren(h('p', { textContent: 'Bản can, cạnh rách ở trên:' }), cells(mirror ? car.map((x) => N + 1 - x) : car));
      sheet.replaceChildren(h('p', { textContent: 'Sổ nhận. Chọn dòng trùng:' }), ...rows.map(([k, hl]) =>
        h('button', { type: 'button', className: 'ovrow' + (sel === k ? ' on' : ''), 'aria-pressed': sel === k, onclick: () => { sel = k; draw(); } }, h('b', { textContent: k }), cells(hl))));
    };
    draw();
    const mir = h('label', { className: 'chk' }, h('input', { type: 'checkbox', onchange: (e) => { mirror = e.target.checked; draw(); } }), h('span', { textContent: 'Lật gương trái phải' }));
    return {
      el: h('div', {}, mir, top, sheet),
      ok: () => mirror === o.expected.mirror && !!sel && holes[sel].slice().sort((a, b) => a - b).join() === o.expected.columns.join(),
    };
  }

  // clocks, photo, call: trượt lệch giờ, đổi giờ đỏ sang giờ tháp.
  function shift(o) {
    const rows = o.points.map((id) => ({ id, clock: tools.idx.get(id).doc.clock, t: fact(id).time })).filter((r) => r.t);
    const [lo, hi] = shiftRange(c);
    let v = initialShift(c);
    const out = h('div', { className: 'ovrows' }), lab = h('output');
    const r = h('input', { type: 'range', min: lo, max: hi, step: 1, value: v, 'aria-label': 'Số phút cộng vào giờ đỏ' });
    const set = (n) => { v = Math.min(hi, Math.max(lo, n)); r.value = v; draw(); };
    function draw() {
      lab.textContent = `${v > 0 ? '+' : ''}${v} phút`;
      const towers = rows.filter((x) => x.clock === 'tower').map((x) => x.t);
      out.replaceChildren(...rows.map((x) => {
        if (x.clock === 'tower') return h('p', { className: 'ovr', textContent: `${x.id} · giờ tháp ${x.t}` });
        const m = redToTower(x.t, v), ok = towers.includes(m.time);
        return h('p', { className: 'ovr' + (ok ? ' ok' : ''), textContent: `${x.id} · giờ đỏ ${x.t} thành giờ tháp ${m.time}${m.day ? ` (${m.day > 0 ? '+' : ''}${m.day} ngày)` : ''}${ok ? ' · trùng' : ''}` });
      }));
    }
    r.oninput = () => set(+r.value);
    draw();
    return {
      el: h('div', {}, h('div', { className: 'shiftbar' }, btn('−', () => set(v - 1), 'Lùi một phút'), r, btn('+', () => set(v + 1), 'Tới một phút'), lab), out),
      ok: () => v === o.expected.shift,
    };
  }

  function chart(o) {
    const A = fact('D13.a'), B = fact('D13.b'), R = B.row, cols = 8;
    const X = (x) => 20 + x * 36, Y = (y) => 20 + (R - y) * 36, ext = (p) => (p[0] * R) / p[1];
    let g = '';
    for (let x = 0; x <= cols; x++) g += `<line class="g" x1="${X(x)}" y1="${Y(0)}" x2="${X(x)}" y2="${Y(R)}"/>`;
    for (let y = 0; y <= R; y++) g += `<line class="g" x1="${X(0)}" y1="${Y(y)}" x2="${X(cols)}" y2="${Y(y)}"/>`;
    const lm = Object.entries(B.landmarks).map(([x, t]) => `<text x="${X(x)}" y="12" text-anchor="middle">${t}</text>`).join('');
    const ln = (cls, p) => `<line class="${cls}" x1="${X(0)}" y1="${Y(0)}" x2="${X(ext(p))}" y2="${Y(R)}"/>`;
    const dot = (p) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4"/>`;
    const svg = h('div', { className: 'chart' });
    svg.innerHTML = `<svg viewBox="0 0 ${40 + cols * 36} ${40 + R * 36}" role="img" aria-label="Lưới bản luồng, tháp ở gốc">${g}${lm}${ln('lo', A.old)}${ln('ln', A.drift)}${dot(A.tower)}${dot(A.old)}${dot(A.drift)}</svg>`;
    const sel = (label, opts) => {
      const e = h('select', {}, h('option', { value: '', textContent: '—' }), opts.map((x) => h('option', { value: x, textContent: x })));
      return [h('label', { className: 'field' }, `${label} `, e), e];
    };
    const [l1, c1] = sel('Cột cắt theo phao cũ', Array.from({ length: cols }, (_, i) => i + 1));
    const [l2, c2] = sel('Cột cắt theo phao mới', Array.from({ length: cols }, (_, i) => i + 1));
    const [l3, cv] = sel('Che thử', ['Ngọn cao', 'Ngọn thấp', 'Không che']);
    return { el: h('div', {}, svg, l1, l2, l3), ok: () => +c1.value === o.expected.columns[0] && +c2.value === o.expected.columns[1] && cv.value === o.expected.cover };
  }

  function sole(o) {
    let rot = 0, mir = false;
    const shape = (deg, m) => {
      const d = h('div', { className: 'sole' });
      d.innerHTML = `<svg viewBox="-40 -70 80 140" aria-hidden="true"><g transform="rotate(${deg}) scale(${m ? -1 : 1} 1)"><path d="M0-60C22-60 26-30 20 0C16 25 20 55 0 60C-20 55 -16 25 -20 0C-26-30-22-60 0-60Z"/><circle cx="-20" cy="-8" r="7"/><circle cx="-6" cy="38" r="3"/><circle cx="7" cy="48" r="3"/></g></svg>`;
      return d;
    };
    const mine = h('div'), lab = h('output');
    const draw = () => { mine.replaceChildren(shape(rot, mir)); lab.textContent = `${rot}°`; };
    draw();
    return {
      el: h('div', {}, h('div', { className: 'soles' },
        h('figure', {}, mine, h('figcaption', { textContent: 'Bản dập' })),
        h('figure', {}, shape(180, false), h('figcaption', { textContent: 'Ảnh dấu bước mới' }))),
      h('div', { className: 'shiftbar' }, btn('Xoay 90°', () => { rot = (rot + 90) % 360; draw(); }), lab),
      h('label', { className: 'chk' }, h('input', { type: 'checkbox', onchange: (e) => { mir = e.target.checked; draw(); } }), h('span', { textContent: 'Lật gương' }))),
      ok: () => rot === o.expected.rotation && mir === o.expected.mirror,
    };
  }

  const KINDS = { carbon, clocks: shift, photo: shift, call: shift, chart, sole };

  function show(k) {
    const o = c.overlays[k], title = NAME[k] ?? k;
    const miss = o.points.filter((id) => !tools.isOpen(id));
    const body = [h('p', { textContent: o.instruction })];
    if (miss.length) {
      body.push(h('p', { className: 'ov-msg', textContent: `Chưa mở đủ điểm: ${miss.join(', ')}.` }));
      return dialog(root, { title, body, actions: [['Đóng']] });
    }
    const kind = KINDS[k](o);
    const msg = h('p', { className: 'ov-msg', role: 'status' });
    body.push(kind.el, msg);
    const done = s.overlays.includes(k);
    dialog(root, { title, body, cls: 'ov', actions: [[done ? 'Đã xong · kiểm lại' : 'Xác nhận', () => {
      if (!kind.ok()) { msg.textContent = 'Chưa khớp. Chỉnh lại rồi thử.'; return false; }
      if (!done) { s.overlays.push(k); store.persist(); onDone(k); }
      toast('Phép chồng khớp.');
    }, true]] });
  }

  function openFor(ids) {
    const m = Object.keys(c.overlays).filter((k) => ids.every((d) => docsOf(c.overlays[k]).has(d)));
    if (!m.length) return toast('Hai tài liệu này chưa ghép được với nhau.');
    if (m.length === 1) return show(m[0]);
    dialog(root, { title: 'Chọn phép chồng', body: m.map((k) => h('button', { type: 'button', className: 'btn', textContent: NAME[k] ?? k, onclick: () => show(k) })) });
  }
  return { openFor };
}
