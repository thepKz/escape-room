// Tuỳ chọn chung của người chơi, dùng cho mọi game: chế độ yên tĩnh, cỡ chữ, giảm chuyển động, đã đọc cảnh báo nội dung.
import { load, save } from './storage.js';

const KEY = 'prefs';
const DEFAULTS = { quiet: false, textScale: 1, reduceMotion: false, seenNotice: false };
let cur = { ...DEFAULTS, ...load(KEY, {}) };
const subs = new Set();

export const prefs = {
  get: () => ({ ...cur }),
  set(patch) {
    cur = { ...cur, ...patch };
    save(KEY, cur);
    apply();
    subs.forEach((f) => f(cur));
  },
  onChange(f) { subs.add(f); return () => subs.delete(f); },
};

function apply() {
  if (typeof document === 'undefined') return;
  const r = document.documentElement;
  r.style.setProperty('--text-scale', String(cur.textScale));
  r.dataset.quiet = cur.quiet ? '1' : '0';
  r.dataset.reduceMotion = cur.reduceMotion ? '1' : '0';
  r.style.fontSize = `${Math.round(cur.textScale * 100)}%`;
}
apply();
