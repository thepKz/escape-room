// Kiểm vệ sinh mã: cú pháp mọi tệp JS, không emoji trong mã/dữ liệu/HTML, không lộ khoá API.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const skip = new Set(['node_modules', 'dist', '.git', 'assets-src', 'public']);
const files = [];
(function walk(d) { for (const e of readdirSync(d)) { if (skip.has(e)) continue; const p = join(d, e); const s = statSync(p); if (s.isDirectory()) walk(p); else files.push(p); } })(root);

let bad = 0;
const fail = (m) => { bad++; console.log('HONG', m); };
const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F000}-\u{1F2FF}]/u;
for (const f of files) {
  const ext = extname(f);
  const rel = f.slice(root.length).replace(/\\/g, '/').replace(/^\//, '');
  if (['.js', '.mjs'].includes(ext)) { const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' }); if (r.status !== 0) fail(`cú pháp ${rel}: ${r.stderr.split('\n')[0]}`); }
  if (['.js', '.mjs', '.json', '.html', '.css', '.md'].includes(ext) && !rel.startsWith('lanes/') && !rel.startsWith('docs/')) {
    const t = readFileSync(f, 'utf8');
    if (['.js', '.mjs', '.html', '.css'].includes(ext) && emoji.test(t)) fail(`emoji trong ${rel}`);
    if (/sk-[0-9a-f]{8,}-[0-9a-z]{4,}/.test(t) || /Bearer\s+sk-/.test(t)) fail(`nghi lộ khoá API trong ${rel}`);
  }
}
console.log(bad ? `VE SINH DO (${bad})` : `ve sinh sach (${files.length} tep)`);
process.exit(bad ? 1 : 0);
