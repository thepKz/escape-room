// Đo ô trống (trong suốt) bên trong ảnh khung để căn ảnh vào khung. In JSON: tỉ lệ khung và hộp lỗ theo %.
import sharp from 'sharp';
const out = {};
for (const id of process.argv.slice(2)) {
  const { data, info } = await sharp(`public/img/ui/${id}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info, seen = new Uint8Array(w * h), q = [(h >> 1) * w + (w >> 1)];
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  while (q.length) {
    const i = q.pop(); if (seen[i]) continue; seen[i] = 1;
    if (data[i * 4 + 3] > 40) continue;
    const x = i % w, y = (i / w) | 0;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    if (x > 0) q.push(i - 1); if (x < w - 1) q.push(i + 1); if (y > 0) q.push(i - w); if (y < h - 1) q.push(i + w);
  }
  const p = (v, t) => +(v / t * 100).toFixed(1);
  out[id] = { w, h, ratio: +(w / h).toFixed(3), l: p(x0, w), t: p(y0, h), r: p(w - x1 - 1, w), b: p(h - y1 - 1, h) };
}
console.log(JSON.stringify(out));
