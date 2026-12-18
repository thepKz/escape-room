// Hiệu ứng chung cho khoảnh khắc rợn: tối ánh đèn, âm thấp. Game có thể ghi đè từng M bằng handler riêng.
import { audio } from './audio.js';
import { prefs, reducedMotion } from './prefs.js';

let veil;
function ensureVeil() {
  if (veil) return veil;
  veil = document.createElement('div');
  veil.setAttribute('aria-hidden', 'true');
  veil.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:40;background:radial-gradient(ellipse at center,transparent 35%,#000 100%);opacity:0;transition:opacity .6s ease';
  document.body.appendChild(veil);
  return veil;
}
export function clearScareFx() {
  if (veil) {
    veil.style.transitionDuration = '0s';
    veil.style.opacity = '0';
  }
}
prefs.onChange(clearScareFx);

export function playScareFx(moment, { quiet = false, handlers = {} } = {}) {
  if (quiet || prefs.get().quiet || reducedMotion()) return;
  if (handlers[moment.id]) return handlers[moment.id](moment, { quiet });
  const lv = Number(moment.level.slice(1));
  const v = ensureVeil();
  const tint = moment.blood && !prefs.get().softenBlood ? '#650e19' : '#000';
  v.style.background = `radial-gradient(ellipse at center,transparent 35%,${tint} 100%)`;
  v.style.transitionDuration = '.6s';
  const peak = [0.35, 0.6, 0.85][lv - 1];
  const hold = [1200, 1800, 2600][lv - 1];
  v.style.opacity = String(peak);
  setTimeout(() => { v.style.opacity = '0'; }, hold);
  if (!audio.on) return;
  if (lv === 1) audio.creak();
  else if (lv === 2) { audio.tone(58, 1.6, 'sine', 0.22); audio.creak(); }
  else { audio.heartbeat(5, 64); audio.tone(46, 2.4, 'sine', 0.3); }
}
