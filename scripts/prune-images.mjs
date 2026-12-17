// Báo cáo (hoặc chuyển đi) ảnh trong public/img không được tham chiếu. Dùng: node scripts/prune-images.mjs [--move]
// Tham chiếu = tên tệp bỏ đuôi, hoặc phần sau tiền tố game (g4-, item-, g1-photo-...), xuất hiện trong src, data, html, css, public/data.
import { readFileSync, readdirSync, statSync, mkdirSync, renameSync, existsSync } from 'node:fs';
import { join, extname, basename } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const text = [];
const walk = (d) => { for (const e of readdirSync(d)) { const p = join(d, e); const s = statSync(p); if (s.isDirectory()) { if (!['node_modules', 'dist', '.git', 'img', 'assets-src', 'docs', 'lanes'].includes(e)) walk(p); } else if (/\.(js|mjs|json|html|css|webmanifest)$/.test(e)) text.push(readFileSync(p, 'utf8')); } };
for (const d of ['src', 'data', 'public/data']) if (existsSync(join(root, d))) walk(join(root, d));
for (const f of readdirSync(root)) if (f.endsWith('.html')) text.push(readFileSync(join(root, f), 'utf8'));
const blob = text.join('\n');

const dir = join(root, 'public/img');
const unused = []; let bytes = 0;
for (const f of readdirSync(dir)) {
  const stem = basename(f, extname(f));
  const short = stem.replace(/^(g[1-5]|g[1-5]-[a-z]+|item|shared|meta|ui|cover|end)-/, '');
  const used = blob.includes(stem) || blob.includes(`'${short}'`) || blob.includes(`"${short}"`) || blob.includes(`"${stem}"`) || (stem.startsWith('g4-') && blob.includes(`"${stem.slice(3)}"`));
  if (!used) { unused.push(f); bytes += statSync(join(dir, f)).size; }
}
console.log(`${unused.length} ảnh không tham chiếu, ${(bytes / 1048576).toFixed(1)} MB`);
console.log(unused.join(' '));
if (process.argv.includes('--move')) {
  const out = join(root, 'assets-src/unused-img'); mkdirSync(out, { recursive: true });
  for (const f of unused) renameSync(join(dir, f), join(out, f));
  console.log('đã chuyển sang assets-src/unused-img');
}
