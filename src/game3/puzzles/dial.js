// Núm vặn dò kênh: kéo xoay (pointer), phím mũi tên, tĩnh điện giảm khi gần kênh đúng.
import { audio } from '../../shared/audio.js';
import { frequencyOffset, staticLevel } from './logic.js';

const SWEEP = 270;      // độ xoay toàn dải
const HOLD_MS = 1200;   // thời gian giữ trong dung sai
const NS_CSS_ID = 'g3-dial-css';

const CSS = `
.g3d{display:flex;flex-direction:column;align-items:center;gap:12px;color:var(--ink);font-family:var(--font-ui);user-select:none;-webkit-user-select:none}
.g3d-read{display:flex;align-items:baseline;gap:10px;padding:6px 18px;border:1px solid var(--line);border-radius:var(--radius);background:var(--bg-1)}
.g3d-label{color:var(--ink-dim);font-size:.9rem}
.g3d-num{font:700 2rem var(--font-mono);color:var(--lamp);font-variant-numeric:tabular-nums;min-width:4ch;text-align:right}
.g3d-knob{width:min(76vw,260px);aspect-ratio:1;border-radius:50%;touch-action:none;cursor:grab}
.g3d-knob:active{cursor:grabbing}
.g3d-knob svg{width:100%;height:100%;display:block}
.g3d-ticks line{stroke:var(--line);stroke-width:2;stroke-linecap:round}
.g3d-ticks .maj{stroke:var(--blue-soft);stroke-width:3}
.g3d-notch{stroke:var(--line);stroke-width:3;stroke-linecap:round}
.g3d-disc{fill:var(--bg-2);stroke:var(--blue);stroke-width:2}
.g3d-ind{stroke:var(--lamp);stroke-width:6;stroke-linecap:round}
.g3d-cap{fill:var(--bg-1);stroke:var(--line);stroke-width:2}
.g3d.locked .g3d-ind{stroke:var(--ok)}
.g3d.locked .g3d-disc{stroke:var(--ok)}
.g3d-meter,.g3d-hold{width:min(76vw,260px)}
.g3d-meter{display:flex;align-items:center;gap:10px;font-size:.8rem;color:var(--ink-dim)}
.g3d-meter div,.g3d-hold{flex:1;height:8px;border-radius:99px;background:var(--bg-1);border:1px solid var(--line);overflow:hidden}
.g3d-hold{flex:none;height:6px}
.g3d-meter i,.g3d-hold i{display:block;height:100%;width:0}
.g3d-meter i{background:linear-gradient(90deg,var(--cyan),var(--danger))}
.g3d-hold i{background:var(--ok)}
.g3d-status{margin:0;min-height:1.4em;font-size:.95rem;color:var(--ink-dim);text-align:center}
.g3d.locked .g3d-status{color:var(--ok)}
`;

const MSG = {
  lock: 'Đã khóa kênh.',
  hold: 'Giữ yên núm…',
  loud: 'Nhiễu mạnh, chưa bắt được sóng.',
  soft: 'Nhiễu nhẹ dần.',
  near: 'Gần rồi, vặn thật chậm.',
};

function injectCss() {
  if (document.getElementById(NS_CSS_ID)) return;
  const s = document.createElement('style');
  s.id = NS_CSS_ID;
  s.textContent = CSS;
  document.head.append(s);
}

export function createDial({ min = 0, max = 100, step = 1, target, tolerance = step, label = 'Kênh', onLock } = {}) {
  injectCss();
  const range = max - min;
  const span = range / 4;
  const dec = (String(step).split('.')[1] || '').length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v) => Math.min(max, Math.max(min, v));
  const snap = (v) => clamp(Number((Math.round((clamp(v) - min) / step) * step + min).toFixed(dec)));
  const fmt = (v) => v.toFixed(dec).replace('.', ',');

  const ticks = Array.from({ length: 28 }, (_, i) =>
    `<line class="${i % 9 === 0 ? 'maj' : ''}" x1="100" y1="${i % 9 === 0 ? 6 : 9}" x2="100" y2="18" transform="rotate(${-135 + i * 10} 100 100)"/>`).join('');
  const notches = Array.from({ length: 12 }, (_, i) =>
    `<line class="g3d-notch" x1="100" y1="40" x2="100" y2="47" transform="rotate(${i * 30} 100 100)"/>`).join('');

  const el = document.createElement('div');
  el.className = 'g3d';
  el.innerHTML = `
<div class="g3d-read" aria-hidden="true"><span class="g3d-label"></span><b class="g3d-num"></b></div>
<div class="g3d-knob" role="slider" tabindex="0">
  <svg viewBox="0 0 200 200" aria-hidden="true">
    <g class="g3d-ticks">${ticks}</g>
    <g class="g3d-body">
      <circle class="g3d-disc" cx="100" cy="100" r="64"/>
      ${notches}
      <line class="g3d-ind" x1="100" y1="50" x2="100" y2="76"/>
      <circle class="g3d-cap" cx="100" cy="100" r="22"/>
    </g>
  </svg>
</div>
<div class="g3d-meter" aria-hidden="true"><span>Nhiễu</span><div><i></i></div></div>
<div class="g3d-hold" aria-hidden="true"><i></i></div>
<p class="g3d-status" aria-live="polite"></p>`;

  const q = (s) => el.querySelector(s);
  const knob = q('.g3d-knob'), body = q('.g3d-body'), num = q('.g3d-num');
  const meter = q('.g3d-meter i'), holdBox = q('.g3d-hold'), holdBar = q('.g3d-hold i'), st = q('.g3d-status');
  q('.g3d-label').textContent = label;
  knob.setAttribute('aria-label', label);
  knob.setAttribute('aria-valuemin', min);
  knob.setAttribute('aria-valuemax', max);
  if (reduce) holdBox.hidden = true; // thanh chạy cần chuyển động; đã có chữ trạng thái

  let val = min, level = 1, locked = false, holding = false, timer = 0, lastKey = '', drag = null;

  const holdFill = (on, animate) => {
    holdBar.style.transition = animate ? `width ${HOLD_MS}ms linear` : 'none';
    holdBar.style.width = on ? '100%' : '0';
  };

  function status() {
    const k = locked ? 'lock' : holding ? 'hold' : level > 0.6 ? 'loud' : level > 0.2 ? 'soft' : 'near';
    if (k !== lastKey) { lastKey = k; st.textContent = MSG[k]; }
  }

  function set(v) {
    val = snap(v);
    const off = frequencyOffset(val, target);
    level = staticLevel(off, tolerance, span);
    const inTol = off <= tolerance + 1e-9;

    body.setAttribute('transform', `rotate(${-135 + ((val - min) / range) * SWEEP} 100 100)`);
    num.textContent = fmt(val);
    knob.setAttribute('aria-valuenow', val);
    knob.setAttribute('aria-valuetext', `${label} ${fmt(val)}`);
    meter.style.width = `${Math.round(level * 100)}%`;

    if (!locked) {
      if (inTol !== holding) { holding = inTol; holdFill(inTol, inTol); }
      if (inTol && !timer) {
        timer = setTimeout(() => {
          timer = 0; locked = true; holding = false;
          el.classList.add('locked');
          status();
          audio.success();
          if (typeof onLock === 'function') onLock(val);
        }, HOLD_MS);
      } else if (!inTol && timer) { clearTimeout(timer); timer = 0; }
    }
    status();
  }

  const polar = (e) => {
    const r = knob.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    return { a: (Math.atan2(dx, -dy) * 180) / Math.PI, d: Math.hypot(dx, dy) };
  };

  knob.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    knob.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, last: polar(e).a, raw: val };
    knob.focus({ preventScroll: true });
    e.preventDefault();
  });
  knob.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { a, d } = polar(e);
    if (d < 10) return; // sát tâm: góc không ổn định
    let da = a - drag.last;
    if (da > 180) da -= 360; else if (da < -180) da += 360;
    drag.last = a;
    drag.raw = clamp(drag.raw + (da / SWEEP) * range);
    set(drag.raw);
  });
  const endDrag = () => { drag = null; };
  knob.addEventListener('pointerup', endDrag);
  knob.addEventListener('pointercancel', endDrag);
  knob.addEventListener('lostpointercapture', endDrag);

  knob.addEventListener('keydown', (e) => {
    const dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (dir) set(val + dir * step * (e.shiftKey ? 10 : 1));
    else if (e.key === 'PageUp') set(val + step * 10);
    else if (e.key === 'PageDown') set(val - step * 10);
    else if (e.key === 'Home') set(min);
    else if (e.key === 'End') set(max);
    else return;
    e.preventDefault();
  });

  // Tĩnh điện: audio chưa có noise, dùng tone ngắn tần số ngẫu nhiên; âm lượng theo level.
  const hiss = setInterval(() => {
    if (!el.isConnected || document.hidden || level < 0.03) return;
    audio.tone(700 + Math.random() * 2600, 0.1, 'sawtooth', 0.06 * level);
  }, 90);

  function startValue() {
    const a = min + range * 0.1, b = max - range * 0.1;
    return Math.abs(a - target) > Math.abs(b - target) ? a : b;
  }

  function reset() {
    clearTimeout(timer); timer = 0;
    locked = false; holding = false; lastKey = '';
    el.classList.remove('locked');
    holdFill(false, false);
    set(startValue());
  }

  function destroy() {
    clearInterval(hiss);
    clearTimeout(timer);
    drag = null;
    el.remove();
  }

  reset();
  return { el, destroy, reset, value: () => val };
}
