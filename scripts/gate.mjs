// Cổng kiểm cục bộ: chạy lần lượt các lệnh, ghi gate-report.json. Mã thoát khác 0 nếu có bước đỏ.
import { spawnSync } from 'node:child_process';
import { readdirSync, existsSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const sh = (cmd, args) => spawnSync(cmd, args, { cwd: root, encoding: 'utf8', shell: process.platform === 'win32' });
const walk = (d, pred, out = []) => { if (!existsSync(join(root, d))) return out; for (const e of readdirSync(join(root, d), { withFileTypes: true })) { const p = `${d}/${e.name}`; if (e.isDirectory()) { if (e.name !== 'node_modules') walk(p, pred, out); } else if (pred(p)) out.push(p); } return out; };

const tests = [...walk('tests', (p) => p.endsWith('.test.mjs')), ...walk('src', (p) => p.endsWith('.test.mjs'))];
const validators = walk('data', (p) => /\/scripts\/validate-.*\.mjs$/.test(p));
const steps = [
  { name: 'hygiene', cmd: 'node', args: ['scripts/hygiene.mjs'] },
  { name: 'chu-xam', cmd: 'node', args: ['scripts/check-gray.mjs'] },
  { name: 'unit tests', cmd: 'node', args: ['--test', ...tests] },
  ...validators.map((v) => ({ name: v, cmd: 'node', args: [v] })),
  { name: 'build', cmd: 'npx', args: ['vite', 'build'] },
  { name: 'naive-player-g235', cmd: 'node', args: ['scripts/naive-player-g235.mjs'] },
  { name: 'readability + onboarding', cmd: 'node', args: ['scripts/check-readability.mjs'] },
  { name: 'naive-player', cmd: 'node', args: ['scripts/naive-player.mjs'] },
];
const report = { at: new Date().toISOString(), steps: [] };
let red = 0;
for (const s of steps) {
  const t0 = Date.now(); const r = sh(s.cmd, s.args);
  const ok = r.status === 0; if (!ok) red++;
  const tail = (r.stdout + r.stderr).trim().split('\n').slice(-4).join('\n');
  report.steps.push({ name: s.name, ok, ms: Date.now() - t0, tail });
  console.log(ok ? 'DAT ' : 'HONG', s.name, `${Date.now() - t0}ms`);
  if (!ok) console.log(tail);
}
report.ok = red === 0;
writeFileSync(join(root, 'gate-report.json'), JSON.stringify(report, null, 1));
console.log(report.ok ? 'GATE XANH' : `GATE DO (${red} buoc)`);
process.exit(red ? 1 : 0);
