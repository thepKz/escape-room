// Câu đố Morse cho Game 3 "Tín Hiệu Cuối". Đích chỉ nằm trong closure, không xuất hiện trong DOM.
import { encodeMorse, decodeMorse, normalizeMorse, MORSE } from './logic.js';
import { audio } from '../../shared/audio.js';

const CSS = `
.mp-root{display:grid;gap:12px;max-width:640px;font:inherit;color:inherit}
.mp-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.mp-btn{min-height:44px;min-width:44px;padding:8px 16px;border:1px solid #6b7a8c;border-radius:8px;background:#1d2733;color:#e8edf3;font:inherit;cursor:pointer}
.mp-btn:hover{background:#26364a}
.mp-btn:focus-visible{outline:3px solid #ffd35a;outline-offset:2px}
.mp-btn[aria-pressed="true"],.mp-btn[aria-expanded="true"]{border-color:#ffd35a}
.mp-btn[disabled]{opacity:.5;cursor:not-allowed}
.mp-big{flex:1 1 0;min-height:64px;font-size:1.25rem}
.mp-scope{display:flex;gap:10px;align-items:center}
.mp-canvas{flex:1;width:100%;height:60px;background:#0d1219;border:1px solid #3a4756;border-radius:8px}
.mp-lamp{width:44px;height:44px;border-radius:50%;background:#2a2f36;border:2px solid #6b7a8c;flex:none}
.mp-lamp.mp-on{background:#ffd35a;border-color:#fff3c4;box-shadow:0 0 14px #ffd35a}
.mp-rec,.mp-dec{min-height:44px;padding:8px 12px;border:1px solid #3a4756;border-radius:8px;background:#0d1219;font-family:monospace;font-size:1.2rem;word-break:break-all}
.mp-rec{letter-spacing:.15em}
.mp-label{font-size:.85rem;opacity:.8}
.mp-table{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:4px 12px;margin:0;padding:8px;border:1px solid #3a4756;border-radius:8px;font-family:monospace;list-style:none}
.mp-table[hidden]{display:none}
.mp-status{min-height:1.4em}
.mp-ok{color:#7fe3a0}
@media (prefers-reduced-motion:reduce){.mp-btn,.mp-lamp{transition:none}}
`;

const h = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  e.append(...kids);
  return e;
};
const glyph = (s) => s.replace(/\./g, '·').replace(/-/g, '−');

export function createMorsePuzzle({ target, hz = 620, unit = 0.08, hintText = '', onSolve } = {}) {
  const expected = normalizeMorse(encodeMorse(target));
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  let rec = '', solved = false, visualOnly = false, raf = 0, t0 = 0, segs = [], total = 0, lampOn = false;

  const btn = (cls, label, aria, fn) => h('button', { type: 'button', class: `mp-btn ${cls}`, 'aria-label': aria || label, onclick: fn }, label);

  const canvas = h('canvas', { class: 'mp-canvas', width: '600', height: '60', role: 'img', 'aria-label': 'Dải xung tín hiệu Morse' });
  const g = canvas.getContext('2d');
  const lamp = h('div', { class: 'mp-lamp', 'aria-hidden': 'true' });
  const recEl = h('div', { class: 'mp-rec', 'aria-label': 'Chuỗi Morse đã ghi' });
  const decEl = h('div', { class: 'mp-dec', role: 'status', 'aria-live': 'polite', 'aria-label': 'Bản giải mã tạm thời' });
  const status = h('div', { class: 'mp-status', role: 'status', 'aria-live': 'polite' });

  const table = h('ul', { class: 'mp-table', id: `mp-table-${Math.random().toString(36).slice(2, 8)}`, hidden: '' },
    ...Object.entries(MORSE).map(([k, v]) => h('li', {}, `${k} ${glyph(v)}`)));

  const setLamp = (on) => { if (on !== lampOn) { lampOn = on; lamp.classList.toggle('mp-on', on); } };

  function buildSegs(code) {
    // Cùng nhịp với audio.morse: chấm 1 đơn vị + nghỉ 1; gạch 3 + nghỉ 1; khoảng trắng 3.
    const out = []; let t = 0;
    for (const ch of code) {
      if (ch === '.') { out.push([t, unit]); t += unit * 2; }
      else if (ch === '-') { out.push([t, unit * 3]); t += unit * 4; }
      else if (ch === ' ') t += unit * 3;
    }
    return { out, total: t };
  }

  function draw(t) {
    const W = canvas.width, H = canvas.height, cx = W * 0.25, pps = 120;
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#26364a'; g.fillRect(0, H / 2 - 1, W, 2);
    if (t < 0) { setLamp(false); return; }
    let active = false;
    for (const [s, d] of segs) {
      const on = t >= s && t < s + d;
      if (on) active = true;
      if (reduced) continue;
      const x = cx + (s - t) * pps, w = d * pps;
      if (x + w < 0 || x > W) continue;
      g.fillStyle = on ? '#ffd35a' : '#8a7a3a';
      g.fillRect(x, 18, w, 24);
    }
    if (!reduced) { g.fillStyle = '#e8edf3'; g.fillRect(cx - 1, 6, 2, H - 12); }
    setLamp(active);
  }

  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    draw(-1);
    listenBtn.disabled = false;
  }

  function frame() {
    const t = (performance.now() - t0) / 1000;
    draw(t);
    raf = t < total + 0.6 ? requestAnimationFrame(frame) : (stop(), 0);
  }

  function play() {
    audio.click();
    cancelAnimationFrame(raf);
    const code = encodeMorse(target);
    ({ out: segs, total } = buildSegs(code));
    if (audio.on && !visualOnly) audio.morse(code, hz, unit);
    t0 = performance.now();
    listenBtn.disabled = true;
    raf = requestAnimationFrame(frame);
  }

  function refresh() {
    recEl.textContent = rec ? glyph(rec) : '(chưa ghi)';
    decEl.textContent = rec ? decodeMorse(rec) : '';
    if (!solved && rec && normalizeMorse(rec) === expected) {
      solved = true;
      setDisabled(true);
      status.textContent = 'Tín hiệu khớp. Đã giải mã xong.';
      status.classList.add('mp-ok');
      audio.success();
      if (typeof onSolve === 'function') onSolve();
    }
  }

  function add(ch) {
    if (solved) return;
    audio.click();
    rec += ch;
    refresh();
  }

  function gap() {
    if (solved || !rec) return;
    audio.click();
    if (rec.endsWith(' / ')) return;
    rec = rec.endsWith(' ') ? `${rec.slice(0, -1)} / ` : `${rec} `;
    refresh();
  }

  function back() {
    if (solved || !rec) return;
    rec = rec.endsWith(' / ') ? rec.slice(0, -3) : rec.slice(0, -1);
    refresh();
  }

  function clear() {
    if (solved) return;
    audio.click();
    rec = '';
    refresh();
  }

  const listenBtn = btn('mp-listen', 'Nghe', 'Nghe tín hiệu Morse', play);
  const visBtn = btn('mp-visual', 'Chỉ nhìn', 'Chỉ nhìn, tắt âm thanh khi nghe', () => {
    visualOnly = !visualOnly;
    visBtn.setAttribute('aria-pressed', String(visualOnly));
  });
  visBtn.setAttribute('aria-pressed', 'false');
  const dotBtn = btn('mp-big', 'Chấm ·', 'Chấm', () => add('.'));
  const dashBtn = btn('mp-big', 'Gạch −', 'Gạch', () => add('-'));
  const gapBtn = btn('mp-big', 'Cách chữ', 'Cách chữ, bấm hai lần để cách từ', gap);
  const clearBtn = btn('mp-clear', 'Xoá', 'Xoá toàn bộ chuỗi đã ghi', clear);
  const tblBtn = btn('mp-tbl', 'Bảng tra', 'Bật tắt bảng tra Morse', () => {
    const open = table.hidden;
    table.hidden = !open;
    tblBtn.setAttribute('aria-expanded', String(open));
  });
  tblBtn.setAttribute('aria-expanded', 'false');
  tblBtn.setAttribute('aria-controls', table.id);

  const inputs = [dotBtn, dashBtn, gapBtn, clearBtn];
  const setDisabled = (v) => inputs.forEach((b) => { b.disabled = v; });

  const onKey = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || solved) return;
    const t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    if (tag === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
    if (!el.isConnected) return;
    if (e.key === '.') add('.');
    else if (e.key === '-') add('-');
    else if (e.key === ' ') gap();
    else if (e.key === 'Backspace') back();
    else return;
    e.preventDefault();
  };
  document.addEventListener('keydown', onKey);

  const el = h('div', { class: 'mp-root', role: 'group', 'aria-label': 'Câu đố Morse' },
    h('style', {}, CSS),
    hintText ? h('p', { class: 'mp-hint' }, hintText) : '',
    h('div', { class: 'mp-row' }, listenBtn, visBtn),
    h('div', { class: 'mp-scope' }, canvas, lamp),
    h('div', { class: 'mp-label' }, 'Ghi lại bằng nút hoặc phím . - Space (Space hai lần: cách từ, Backspace: lùi một ký tự)'),
    h('div', { class: 'mp-row' }, dotBtn, dashBtn, gapBtn),
    h('div', { class: 'mp-row' }, clearBtn, tblBtn),
    h('div', { class: 'mp-label' }, 'Chuỗi đã ghi'), recEl,
    h('div', { class: 'mp-label' }, 'Bản giải mã tạm thời'), decEl,
    table, status);

  draw(-1);
  refresh();

  return {
    el,
    reset() {
      stop();
      rec = ''; solved = false;
      setDisabled(false);
      status.textContent = ''; status.classList.remove('mp-ok');
      refresh();
    },
    destroy() {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      el.remove();
    },
  };
}
