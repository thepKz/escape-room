// Đổi bảng màu xanh sang tông cổ điển (nâu óc chó, giấy da, đồng thau). Chạy lại được nhiều lần:
// màu đã ấm (hue ngoài 165..275) thì giữ nguyên. Dùng sau khi gộp nhánh làn nếu có màu xanh mới lọt vào.
// Dùng: node scripts/retone.mjs [--dry]
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
const DRY = process.argv.includes('--dry');
const EXT = new Set(['.css', '.js', '.mjs', '.html', '.svg', '.webmanifest']);
const SKIP = /(^|[\\/])(node_modules|dist|docs|assets-src|lanes|tests|\.git)([\\/]|$)/;
const roots = ['src', 'public', 'index.html', 'game1.html', 'game2.html', 'game3.html', 'game4.html', 'game5.html', 'meta.html'];

function toHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  return [h, s, l];
}
function toRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [r + m, g + m, b + m].map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255));
}
// Xanh/cyan trung sáng và đậm màu là "nhấn" -> đồng thau; còn lại (nền tối, chữ sáng) -> nâu/da.
export function warm(r, g, b) {
  const [h, s, l] = toHsl(r, g, b);
  if (h < 165 || h > 275 || s < 0.1) return [r, g, b];
  const accent = s > 0.45 && l > 0.3 && l < 0.82;
  if (accent) return toRgb(40, Math.min(0.58, s * 0.62), l * 0.98);
  if (l < 0.2) return toRgb(28, Math.min(0.42, s * 0.5), l);
  return toRgb(32, Math.min(0.5, s * 0.55), l);
}
const hex2 = (n) => n.toString(16).padStart(2, '0');
function fix(text) {
  let n = 0;
  text = text.replace(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g, (m, x) => {
    const f = x.length === 3 ? x.split('').map((c) => c + c).join('') : x;
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16));
    const o = warm(r, g, b);
    if (o[0] === r && o[1] === g && o[2] === b) return m;
    n++;
    return '#' + o.map(hex2).join('') + f.slice(6);
  });
  text = text.replace(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(,\s*[\d.]+\s*)?\)/g, (m, r, g, b, a) => {
    const o = warm(+r, +g, +b);
    if (o[0] === +r && o[1] === +g && o[2] === +b) return m;
    n++;
    return (a ? 'rgba(' : 'rgb(') + o.join(', ') + (a || '') + ')';
  });
  return [text, n];
}
function walk(p, out) {
  if (SKIP.test(p)) return;
  const st = statSync(p);
  if (st.isDirectory()) for (const f of readdirSync(p)) walk(join(p, f), out);
  else if (EXT.has(extname(p))) out.push(p);
}
const files = [];
for (const r of roots) try { walk(r, files); } catch {}
let total = 0, touched = 0;
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  const [out, n] = fix(src);
  if (n) { total += n; touched++; if (!DRY) writeFileSync(f, out); }
}
console.log(`${DRY ? '[dry] ' : ''}đổi ${total} màu trong ${touched}/${files.length} tệp`);
