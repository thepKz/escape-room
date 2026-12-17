// Bánh xe mật mã: vòng ngoài cố định (chữ mã), vòng trong xoay (chữ giải).
import { audio } from '../../shared/audio.js';
import { caesar, shiftChar } from './logic.js';

const norm = (s) => String(s).toUpperCase().replace(/\s+/g, ' ').trim();
const CSS = `
.g3c{max-width:390px;margin:auto;padding:16px;box-sizing:border-box;background:linear-gradient(#0b1d16,#07130f);color:#d8efe3;border:1px solid #1d3a2e;border-radius:16px;font:16px/1.4 system-ui,sans-serif;text-align:center}
.g3c svg{width:100%;max-width:320px;touch-action:none;cursor:grab;user-select:none;border-radius:50%}
.g3c svg:focus-visible,.g3c button:focus-visible{outline:2px solid #c9a45c;outline-offset:3px}
.g3c svg.drag{cursor:grabbing}
.g3c .in{transition:transform .25s ease}
.g3c .drag .in{transition:none}
.g3c text{font:600 13px system-ui,sans-serif;fill:#d8efe3}
.g3c .in text{fill:#3ddc97}
.g3c .row{display:flex;align-items:center;justify-content:center;gap:16px;margin:8px 0}
.g3c button{min-width:44px;min-height:44px;padding:0 18px;border-radius:12px;border:1px solid #2c5a47;background:#0e2a20;color:#d8efe3;font:inherit;cursor:pointer}
.g3c button.ok{background:#3ddc97;color:#07130f;border:0;font-weight:700}
.g3c button:disabled{opacity:.5;cursor:default}
.g3c .plain{min-height:2.8em;margin:8px 0;padding:8px;border-radius:10px;background:#0a1a14;color:#c9a45c;letter-spacing:.08em;word-break:break-word}
.g3c .cipher{opacity:.7;margin:4px 0;letter-spacing:.08em;word-break:break-word}
@media (prefers-reduced-motion:reduce){.g3c .in{transition:none}}`;

export function createCipherWheel({ alphabet, cipherText, expectedPlain, onSolve }) {
  const L = alphabet.length, step = 360 / L;
  // Hướng quay phụ thuộc shiftChar cộng hay trừ; dò một lần.
  const dir = alphabet.indexOf(shiftChar(alphabet[0], 1, alphabet)) === 1 ? 1 : -1;
  let shift = 0, solved = false, drag = null;

  const ring = (r, cls) => [...alphabet].map((ch, i) => {
    const a = (i * step - 90) * Math.PI / 180;
    return `<text class="${cls}" x="${(r * Math.cos(a)).toFixed(1)}" y="${(r * Math.sin(a)).toFixed(1)}" text-anchor="middle" dominant-baseline="central">${ch}</text>`;
  }).join('');

  const el = document.createElement('div');
  el.className = 'g3c';
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', 'Bánh xe mật mã');
  el.innerHTML = `<style>${CSS}</style>
<p class="cipher"></p>
<svg viewBox="-150 -150 300 300" tabindex="0" role="slider" aria-label="Phép dịch của bánh xe" aria-valuemin="0" aria-valuemax="${L - 1}">
<circle r="146" fill="#0b1d16" stroke="#c9a45c" stroke-width="2"/>
<circle r="110" fill="#0e2a20" stroke="#2c5a47"/>
<circle r="74" fill="#07130f" stroke="#2c5a47"/>
${ring(128, 'out')}
<g class="in">${ring(92, 'inl')}</g>
<path d="M-8,-150 L8,-150 L0,-136Z" fill="#c9a45c"/>
</svg>
<div class="row"><button type="button" class="dn" aria-label="Giảm phép dịch">−</button><output class="n" aria-live="polite"></output><button type="button" class="up" aria-label="Tăng phép dịch">+</button></div>
<p class="plain" aria-live="polite"></p>
<button type="button" class="ok">Xác nhận</button>
<p class="msg" role="status"></p>`;

  const $ = (s) => el.querySelector(s);
  const svg = $('svg'), inner = $('.in'), out = $('.n'), plain = $('.plain'), msg = $('.msg');
  $('.cipher').textContent = 'Mật mã: ' + cipherText;

  const render = () => {
    inner.style.transform = `rotate(${-dir * shift * step}deg)`;
    out.textContent = `Dịch: ${shift}`;
    plain.textContent = caesar(cipherText, shift, alphabet);
    svg.setAttribute('aria-valuenow', shift);
    svg.setAttribute('aria-valuetext', `Dịch ${shift}`);
  };
  const set = (n) => {
    const v = ((n % L) + L) % L;
    if (v === shift) return;
    shift = v; audio.click(); render(); msg.textContent = '';
  };
  const lock = (v) => {
    el.querySelectorAll('button').forEach((b) => { b.disabled = v; });
    svg.tabIndex = v ? -1 : 0; svg.setAttribute('aria-disabled', v);
  };

  const ang = (e) => {
    const r = svg.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
  };
  svg.addEventListener('pointerdown', (e) => {
    if (solved) return;
    const a = ang(e);
    drag = { s: shift, last: a, acc: 0 };
    svg.setPointerCapture(e.pointerId); svg.classList.add('drag');
  });
  svg.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const a = ang(e);
    let d = a - drag.last;
    if (d > 180) d -= 360; else if (d < -180) d += 360;
    drag.acc += d; drag.last = a;
    set(drag.s + Math.round(-dir * drag.acc / step));
  });
  const end = () => { drag = null; svg.classList.remove('drag'); };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  svg.addEventListener('keydown', (e) => {
    if (solved) return;
    const k = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (k) { e.preventDefault(); set(shift + k); }
    else if (e.key === 'Home') { e.preventDefault(); set(0); }
  });
  $('.dn').onclick = () => set(shift - 1);
  $('.up').onclick = () => set(shift + 1);
  $('.ok').onclick = () => {
    if (solved) return;
    if (norm(caesar(cipherText, shift, alphabet)) === norm(expectedPlain)) {
      solved = true; lock(true); audio.success();
      msg.textContent = 'Đã giải mã.';
      onSolve?.();
    } else {
      audio.fail(); msg.textContent = 'Chưa đọc được. Xoay tiếp.';
    }
  };

  render();
  return {
    el,
    destroy() { el.remove(); },
    reset() { solved = false; shift = 0; lock(false); msg.textContent = ''; render(); },
  };
}
