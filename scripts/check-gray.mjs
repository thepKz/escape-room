// Cấm chữ màu xám: mọi khai báo `color:` bằng hex/rgb có độ bão hoà thấp (xám trung tính) đều bị bắt. Chữ phải ấm: giấy da, đồng thau, nâu mực.
// Dùng: node scripts/check-gray.mjs [--fix]   (--fix đổi xám thành hue 34, bão hoà 28%, giữ độ sáng)
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
const FIX = process.argv.includes('--fix'); let bad = 0;
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; return [0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
const rgb = (h, s, l) => { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2; const [r, g, b] = h < 60 ? [c, x, 0] : [x, c, 0]; return [r + m, g + m, b + m].map((v) => Math.round(v * 255)); };
const gray = (r, g, b) => { const [, s, l] = hsl(r, g, b); return s < 0.14 && l > 0.12 && l < 0.97; };
const hex = (a) => '#' + a.map((n) => n.toString(16).padStart(2, '0')).join('');
function walk(p, out) { const st = statSync(p); if (st.isDirectory()) for (const f of readdirSync(p)) walk(join(p, f), out); else if (extname(p) === '.css') out.push(p); }
const files = []; walk('src', files);
for (const f of files) {
  let src = readFileSync(f, 'utf8'), changed = false;
  src = src.replace(/(^|[;{\s])color:\s*(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})\b/g, (m, pre, h) => {
    const x = h.length === 4 ? h.slice(1).split('').map((c) => c + c).join('') : h.slice(1);
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16));
    if (!gray(r, g, b)) return m;
    bad++; console.log('XAM', f, h);
    if (!FIX) return m;
    changed = true; const l = hsl(r, g, b)[2];
    return `${pre}color: ${hex(rgb(34, 0.3, l))}`;
  });
  if (changed) writeFileSync(f, src);
}
console.log(bad ? `${bad} màu chữ xám${FIX ? ' (đã đổi)' : ''}` : 'không có chữ xám');
process.exit(bad && !FIX ? 1 : 0);
