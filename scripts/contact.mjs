// Ghép nhiều ảnh thành một tấm xem nhanh: node scripts/contact.mjs out.jpg w a.webp b.webp ...
import sharp from 'sharp';
const [out, w, ...files] = process.argv.slice(2);
const W = Number(w), cols = 2;
const tiles = await Promise.all(files.map(async (f) => sharp(f).resize({ width: W }).jpeg({ quality: 80 }).toBuffer()));
const metas = await Promise.all(tiles.map((t) => sharp(t).metadata()));
const H = Math.max(...metas.map((m) => m.height));
const rows = Math.ceil(files.length / cols);
await sharp({ create: { width: W * cols, height: H * rows, channels: 3, background: '#000' } })
  .composite(tiles.map((t, i) => ({ input: t, left: (i % cols) * W, top: Math.floor(i / cols) * H }))).jpeg({ quality: 80 }).toFile(out);
console.log('ok', out);
