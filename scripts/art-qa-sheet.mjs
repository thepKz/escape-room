import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

const root = resolve(import.meta.dirname, '..');
const output = join(root, 'docs/astra2/art-qa');
const { images } = JSON.parse(await readFile(join(root, 'assets-src/manifest.d/lane2-extra.json'), 'utf8'));
const jobs = images.filter(image => image.force);
const groups = Map.groupBy(jobs, image => image.qaGroup);
const args = process.argv.slice(2);

async function emptyHook(photo) {
  const original = await readFile(photo);
  if (createHash('sha256').update(original).digest('hex') !== 'dec641d91b755a86426932282fef73b520738d3cf43809d4a1851e4827558ae9') {
    console.warn('Móc A đã đổi. Khoanh lại vùng áo trước khi dẫn xuất móc B.');
    return null;
  }
  const { data, info } = await sharp(original).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const pixel = (col, row) => (row * info.width + col) * 3;
  for (let row = 66; row < info.height; row++) {
    const left = Math.max(392, 540 - (row - 66) * .35);
    const right = Math.min(786, 603 + (row - 66) * .92);
    for (let col = Math.ceil(left); col < right; col++) {
      const weight = (col - left) / (right - left);
      const blend = Math.min(1, (col - left) / 16, (right - col) / 16);
      const start = pixel(Math.floor(left) - col % 13, row);
      const end = pixel(Math.ceil(right) + col % 13, row);
      const target = pixel(col, row);
      for (let channel = 0; channel < 3; channel++) {
        const wall = data[start + channel] * (1 - weight) + data[end + channel] * weight;
        data[target + channel] = Math.round(data[target + channel] * (1 - blend) + wall * blend);
      }
    }
  }
  return sharp(data, { raw: info }).png().toBuffer();
}

async function sheet(group, items) {
  const width = 480, height = 320, row = height + 36, columns = 3;
  const background = '#16191d';
  const layers = [];
  const tiles = [];
  for (const { id, out } of items) {
    const photo = join(root, 'public/img', out);
    tiles.push({ id, photo });
    if (id === 'g1-photo-hook-a') {
      const derived = await emptyHook(photo);
      if (derived) tiles.push({ id: 'g1-photo-hook-b', photo: derived });
    }
  }
  for (const [index, { id, photo }] of tiles.entries()) {
    const left = index % columns * width, top = Math.floor(index / columns) * row;
    const input = await sharp(photo)
      .resize(width, height, { fit: 'contain', background }).png().toBuffer();
    const label = `<svg width="${width}" height="36"><text x="12" y="25" font-family="sans-serif" font-size="21" fill="#f6e8cc">${id}</text></svg>`;
    layers.push({ input, left, top }, { input: Buffer.from(label), left, top: top + height });
  }
  await sharp({ create: { width: width * columns, height: row * Math.ceil(tiles.length / columns), channels: 3, background } })
    .composite(layers).jpeg({ quality: 94, chromaSubsampling: '4:4:4' }).toFile(join(output, `${group}.jpg`));
  console.log(`${group}.jpg: ${tiles.length} ảnh`);
}

async function stage(ids) {
  if (!ids.length) throw Error('Chỉ định ít nhất một ID ảnh cần làm lại.');
  const selected = [...new Set(ids)].map(id => {
    const job = jobs.find(image => image.id === id);
    if (!job) throw Error(`Không có prompt chốt cho ${id}.`);
    return job;
  });
  const dir = join(output, 'stage');
  await mkdir(join(dir, 'assets-src'), { recursive: true });
  await mkdir(join(dir, 'scripts'), { recursive: true });
  for (const file of ['gen-image.mjs', 'real-style.mjs']) {
    await copyFile(join(root, 'scripts', file), join(dir, 'scripts', file));
  }
  const { style, styleNeutral } = JSON.parse(await readFile(join(root, 'assets-src/manifest.json'), 'utf8'));
  await writeFile(join(dir, 'assets-src/manifest.json'), JSON.stringify({ style, styleNeutral, images: selected }, null, 2));
  console.log(`${selected.length} prompt tại ${dir}. Chưa gọi dịch vụ tạo ảnh.`);
}

if (args[0] === '--stage') {
  await stage(args.slice(1));
} else {
  await mkdir(output, { recursive: true });
  for (const group of args.length ? args : groups.keys()) {
    if (!groups.has(group)) throw Error(`Chọn nhóm: ${[...groups.keys()].join(', ')}.`);
    await sheet(group, groups.get(group));
  }
  console.log(output);
}
