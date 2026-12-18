import { createRequire } from 'node:module';
import { preview } from 'vite';
import assert from 'node:assert/strict';

const phase = process.argv[2];
assert.ok(['before', 'after'].includes(phase));
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath:process.env.CHROME_PATH } : { channel:'chrome' });
const server = await preview({ preview:{ host:'127.0.0.1', port:4819 }, logLevel:'error' });
async function tour(width, height) {
  const touch = width === 390;
  const page = await browser.newPage({ viewport:{ width, height }, isMobile:touch, hasTouch:touch });
  page.setDefaultTimeout(4000);
  const click = selector => page.locator(selector).first().click();
  async function open(name) {
    await page.goto(server.resolvedUrls.local[0] + name + '.html');
    if (name.startsWith('game')) await click('[data-skip]');
  }
  async function shot(name) {
    await page.mouse.move(0,0);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.allSettled([...document.images].filter(image => image.loading !== 'lazy').map(image => image.decode()));
    });
    await page.screenshot({ animations:'disabled', path:`docs/evidence/r15-${phase}-${name}.png` });
    console.log(name, (await page.locator('body').innerText()).replace(/\s+/g,' ').slice(0,420));
  }
  await open('index');
  await click('.sf-notice [value=quiet]');
  await page.locator('html[data-quiet="1"]').waitFor();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  if (touch) await shot('01-home');
  await open('game1');
  await page.locator('.suggested').waitFor();
  if (touch) {
    await shot('02-desk');
    await click('.suggested');
    await shot('03-reader');
  } else {
    await click('#btnGoals');
    await shot('04-focus');
    await click('button[data-page=thread]');
    await shot('05-thread');
  }
  await open('game4');
  await page.locator('[data-reel]').first().waitFor();
  await shot(touch ? '06-film' : '07-film');
  if (touch) {
    await open('meta');
    await page.locator('#desk').waitFor();
    await shot('08-meta');
  }
}
try {
  await Promise.all([tour(390,844), tour(1366,768)]);
} finally {
  await browser.close();
  await server.close();
}
