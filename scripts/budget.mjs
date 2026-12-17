import { readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';
import sharp from 'sharp';

const root = resolve(import.meta.dirname, '..');
const images = join(root, 'public', 'img');
const families = [
  /^(g1-|cover-game1\.|desk-board\.|paper-aged\.)/,
  /^(g2s?-|cover-game2\.|item-)/,
  /^(g3-|cover-game3\.|end-)/,
  /^g4-/,
  /^g5-/,
];
export const limit = 90_000;

function jsSize(chunks, name) {
  const visited = new Set();
  function visit(file) {
    if (visited.has(file)) return 0;
    visited.add(file);
    const chunk = chunks.get(file);
    if (!chunk) throw new Error(`Không tìm thấy ${file}`);
    const dependencies = [...chunk.imports, ...chunk.dynamicImports];
    return gzipSync(chunk.code).length + dependencies.reduce((sum, dependency) => sum + visit(dependency), 0);
  }
  const entry = [...chunks.values()].find(chunk => chunk.isEntry && chunk.name === name);
  if (!entry) throw new Error(`Không có trang ${name}`);
  return visit(entry.fileName);
}

export async function budget() {
  const bundle = await build({ root, logLevel: 'silent', build: { write: false, copyPublicDir: false } });
  const chunks = new Map(bundle.output.filter(file => file.type === 'chunk').map(chunk => [chunk.fileName,chunk]));
  const files = readdirSync(images).filter(file => /\.(png|jpe?g|webp|avif|svg)$/i.test(file));
  const rows = [];
  for (const [index, family] of families.entries()) {
    const name = `game${index+1}`;
    const assets = files.filter(file => family.test(file));
    const bytes = assets.reduce((sum, file) => sum + statSync(join(images,file)).size,0);
    const sizes = await Promise.all(assets.map(file => sharp(join(images,file)).metadata()));
    const edge = Math.max(...sizes.map(({width,height}) => Math.max(width,height)));
    const js = jsSize(chunks, name);
    rows.push({ name, js, bytes, edge });
    console.log(`${name}: JS gzip ${js} / ${limit} B · ${assets.length} ảnh, ${bytes} B · cạnh dài nhất ${edge} px`);
  }
  return rows;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const rows = await budget();
  if (rows.some(row => row.js > limit || !row.bytes)) process.exitCode = 1;
}
