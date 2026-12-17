import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { preview } from 'vite';
import { driver } from '../tests/e2e/driver.mjs';
import { offline } from '../tests/e2e/offline.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const executablePath = process.env.CHROME_PATH || (existsSync(chrome) ? chrome : chromium.executablePath());
const start = Date.now();
const names = ['game1','game2','game3','game4','game5','meta'];
const games = process.argv.length > 2 ? process.argv.slice(2) : names;
assert.ok(games.every(name => names.includes(name)));
assert.ok(existsSync('dist/index.html'), 'Chạy npx vite build trước.');
await mkdir('docs/evidence', { recursive:true });
const browser = await chromium.launch({ executablePath });
let server;
let bytes = 0, completed = 0, issues = 0;

async function tour(width, height, base) {
  const touch = width === 390;
  const context = await browser.newContext({ viewport:{ width,height }, isMobile:touch, hasTouch:touch, reducedMotion:'no-preference' });
  try {
    const hub = await context.newPage();
    hub.on('pageerror', error => { console.error(error); process.exitCode = 1; });
    hub.on('console', message => { if (message.type() === 'error') { console.error(message.text()); process.exitCode = 1; } });
    hub.on('response', response => { if (response.status() >= 400) { console.error(response.url()); process.exitCode = 1; } });
    await hub.goto(`${base}index.html`);
    await hub.locator('.sf-notice [value=quiet]')[touch ? 'tap' : 'click']();
    await hub.locator('html[data-quiet="1"]').waitFor();
    await hub.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout:10000 });
    for (const game of games) {
      const { default:play } = await import(`../tests/e2e/${game}.mjs`);
      const page = await context.newPage();
      const ui = await driver(page, game, touch, base);
      if (game === 'game1' && games.length === names.length) {
        ui.firstLoad = async () => {
          const errors = await offline(hub, base, width);
          issues += errors.length;
          for (const error of errors) console.log(`  ${error}`);
        };
      }
      const { result } = ui;
      try {
        await play(ui);
        assert.deepEqual(Object.keys(result.marks), ['mo-dau','giua','ket']);
        completed++;
      } catch (error) {
        console.error(result.id, error.stack, (await page.locator('body').innerText()).slice(-420));
        process.exitCode = 1;
      } finally {
        await page.close();
        bytes += result.bytes;
        issues += result.issues.length;
        const marks = Object.values(result.marks).map(([step, density]) => `${step}:${density}`).join(' ');
        console.log(`${result.id} · ${result.steps} bước · ${marks} · đỉnh ${result.max.join('/')} · ${result.issues.length} cảnh báo`);
        for (const issue of result.issues) console.log(`  ${issue}`);
      }
    }
  } finally { await context.close(); }
}

try {
  server = await preview({ preview:{ host:'127.0.0.1', port:4818, strictPort:false }, logLevel:'error' });
  const base = server.resolvedUrls.local[0];
  console.log(`Chrome ${browser.version()} · ${base}`);
  const runs = await Promise.allSettled([tour(390,844,base), tour(1366,768,base)]);
  for (const run of runs) if (run.status === 'rejected') throw run.reason;
  if (issues) process.exitCode = 1;
  assert.ok(bytes < 15000000, `${bytes} byte`);
} finally {
  await browser.close();
  await server?.close();
  console.log(`${completed}/${games.length * 2} lượt tới kết · ${issues} cảnh báo · ${bytes} byte · ${(Date.now()-start)/1000} s`);
}
