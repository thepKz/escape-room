import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { preview } from 'vite';
import { driver } from './e2e/driver.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const phase = process.argv[2];
assert.ok(['before', 'after'].includes(phase));
const server = await preview({ preview:{ host:'127.0.0.1', port:4819 }, logLevel:'error' });
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ channel:'chrome' });

async function capture(game, width, height) {
  const touch = width === 390;
  const page = await browser.newPage({ viewport:{ width,height }, isMobile:touch, hasTouch:touch });
  try {
    await page.goto(base);
    await page.locator('.sf-notice [value=quiet]').click();
    await page.locator('html[data-quiet="1"]').waitFor();
    const ui = await driver(page, `game${game}`, touch, base);
    const { default:play } = await import(`./e2e/game${game}.mjs`);
    const stop = new Error('Đã đủ ảnh');
    const taken = new Set();
    async function snap(label) {
      if (!label || taken.has(label)) return;
      taken.add(label);
      await page.evaluate(() => document.fonts.ready.then(() => new Promise(requestAnimationFrame)));
      const path = `docs/evidence/r15-g${game}-${width}-${label}-${phase}.png`;
      await sharp(await page.screenshot()).png({ palette:true, colours:224, effort:3 }).toFile(path);
      console.log(path);
      if (taken.size === (game === 5 ? 2 : 3)) throw stop;
    }
    await play({ ...ui, shot:async () => {},
      async open(selector) {
        await ui.open(selector);
        if (game === 3) await snap('T1');
        if (game === 5) await snap('M1');
      },
      async hit(target) {
        await ui.hit(target);
        if (game === 2) await snap(await page.locator('.g2-lockdlg[open]').evaluateAll(nodes => nodes[0]?.dataset.lock));
        if (game === 3) await snap(String(target).match(/^main .*?(T[23])/u)?.[1]);
        if (game === 5 && String(target).startsWith('#sheet [data-id')) await snap('M2');
      },
    }).catch(error => { if (error !== stop) throw error; });
    assert.equal(taken.size, game === 5 ? 2 : 3);
  } finally { await page.close(); }
}

try {
  for (const game of [2,3,5]) await Promise.all([capture(game,390,844), capture(game,1366,768)]);
} finally { await browser.close(); await server.close(); }
