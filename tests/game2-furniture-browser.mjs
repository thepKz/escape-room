import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { remarks } from '../src/game2/furniture-fx.js';
import { Game2Engine } from '../src/game2/engine.js';
import { withWater } from '../data/game2/game2.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const server = await createServer({ server: { host: '127.0.0.1' } });
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || (existsSync(chrome) ? chrome : undefined) });
const diary = new Game2Engine(withWater).state;
diary.scene = 'phong-nhat-ky';
diary.inventory = ['guong'];
for (const id of ['H1', 'H2', 'H3', 'H4', 'S1', 'S2', 'S3', 'N1']) diary.flags[`done:${id}`] = true;

async function check(viewport) {
  const touch = viewport.width === 390;
  const page = await browser.newPage({ viewport, hasTouch: touch, isMobile: touch, serviceWorkers: 'block' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(6000);
  await page.clock.install();
  await page.addInitScript(state => {
    window.nativeRandom = Math.random;
    Math.random = () => .97;
    const put = (key, value) => localStorage.setItem(`matthat-lam:${key}`, JSON.stringify(value));
    put('prefs', { seenNotice: true });
    put('game2:state', state);
    put('game2:onboarding', 'completed');
    put('game3:onboarding', 'completed');
  }, diary);
  const fx = page.locator('.room-fx');
  const shot = async name => {
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/astra13-${name}-${viewport.width}.png` });
  };
  const start = async game => {
    await page.goto(`${server.resolvedUrls.local[0]}game${game}.html`);
    await page.waitForSelector(game === 2 ? '.g2-stage[data-scene="phong-nhat-ky"]' : '.station.tune');
    await page.evaluate(() => { Math.random = window.nativeRandom; });
    await page.keyboard.press('Shift');
    await page.clock.fastForward(477000);
    assert.equal(await fx.count(), 0);
    await page.clock.fastForward(5000);
    await fx.waitFor();
    assert.equal(await fx.count(), 1);
    assert.equal(await fx.evaluate(node => getComputedStyle(node).pointerEvents), 'none');
    await fx.evaluate(node => node.getAnimations({ subtree: true }).forEach(animation => {
      animation.pause();
      animation.currentTime = 1220;
    }));
  };
  await start(2);
  assert.equal(await fx.getAttribute('data-fx'), 'crt');
  assert.equal(await fx.locator('canvas').count(), 1);
  await shot('crt');
  const covered = await page.locator('.g2-spot').evaluateAll(buttons => buttons.filter(button => {
    const box = button.getBoundingClientRect();
    return document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)?.closest('button') !== button;
  }).map(button => button.dataset.id));
  assert.deepEqual(covered, []);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await fx.waitFor({ state: 'detached' });
  await page.clock.fastForward(150000);
  assert.equal(await fx.count(), 0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const spots = page.locator('.g2-spots');
  let peakChars = 0, peakControls = 0;
  async function ask(name, left, top) {
    const box = await spots.boundingBox();
    const point = [box.x + left * box.width, box.y + top * box.height];
    const tap = () => touch ? page.touchscreen.tap(...point) : page.mouse.click(...point);
    const text = () => page.locator('.g2-journal p').innerText();
    await tap();
    const line = await text();
    assert.ok(remarks[name].includes(line), `${name}: ${line}`);
    await tap();
    assert.notEqual(await text(), line);
    const { chars, controls } = await page.evaluate(() => window.__density());
    peakChars = Math.max(peakChars, chars);
    peakControls = Math.max(peakControls, controls);
  }
  await ask('tivi', .60, .40);
  await ask('tuQuanAo', .73, .36);
  await ask('cuaSo', .42, .27);
  if (touch) {
    await page.locator('.zoom-scene').tap();
    await ask('cuaSo', .42, .27);
    await page.locator('.zoom-scene').tap();
  }
  console.log(`${viewport.width} · Game 2 · CRT, 7 chốt và nhận xét · đỉnh ${peakChars}/${peakControls}`);
  assert.ok(peakChars <= 220 && peakControls <= 14);
  await page.locator('[data-id="N1"]').click();
  await page.waitForSelector('dialog[open]');
  await page.clock.fastForward(150000);
  assert.equal(await fx.count(), 0);
  await start(3);
  assert.equal(await fx.getAttribute('data-fx'), 'glint');
  await shot('radio');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await fx.waitFor({ state: 'detached' });
  await page.clock.fastForward(150000);
  assert.equal(await fx.count(), 0);
  await page.evaluate(async () => (await import('/src/shared/prefs.js')).prefs.set({ quiet: true }));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.fastForward(150000);
  assert.equal(await fx.count(), 0);
  assert.deepEqual(errors, []);
  console.log(`${viewport.width} · Game 3 · vệt sáng, giảm chuyển động và yên tĩnh đạt`);
  await page.close();
}

try {
  await server.listen();
  for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) await check(viewport);
} finally {
  await browser.close();
  await server.close();
}
