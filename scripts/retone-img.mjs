// Nhuộm ảnh sang tông phim cũ ngả nâu (sepia pha, giữ một phần màu gốc để vết máu vẫn đỏ sẫm).
// Dùng: node scripts/retone-img.mjs <in> <out>   hoặc   node scripts/retone-img.mjs --all
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
sharp.cache(false);
import { readdirSync, renameSync, existsSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
const M = 0.66; // mức sepia
const S = [[.393,.769,.189],[.349,.686,.168],[.272,.534,.131]];
const I = [[1,0,0],[0,1,0],[0,0,1]];
const mat = S.map((row, i) => row.map((v, j) => v * M + I[i][j] * (1 - M)));
export async function retone(inp, out) {
  const img = sharp(readFileSync(inp), { animated: false }).modulate({ saturation: 1.0 }).recomb(mat).gamma(1.05);
  const ext = extname(out).toLowerCase();
  const buf = await (ext === '.webp' ? img.webp({ quality: 82 }) : img.jpeg({ quality: 86, mozjpeg: true })).toBuffer();
  writeFileSync(out, buf);
}
if (process.argv[2] === '--all') {
  const dir = 'public/img';
  const files = readdirSync(dir).filter((f) => /\.(webp|jpe?g)$/i.test(f));
  let n = 0;
  for (const f of files) { const p = join(dir, f); await retone(p, p); n++; }
  console.log('đã nhuộm', n, 'ảnh');
} else if (process.argv[2]) await retone(process.argv[2], process.argv[3]);
