// Mọi đường dẫn ảnh viết thẳng trong mã, dữ liệu, CSS, HTML phải trỏ tới tệp có thật trong public/.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const files = [];
const walk = (d) => { for (const e of readdirSync(d)) { const p = join(d, e); if (statSync(p).isDirectory()) { if (!['node_modules', 'dist', '.git', 'assets-src', 'docs', 'lanes', 'public'].includes(e)) walk(p); } else if (/\.(js|mjs|json|html|css)$/.test(e)) files.push(p); } };
for (const d of ['src', 'data']) walk(join(root, d));
for (const f of readdirSync(root)) if (f.endsWith('.html')) files.push(join(root, f));

test('ảnh tham chiếu trực tiếp đều tồn tại', () => {
  const missing = [];
  for (const f of files) {
    const t = readFileSync(f, 'utf8');
    for (const m of t.matchAll(/(?:\.\/|\/)?img\/([A-Za-z0-9._-]+\.(?:webp|jpg|png))/g)) {
      if (!existsSync(join(root, 'public/img', m[1]))) missing.push(`${f.slice(root.length)} -> ${m[1]}`);
    }
  }
  assert.deepEqual(missing, []);
});
