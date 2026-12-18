// Tuỳ chọn chung của người chơi, dùng cho mọi game: chế độ yên tĩnh, cỡ chữ, giảm chuyển động, đã đọc cảnh báo nội dung.
import { load, save } from './storage.js';

const KEY = 'prefs';
const DEFAULTS = { quiet: false, textScale: 1, reduceMotion: false, seenNotice: false };
const motion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const legacyQuiet = () => [1, 2, 4, 5].some(game => load(`game${game}:quiet`, false)) || load('game1:state', null)?.quiet === true;
const stored = load(KEY, null);
const SCALES = new Set([1, 1.25, 1.5]);
// Chuẩn hoá: mọi trường sai kiểu hoặc ngoài tập cho phép quay về mặc định (state hỏng không làm UI hỏng theo).
const normalize = (raw) => {
  const v = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return {
  quiet: v.quiet === true,
  softenBlood: v.softenBlood !== false,
  textScale: SCALES.has(v.textScale) ? v.textScale : DEFAULTS.textScale,
  reduceMotion: v.reduceMotion === true,
  seenNotice: v.seenNotice === true && typeof v.softenBlood === 'boolean',
  };
};
let cur = normalize(stored);
if (typeof stored?.quiet !== 'boolean') cur.quiet = legacyQuiet();
const subs = new Set();

export const reducedMotion = () => cur.reduceMotion || !!motion?.matches;

function notify() {
  apply();
  subs.forEach(subscriber => subscriber({ ...cur }));
}

export const prefs = {
  get: () => ({ ...cur }),
  set(patch) {
    cur = normalize({ ...cur, ...patch });
    save(KEY, cur);
    notify();
  },
  onChange(f) { subs.add(f); return () => subs.delete(f); },
};

function apply() {
  if (typeof document === 'undefined') return;
  const r = document.documentElement;
  r.style.setProperty('--text-scale', String(cur.textScale));
  r.dataset.softenBlood = cur.softenBlood ? '1' : '0';
  r.dataset.quiet = cur.quiet ? '1' : '0';
  r.dataset.reduceMotion = reducedMotion() ? '1' : '0';
  r.style.fontSize = `${Math.round(cur.textScale * 100)}%`;
}
motion?.addEventListener('change', notify);
globalThis.addEventListener?.('storage', event => {
  if (event.key !== 'matthat-lam:prefs') return;
  cur = normalize(load(KEY, {}));
  notify();
});
apply();
