// Gen ảnh qua 9router cục bộ. Khoá đọc từ biến môi trường IMG_KEY (không ghi vào repo).
// Dùng: IMG_KEY=... node scripts/gen-image.mjs [id ...]   (bỏ trống = sinh mọi ảnh chưa có)
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import sharp from 'sharp';
import { copyFileSync } from 'node:fs';
import { sanitize, realKind, styleFor } from './real-style.mjs';
const REAL = process.env.REAL === '1';

const root = resolve(import.meta.dirname, '..');
const manifest = JSON.parse(readFileSync(resolve(root, 'assets-src/manifest.json'), 'utf8'));
import { readdirSync } from 'node:fs';
const dir = resolve(root, 'assets-src/manifest.d');
if (existsSync(dir)) for (const f of readdirSync(dir).sort((a, b) => /lane\d-extra/.test(a) - /lane\d-extra/.test(b) || a.localeCompare(b))) if (f.endsWith('.json')) manifest.images.push(...JSON.parse(readFileSync(resolve(dir, f), 'utf8')).images);
// Trùng id: bản sau thắng (manifest của làn xếp cuối, nên prompt chốt chi tiết của làn thay prompt gốc).
manifest.images = [...new Map(manifest.images.map((i) => [i.id, i])).values()];
const key = process.env.IMG_KEY;
const base = process.env.IMG_BASE || 'http://localhost:20128/v1';
if (!key) { console.error('Thiếu IMG_KEY'); process.exit(1); }
const STYLE = manifest.style;
const want = process.argv.slice(2);
const jobs = REAL
  ? manifest.images.filter((i) => realKind(i) && (want.length ? want.some((w) => new RegExp(w).test(i.id)) : true))
  : manifest.images.filter((i) => (want.length ? want.includes(i.id) : !existsSync(resolve(root, 'public/img', i.out)) && !existsSync(resolve(root, 'assets-src/unused-img', i.out))));
const CONC = Number(process.env.IMG_CONC || 2);

async function one(job) {
  const body = { model: 'cx/gpt-6-sol-image', prompt: REAL ? `${sanitize(job.prompt)}. ${styleFor(realKind(job))}` : `${job.prompt}. ${job.neutral ? manifest.styleNeutral : STYLE}`, n: 1, size: job.size || 'auto', quality: 'auto', output_format: 'png' };
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`${base}/images/generations`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j = await res.json();
      const buf = Buffer.from(j.data[0].b64_json, 'base64');
      const out = resolve(root, 'public/img', job.out);
      if (REAL && existsSync(out)) { mkdirSync(resolve(root, 'assets-src/old-style'), { recursive: true }); const bak = resolve(root, 'assets-src/old-style', job.out); if (!existsSync(bak)) copyFileSync(out, bak); }
      mkdirSync(dirname(out), { recursive: true });
      let img = sharp(buf);
      if (job.chroma) {
        const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2], k = g - Math.max(r, b);
          if (k > 40) data[i + 3] = 0; else if (k > 12) { data[i + 3] = Math.round(255 * (1 - (k - 12) / 28)); data[i + 1] = Math.max(r, b); }
        }
        img = sharp(data, { raw: info });
      }
      if (job.width) img = img.resize({ width: job.width });
      await (job.out.endsWith('.webp') ? img.webp({ quality: 84, alphaQuality: 92 }) : img.jpeg({ quality: 84, mozjpeg: true })).toFile(out);
      console.log('xong', job.id, job.out);
      return;
    } catch (e) { console.error('lỗi', job.id, `lần ${attempt}`, e.message); }
  }
}

const queue = [...jobs];
await Promise.all(Array.from({ length: CONC }, async () => { while (queue.length) await one(queue.shift()); }));
