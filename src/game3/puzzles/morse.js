// Câu đố Morse: nghe/nhìn xung, ghi lại bằng nút hoặc phím, so với target.
import { audio } from '../../shared/audio.js';
import { icons } from '../../shared/icons.js';
import { MORSE, encodeMorse, decodeMorse, normalizeMorse } from './logic.js';

const CSS_ID = 'g3-morse-css';
const CSS = `
.g3m{display:flex;flex-direction:column;gap:12px;color:var(--ink);font-family:var(--font-ui)}
.g3m-hint{margin:0;font-family:var(--font-serif);font-size:1.02rem;line-height:1.5}
.g3m-hint small{display:block;margin-top:4px;color:var(--ink-dim);font-family:var(--font-ui);font-size:.82rem}
.g3m-bar{display:flex;flex-wrap:wrap;gap:8px}
.g3m-bar .btn[aria-pressed="true"],.g3m-bar .btn[aria-expanded="true"]{border-color:var(--cyan);color:var(--cyan)}
.g3m-bar .btn:disabled{opacity:.6}
.g3m-scope{width:100%;height:72px;display:block;border:1px solid var(--line);border-radius:var(--radius);background:var(--bg-1)}
.g3m-chart{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:6px;padding:10px;border:1px solid var(--line);border-radius:var(--radius);background:var(--bg-1)}
.g3m-chart div{display:flex;justify-content:space-between;gap:6px;padding:4px 8px;border-radius:8px;background:var(--bg-2);font-family:var(--font-mono);font-size:.9rem}
.g3m-chart b{color:var(--lamp)}
.g3m-chart span{color:var(--ink-dim);letter-spacing:.08em}
.g3m-rec{min-height:56px;padding:10px 14px;border:1px solid var(--line);border-radius:var(--radius);background:var(--bg-1);font:1.3rem var(--font-mono);letter-spacing:.18em;white-space:pre-wrap;word-break:break-all}
.g3m-rec:empty::before{content:'Chưa ghi gì';color:var(--ink-dim);font:.95rem var(--font-ui);letter-spacing:0}
.g3m-keys{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.g3m-key{min-height:76px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;border:1px solid var(--line);border-radius:var(--radius);background:linear-gradient(180deg,var(--bg-3),var(--bg-2));font-weight:600;touch-action:manipulation}
.g3m-key:active:not(:disabled){background:var(--blue)}
.g3m-key:disabled,.g3m-edit .btn:disabled{opacity:.45;cursor:default}
.g3m-key i{display:block;background:currentColor}
.g3m-key .d{width:16px;height:16px;border-radius:50%}
.g3m-key .l{width:46px;height:12px;border-radius:6px}
.g3m-key .s{width:46px;height:12px;background:none;border:3px solid currentColor;border-top:none;border-radius:0 0 4px 4px}
.g3m-edit{display:flex;gap:8px}
.g3m-text{margin:0;color:var(--ink-dim);font-size:.9rem}
.g3m-text b{color:var(--lamp);font:700 1.1rem var(--font-mono);letter-spacing:.1em;margin-left:6px}
.g3m-status{margin:0;min-height:1.4em;font-size:.95rem;color:var(--ink-dim)}
.g3m-status.err{color:var(--danger)}
.g3m-status.ok{color:var(--ok)}
`;

const KEYMAP = new Map([['.', '.'], [',', '.'], ['-', '-'], ['_', '-'], [' ', ' ']]);
let seq = 0;

function injectCss() {
  if (document.getElementById(CSS_ID)) return;
  const s = document.createElement('style');
  s.id = CSS_ID;
  s.textContent = CSS;
  document.head.append(s);
}

// Phản chiếu đúng thời gian của audio.morse để xung nhìn khớp tiếng.
function schedule(code, unit) {
  const segs = [];
  let t = 0;
  for (const ch of code) {
    if (ch === '.') { segs.push([t, unit]); t += unit * 2; }
    else if (ch === '-') { segs.push([t, unit * 3]); t += unit * 4; }
    else if (ch === ' ') t += unit * 3;
  }
  return { segs, total: t };
}

export function createMorsePuzzle({ target, hz = 620, unit = 0.08, hintText = '', onSolve } = {}) {
  injectCss();
  const goal = normalizeMorse(encodeMorse(target));
  const plan = schedule(goal, unit);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const uid = ++seq;

  let input = '', solved = false, playing = false, visualOnly = false;
  let raf = 0, t0 = 0, lastMsg = '', col = null;

  const el = document.createElement('div');
  el.className = 'g3m';
  el.innerHTML = `
<p class="g3m-hint"><span></span><small></small></p>
<div class="g3m-bar">
  <button type="button" class="btn primary g3m-play">${icons.sound}<span>Nghe</span></button>
  <button type="button" class="btn ghost g3m-eye" aria-pressed="false">Chỉ nhìn</button>
  <button type="button" class="btn ghost g3m-tab" aria-expanded="false" aria-controls="g3m-chart-${uid}">Bảng tra</button>
</div>
<canvas class="g3m-scope" aria-hidden="true"></canvas>
<div class="g3m-chart" id="g3m-chart-${uid}" hidden></div>
<div class="g3m-rec" tabindex="0" role="textbox" aria-readonly="true" aria-label="Bản ghi Morse của bạn"></div>
<div class="g3m-keys">
  <button type="button" class="g3m-key" data-sym="." aria-label="Chấm"><i class="d"></i><span>Chấm</span></button>
  <button type="button" class="g3m-key" data-sym="-" aria-label="Gạch"><i class="l"></i><span>Gạch</span></button>
  <button type="button" class="g3m-key" data-sym=" " aria-label="Cách chữ"><i class="s"></i><span>Cách chữ</span></button>
</div>
<div class="g3m-edit">
  <button type="button" class="btn ghost" data-act="back">Lùi</button>
  <button type="button" class="btn ghost" data-act="clear">Xóa hết</button>
</div>
<p class="g3m-text">Bản dịch tạm:<b></b></p>
<p class="g3m-status" aria-live="polite"></p>`;

  const q = (s) => el.querySelector(s);
  const playBtn = q('.g3m-play'), playLabel = q('.g3m-play span');
  const eyeBtn = q('.g3m-eye'), tabBtn = q('.g3m-tab'), chart = q('.g3m-chart');
  const cv = q('.g3m-scope'), rec = q('.g3m-rec'), txt = q('.g3m-text b'), st = q('.g3m-status');
  const locks = el.querySelectorAll('.g3m-key, .g3m-edit .btn');

  q('.g3m-hint span').textContent = hintText;
  q('.g3m-hint small').textContent = goal.includes('/')
    ? 'Cách chữ: bấm một lần. Sang từ mới: bấm Cách chữ hai lần. Phím: . - và Space.'
    : 'Phím tắt: . - và Space.';
  chart.innerHTML = Object.entries(MORSE).map(([k, v]) => `<div><b>${k}</b><span>${v}</span></div>`).join('');

  function setStatus(msg, kind = '') {
    st.textContent = msg;
    st.className = `g3m-status ${kind}`;
  }

  function update() {
    const n = normalizeMorse(input);
    rec.textContent = input;
    txt.textContent = decodeMorse(input) || '—';
    if (n === goal && goal) return solve();
    if (n && !goal.startsWith(n)) {
      if (lastMsg !== 'err') { lastMsg = 'err'; audio.fail(); }
      setStatus('Chưa khớp. Dùng Lùi hoặc Xóa hết.', 'err');
    } else if (lastMsg === 'err') { lastMsg = ''; setStatus(''); }
  }

  function solve() {
    solved = true;
    locks.forEach((b) => { b.disabled = true; });
    const text = decodeMorse(goal);
    setStatus(`Đã giải mã: ${text}`, 'ok');
    audio.success();
    if (typeof onSolve === 'function') onSolve(text);
  }

  function push(sym) {
    if (solved) return;
    if (sym === ' ') {
      if (!input || input.endsWith(' / ')) return;
      input = input.endsWith(' ') ? `${input.slice(0, -1)} / ` : `${input} `;
    } else input += sym;
    audio.click();
    update();
  }

  function back() {
    if (solved || !input) return;
    input = input.endsWith(' / ') ? input.slice(0, -3) : input.slice(0, -1);
    update();
  }

  // --- xung nhìn ---
  function draw(e) {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    const dpr = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    if (!col) {
      const cs = getComputedStyle(el), v = (n, d) => cs.getPropertyValue(n).trim() || d;
      col = { lamp: v('--lamp', '#ffd27a'), bar: v('--blue-soft', '#7fb2ff'), line: v('--line', '#1d3a6b'), cyan: v('--cyan', '#5ad1ff') };
    }
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const cy = h / 2, LEFT = 56, NOW = 72, PPS = 140;
    let on = false;

    if (e >= 0) {
      for (const [s, d] of plan.segs) if (e >= s && e <= s + d) on = true;
      if (!reduce) {
        g.save();
        g.beginPath(); g.rect(LEFT, 0, w - LEFT, h); g.clip();
        g.strokeStyle = col.line; g.lineWidth = 1;
        g.beginPath(); g.moveTo(LEFT, cy); g.lineTo(w, cy); g.stroke();
        for (const [s, d] of plan.segs) {
          const x = NOW + (s - e) * PPS, bw = d * PPS;
          if (x + bw < LEFT || x > w) continue;
          g.fillStyle = e >= s && e <= s + d ? col.lamp : col.bar;
          g.fillRect(x, cy - 9, bw, 18);
        }
        g.strokeStyle = col.cyan; g.lineWidth = 2;
        g.beginPath(); g.moveTo(NOW, 6); g.lineTo(NOW, h - 6); g.stroke();
        g.restore();
      }
    } else {
      g.strokeStyle = col.line; g.lineWidth = 1;
      g.beginPath(); g.moveTo(LEFT, cy); g.lineTo(w, cy); g.stroke();
    }

    // đèn báo
    g.beginPath(); g.arc(28, cy, 12, 0, Math.PI * 2);
    if (on) { g.shadowColor = col.lamp; g.shadowBlur = 18; g.fillStyle = col.lamp; g.fill(); g.shadowBlur = 0; }
    else { g.strokeStyle = col.line; g.lineW
