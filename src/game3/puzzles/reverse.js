// Băng đảo chiều: phát/đảo chiều chuỗi bước, điền từ khuyết "___" trong bản chữ.
import { audio } from '../../shared/audio.js';

const fold = (s) => String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
const CSS = `
.g3r{max-width:390px;margin:auto;padding:16px;box-sizing:border-box;background:linear-gradient(#0b1d16,#07130f);color:#d8efe3;border:1px solid #1d3a2e;border-radius:16px;font:16px/1.4 system-ui,sans-serif}
.g3r .tape{display:flex;align-items:flex-end;gap:3px;height:70px;padding:6px;border-radius:10px;background:#0a1a14}
.g3r .bar{background:#2c5a47;border-radius:3px;min-width:4px}
.g3r .bar.nz{background:repeating-linear-gradient(45deg,#2c5a47 0 3px,#1d3a2e 3px 6px)}
.g3r .bar.on{background:#3ddc97}
.g3r .row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:12px 0}
.g3r button{min-width:44px;min-height:44px;padding:0 16px;border-radius:12px;border:1px solid #2c5a47;background:#0e2a20;color:#d8efe3;font:inherit;cursor:pointer}
.g3r button.ok{background:#3ddc97;color:#07130f;border:0;font-weight:700}
.g3r button:disabled{opacity:.5;cursor:default}
.g3r button:focus-visible,.g3r input:focus-visible{outline:2px solid #c9a45c;outline-offset:3px}
.g3r label{display:flex;align-items:center;gap:8px;flex:1;min-width:180px}
.g3r input[type=range]{flex:1;min-height:44px;accent-color:#3ddc97}
.g3r .tr{padding:10px;border-radius:10px;background:#0a1a14;line-height:2.4}
.g3r .tr span{opacity:.45}
.g3r .tr span.on{opacity:1;color:#c9a45c}
.g3r .tr input{min-height:44px;width:8em;box-sizing:border-box;padding:0 8px;border-radius:8px;border:1px solid #c9a45c;background:#07130f;color:#d8efe3;font:inherit}
@media (prefers-reduced-motion:reduce){.g3r *{transition:none!important;animation:none!important}}`;

export function createReverseTape({ script, transcript, answer, onSolve }) {
  const accepted = [].concat(answer).map(fold);
  let solved = false, run = 0, timer = 0, mode = null; // mode: null | 'fwd' | 'rev'

  const el = document.createElement('div');
  el.className = 'g3r';
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', 'Băng ghi âm đảo chiều');
  el.innerHTML = `<style>${CSS}</style>
<div class="tape" aria-hidden="true"></div>
<div class="row"><button type="button" class="pl">Phát</button><button type="button" class="rv">Đảo chiều</button>
<label>Tốc độ <input type="range" min="0.5" max="2" step="0.1" value="1" aria-label="Tốc độ phát"><output>1.0x</output></label></div>
<p class="tr" aria-label="Bản chữ"></p>
<div class="row"><button type="button" class="ok">Xác nhận</button><span class="msg" role="status" aria-live="polite"></span></div>`;
  const $ = (s) => el.querySelector(s);
  const tape = $('.tape'), pl = $('.pl'), rv = $('.rv'), speed = $('input[type=range]'), tr = $('.tr'), msg = $('.msg'), ok = $('.ok');
  const spd = speed.nextElementSibling;
  speed.oninput = () => { spd.textContent = (+speed.value).toFixed(1) + 'x'; };

  const tones = script.map((s) => s.tone), lo = Math.min(...tones), hi = Math.max(...tones);
  const bars = script.map((s) => {
    const b = document.createElement('div');
    b.className = 'bar' + (s.noise ? ' nz' : '');
    b.style.flex = String(s.dur);
    b.style.height = (25 + (hi === lo ? 0.5 : (s.tone - lo) / (hi - lo)) * 75) + '%';
    tape.append(b);
    return b;
  });

  const input = document.createElement('input');
  input.type = 'text'; input.autocomplete = 'off'; input.setAttribute('aria-label', 'Từ còn thiếu');
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') ok.click(); });
  const toks = transcript.trim().split(/\s+/).map((w) => {
    const sp = document.createElement('span'), m = /^___(.*)$/.exec(w);
    if (m) { sp.append(input, m[1]); } else sp.textContent = w;
    tr.append(sp, ' ');
    return sp;
  });

  const paint = (i, k = 0, n = 1) => {
    bars.forEach((b, j) => b.classList.toggle('on', j === i));
    const upto = i < 0 ? 0 : Math.ceil(((k + 1) / n) * toks.length);
    toks.forEach((t, j) => t.classList.toggle('on', mode === 'rev' ? j >= toks.length - upto : j < upto));
  };
  const labels = () => {
    pl.textContent = mode === 'fwd' ? 'Dừng' : 'Phát';
    rv.textContent = mode === 'rev' ? 'Dừng' : 'Đảo chiều';
  };
  const stop = () => { run++; clearTimeout(timer); mode = null; paint(-1); labels(); };

  async function play(m) {
    const was = mode;
    stop();
    if (was) return; // bấm lần nữa = dừng
    const id = run;
    if (!audio.on) await audio.setOn(true); // phát cần tiếng; chạm nút là cử chỉ người dùng
    if (id !== run) return;
    mode = m; labels();
    const order = script.map((_, i) => i);
    if (m === 'rev') order.reverse();
    let k = 0;
    const next = () => {
      if (id !== run) return;
      if (k >= order.length) { stop(); return; }
      const s = script[order[k]], sp = +speed.value, d = s.dur / sp;
      audio.tone(s.tone, d, 'sine', 0.14);
      if (s.noise) audio.tone(s.tone * 1.07, d, 'sawtooth', 0.04); // audio không có nhiễu riêng; giả lập bằng sóng răng cưa lệch tông
      paint(order[k], k, order.length);
      k++;
      timer = setTimeout(next, (d + 0.06 / sp) * 1000);
    };
    next();
  }
  pl.onclick = () => play('fwd');
  rv.onclick = () => play('rev');

  ok.onclick = () => {
    if (solved) return;
    if (accepted.includes(fold(input.value))) {
      solved = true; input.disabled = true; ok.disabled = true;
      audio.success(); msg.textContent = 'Chính xác.';
      onSolve?.();
    } else { audio.fail(); msg.textContent = 'Chưa đúng. Nghe lại.'; }
  };

  labels();
  return {
    el,
    destroy() { stop(); el.remove(); },
    reset() { stop(); solved = false; input.value = ''; input.disabled = false; ok.disabled = false; msg.textContent = ''; },
  };
}
