import { indexPoints } from './case-loader.js';

const norm = (t) => (Array.isArray(t) ? t : [t.a, t.rel, t.b]);
const same = (x, y) => String(x ?? '').trim().toLowerCase() === String(y ?? '').trim().toLowerCase();

// Quan hệ đối xứng: khóa không phụ thuộc thứ tự hai đầu.
function key([a, r, b], sym) { return sym.includes(r) && a > b ? `${b}|${r}|${a}` : `${a}|${r}|${b}`; }

// Hàm thuần, không DOM. threads: [[a,rel,b]] hoặc [{a,rel,b}]. answer: {field: value}.
// Mỗi nhóm bằng chứng cần một dây riêng hợp lệ (một trong các phương án của nhóm). Thưởng chỉ khi đủ nhóm và đúng đáp án.
export function scoreFocus(c, focusId, threads = [], answer = {}) {
  const f = c.focuses.find((x) => x.id === focusId);
  if (!f) throw new Error(`không có trọng điểm ${focusId}`);
  const s = c.scoring, sym = s.symmetric;
  const seen = new Set(), uniq = [], extra = [];
  for (const t of threads.map(norm)) {
    const k = key(t, sym);
    if (seen.has(k)) { extra.push(t); continue; }
    seen.add(k); uniq.push([t, k]);
  }
  const used = new Set(), missing = [];
  let hit = 0;
  f.evidence.forEach((group, gi) => {
    const ks = group.map((t) => key(t, sym));
    const m = uniq.find(([, k]) => !used.has(k) && ks.includes(k));
    if (m) { used.add(m[1]); hit++; } else missing.push({ group: gi });
  });
  for (const [t, k] of uniq) if (!used.has(k)) extra.push(t);
  for (const k of Object.keys(f.answer)) if (!same(answer[k], f.answer[k])) missing.push({ field: k });
  const complete = missing.length === 0;
  const score = hit * s.perGroup + (complete ? s.completeBonus : 0);
  const max = f.evidence.length * s.perGroup + s.completeBonus;
  return { score, max, complete, missing, extra, explanation: complete ? f.explanation : f.retry };
}

const h = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k.flat().filter((x) => x != null)); return e; };
const sel = (opts, cur, on, ph) => {
  const s = h('select', { onchange: () => on(s.value) }, ph ? h('option', { value: '', textContent: ph }) : null, opts.map(([v, t]) => h('option', { value: v, textContent: t })));
  s.value = cur ?? '';
  return s;
};

export class FocusPanel {
  // revealed: () => iterable id point đã mở. overlays: null hoặc () => iterable tên phép chồng đã xong.
  constructor(c, { revealed = () => [], overlays = null, onChange } = {}) {
    Object.assign(this, { c, revealed, overlays, onChange, idx: indexPoints(c), root: null });
    this.threads = new Map(); this.answers = new Map(); this.results = new Map();
    this.best = new Map(); this.cleared = new Set(); this.hints = new Map(); this.draft = new Map();
  }
  focus(id) { return this.c.focuses.find((f) => f.id === id); }
  locked(f) {
    const od = this.overlays ? new Set(this.overlays()) : null;
    return f.requires.some((r) => !this.cleared.has(r)) || (od ? f.overlays.some((o) => !od.has(o)) : false);
  }
  _list(id) { if (!this.threads.has(id)) this.threads.set(id, []); return this.threads.get(id); }
  _ans(id) { if (!this.answers.has(id)) this.answers.set(id, {}); return this.answers.get(id); }
  addThread(fid, a, rel, b) {
    const f = this.focus(fid);
    if (!f || this.locked(f)) return 'Trọng điểm đang khoá.';
    const rev = new Set(this.revealed());
    if (!a || !b) return 'Chọn đủ hai điểm.';
    if (a === b) return 'Hai điểm trùng nhau.';
    if (!rev.has(a) || !rev.has(b)) return 'Điểm chưa mở.';
    if (!this.c.scoring.relations.includes(rel)) return 'Quan hệ không hợp lệ.';
    const l = this._list(fid);
    if (l.length >= this.c.scoring.threadsPerFocus) return `Tối đa ${this.c.scoring.threadsPerFocus} dây.`;
    l.push([a, rel, b]);
    return null;
  }
  removeThread(fid, i) { this._list(fid).splice(i, 1); }
  submit(fid) {
    const f = this.focus(fid);
    if (!f || this.locked(f)) return null;
    const rev = new Set(this.revealed());
    const r = scoreFocus(this.c, fid, this._list(fid).filter(([a, , b]) => rev.has(a) && rev.has(b)), this._ans(fid));
    this.results.set(fid, r);
    this.best.set(fid, Math.max(this.best.get(fid) ?? 0, r.score));
    if (r.complete) this.cleared.add(fid);
    this.onChange?.(this.total());
    return r;
  }
  total() { return Math.min(this.c.scoring.max, [...this.best.values()].reduce((a, b) => a + b, 0)); }

  render(root) { this.root = root; root.replaceChildren(...this.c.focuses.map((f) => this._card(f))); }

  _card(f) {
    const sec = h('section', { className: 'focus' });
    sec.dataset.focus = f.id;
    const redo = () => sec.replaceWith(this._card(f));
    sec.append(h('h3', { textContent: `${f.id} · ${f.title}` }));
    if (this.locked(f)) { sec.append(h('p', { className: 'locked', textContent: 'Chưa mở. Cần xong trọng điểm trước và phép chồng liên quan.' })); return sec; }
    sec.append(h('p', { className: 'q', textContent: f.question }));
    const ans = this._ans(f.id);
    for (const [k, d] of Object.entries(f.fields)) {
      const opts = d.options ?? (d.input === 'people' ? this.c.people : null);
      let ctl;
      if (opts) ctl = sel(opts.map((o) => [String(o), String(o)]), ans[k], (v) => { ans[k] = v; }, '—');
      else {
        ctl = h('input', { type: d.input === 'shift' ? 'number' : 'text', value: ans[k] ?? '', placeholder: d.input === 'time' ? 'HH:MM' : '', oninput: () => { ans[k] = ctl.value; } });
        if (d.input === 'shift') { const [lo, hi] = this.c.clocks.shiftRange; Object.assign(ctl, { min: lo, max: hi, step: 1 }); }
      }
      sec.append(h('label', { className: 'field' }, `${d.label} `, ctl));
    }
    const pts = [...new Set(this.revealed())].filter((id) => this.idx.has(id));
    const pOpts = pts.map((id) => [id, `${id} · ${this.idx.get(id).point.location}`]);
    const dr = this.draft.get(f.id) ?? { a: '', rel: this.c.scoring.relations[0], b: '' };
    this.draft.set(f.id, dr);
    const msg = h('p', { className: 'msg' });
    sec.append(h('div', { className: 'thread-add' },
      sel(pOpts, dr.a, (v) => { dr.a = v; }, 'Điểm A'),
      sel(this.c.scoring.relations.map((r) => [r, r]), dr.rel, (v) => { dr.rel = v; }),
      sel(pOpts, dr.b, (v) => { dr.b = v; }, 'Điểm B'),
      h('button', { type: 'button', textContent: 'Nối', onclick: () => { const e = this.addThread(f.id, dr.a, dr.rel, dr.b); if (e) msg.textContent = e; else redo(); } }),
    ), msg);
    sec.append(h('ul', { className: 'threads' }, this._list(f.id).map(([a, r, b], i) =>
      h('li', {}, `${a} ${r} ${b} `, h('button', { type: 'button', textContent: 'Gỡ', onclick: () => { this.removeThread(f.id, i); redo(); } })))));
    const n = this.hints.get(f.id) ?? 0;
    sec.append(...f.hints.slice(0, n).map((t) => h('p', { className: 'hint', textContent: t })));
    sec.append(h('div', { className: 'row' },
      h('button', { type: 'button', textContent: 'Nộp', onclick: () => { this.submit(f.id); redo(); } }),
      h('button', { type: 'button', textContent: `Gợi ý ${n}/${f.hints.length}`, onclick: () => { if (n < f.hints.length) { this.hints.set(f.id, n + 1); redo(); } } }),
    ));
    const r = this.results.get(f.id);
    if (r) {
      const bad = r.missing.filter((m) => m.field).map((m) => f.fields[m.field].label);
      const g = r.missing.filter((m) => m.group !== undefined).length;
      sec.append(h('div', { className: 'result' + (r.complete ? ' ok' : ' bad') },
        h('p', { textContent: `Điểm ${r.score}/${r.max}` }),
        g ? h('p', { textContent: `Thiếu ${g} dây hợp lệ.` }) : null,
        bad.length ? h('p', { textContent: `Chưa đúng: ${bad.join(', ')}.` }) : null,
        r.extra.length ? h('p', { textContent: `Thừa ${r.extra.length} dây.` }) : null,
        h('p', { textContent: r.explanation })));
    }
    return sec;
  }
}
