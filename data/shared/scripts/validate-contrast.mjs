import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'vite';
import { firstVisit } from '../../../tests/ux-onboarding.mjs';
import { measure } from './contrast.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const executablePath = process.env.CHROME_PATH || (existsSync(chrome) ? chrome : chromium.executablePath());
const failures = new Map();
const full = process.argv.includes('--full');
if (full) process.env.E2E_SHOTS ??= mkdtempSync(join(tmpdir(), 'contrast-'));

async function tour(browser, base, width, height) {
  const minimum = { text:Infinity, large:Infinity, icon:Infinity };
  let screens = 0, count = 0;
  async function audit(page, name) {
    const runs = await measure(page);
    assert.ok(runs.length, `${name}: không có chữ hoặc biểu tượng`);
    screens++;
    count += runs.length;
    for (const { kind, label, lowest, limit, location } of runs) {
      minimum[kind] = Math.min(minimum[kind], lowest);
      if (lowest >= limit) continue;
      const key = `${width} ${kind} ${label}`;
      if (!failures.has(key) || failures.get(key).lowest > lowest) {
        failures.set(key, { lowest, message:`${key}: ${lowest.toFixed(3)} < ${limit} (${name}, ${location})` });
      }
    }
  }
  async function sections(page, name) {
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let top = 0; top < total; top += height) {
      await page.evaluate(value => scrollTo(0, value), top);
      await audit(page, `${name} ${top}`);
    }
    await page.evaluate(() => scrollTo(0, 0));
  }
  await firstVisit(browser, base, width, height, (page, name) =>
    name === 'home' ? sections(page, name) : audit(page, name));

  const touch = width === 390;
  const context = await browser.newContext({ viewport:{ width, height }, isMobile:touch, hasTouch:touch, serviceWorkers:'block' });
  try {
    const home = await context.newPage();
    await home.goto(base);
    await home.locator('.sf-notice[open]').waitFor();
    await audit(home, 'notice');
    await home.locator('.sf-notice [value=quiet]').click();
    await home.locator('.mast .sf-btn').click();
    await audit(home, 'settings');
    await home.route('**/hub-check.html', route => route.fulfill({ contentType:'text/html', body:`
      <!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
      <link rel="stylesheet" href="/src/hub/hub.css"><main class="hub"><div id="games" class="games"></div>
      <button id="reset" class="linkbtn">Xoá tiến độ</button></main>
      <dialog id="guide"><button></button><h2></h2><p class="kind"></p><p class="description"></p><a class="btn primary">Chơi</a></dialog>
      <script type="module" src="/src/hub/hub.js"></script></html>` }));
    await home.goto(`${base}hub-check.html`);
    await home.locator('.info').first().waitFor();
    await sections(home, 'hub');
    await home.locator('.info').first().click();
    await audit(home, 'guide');
    if (!full) {
      await home.goto(`${base}game1.html`);
      await home.locator('[data-skip]').click();
      await home.locator('#tile-D06').click();
      await audit(home, 'reader');
      await home.locator('.reading-tools button:first-child').click();
      await audit(home, 'lens');
    }
    await home.close();
    if (full) {
      const { driver } = await import('../../../tests/e2e/driver.mjs');
      const { playExpanded } = await import('../../../tests/meta-fixtures.mjs');
      const fixtures = playExpanded();
      for (const game of ['game1', 'game4', 'meta']) {
        const page = await context.newPage();
        if (game === 'meta') await page.addInitScript(entries => {
          for (const [key, value] of entries) localStorage.setItem(key, JSON.stringify(value));
        }, [2, 3, 5].flatMap(number => Object.entries(fixtures[number - 1]).map(([key, value]) => [`matthat-lam:game${number}:${key}`, value])));
        const ui = await driver(page, game, touch, base);
        for (const name of ['open', 'reload', 'fill', 'choose', 'hit', 'key', 'step']) {
          const action = ui[name];
          ui[name] = async (...args) => {
            await action(...args);
            await audit(page, `${game} ${ui.result.steps}`);
          };
        }
        const { default:play } = await import(`../../../tests/e2e/${game}.mjs`);
        await play(ui);
        await page.close();
        console.log(width, game, ui.result.steps, 'bước');
      }
    }
  } finally { await context.close(); }
  const minima = Object.entries(minimum).map(([name, value]) => {
    assert.ok(Number.isFinite(value), name);
    return `${name} ${value.toFixed(3)}`;
  });
  console.log(`${width}x${height} · ${screens} màn · ${count} mẫu · ${minima.join(' / ')}`);
}

const server = await createServer({ server:{ host:'127.0.0.1', port:4898, hmr:false, watch:null }, logLevel:'error' });
const browser = await chromium.launch({ executablePath });
try {
  await server.listen();
  const base = server.resolvedUrls.local[0];
  console.log('AA · Chrome', browser.version());
  const results = await Promise.allSettled([tour(browser, base, 390, 844), tour(browser, base, 1366, 768)]);
  for (const issue of failures.values()) console.error(issue.message);
  for (const result of results) if (result.status === 'rejected') throw result.reason;
  assert.equal(failures.size, 0, 'Tương phản dưới ngưỡng AA');
} finally {
  await browser.close();
  await server.close();
}
