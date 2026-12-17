import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { Game4Engine, derive } from '../src/game4/logic.js';
import frames from '../data/game4/frames.json' with { type:'json' };
import { Game5Engine } from '../src/game5/logic.js';
import charts from '../data/game5/charts.json' with { type:'json' };
import { PLAN } from './game5-route.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const storage = { load() {}, save() {} };
const film = new Game4Engine(frames, { storage });
const chart = new Game5Engine(charts, { storage });
for (const level of frames.levels) {
  film.dispatch({ type:'goto', level:level.id });
  if (level.id === 'M11') break;
  film.dispatch({ type:'answer', level:level.id, value:derive(level, frames) });
}
for (const [id, { plots, values }] of PLAN) {
  chart.dispatch({ type:'goto', id });
  if (id === 'G5-10') break;
  for (const plot of plots ?? []) chart.dispatch({ type:'plotLeg', ...plot });
  chart.dispatch({ type:'answer', values });
}
const states = { 4:film.state, 5:chart.state };
const server = await createServer({ server:{ host:'127.0.0.1', port:0 }, logLevel:'error' });
const browser = await chromium.launch({ executablePath:process.env.CHROME_PATH });
const errors = [];

async function check(game, effect, mode) {
  const page = await browser.newPage({ reducedMotion:mode === 'system' ? 'reduce' : 'no-preference' });
  page.setDefaultTimeout(4500);
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(({ game, state, mode }) => {
    const set = (key, value) => localStorage.setItem(`matthat-lam:${key}`, JSON.stringify(value));
    set('prefs', {seenNotice:true, quiet:mode === 'quiet', reduceMotion:mode === 'reduce'});
    set(`game${game}:onboarding`, 'completed');
    set(`game${game}:playSeconds`, mode === 'early' ? 400 : 600);
    if (mode === 'cooldown') set(`scare:game${game}`, {fired:[], lastL1:7, lastL2:-100, lastL3:-100});
    if (state) set(`game${game}:state`, state);
    window.cues = [];
    document.addEventListener('animationstart', event => {
      const id = event.target.dataset.haunt;
      if (id) window.cues.push(id);
    });
  }, { game, state:states[game], mode });
  try {
    await page.goto(`${server.resolvedUrls.local[0]}game${game}.html?debug=density`);
    if (game === 1) {
      await page.getByRole('button', { name:'Mở ảnh cửa kho' }).click();
      await page.locator('[data-paper="D08"] .print-frame img').evaluate(node => node.decode());
      await page.waitForTimeout(200);
      assert.deepEqual(await page.evaluate(() => window.cues), []);
      if (effect === 'drawer') {
        await page.locator('[data-page="list"]').click();
        await page.locator('.body > details > summary').first().click();
      } else {
        await page.getByRole('button', { name:'Đóng bảng' }).click();
        await page.locator('.doc[data-id="D08"]').press('Enter');
        await page.locator('[data-paper="D08"]').waitFor();
      }
    } else if (game === 4) {
      if (mode === 'normal') await page.evaluate(() => document.dispatchEvent(new PointerEvent('pointerdown', {pointerId:85})));
      await page.locator('[data-k="tool:redlight"]').click();
      await page.locator('.g4-pin').waitFor();
      assert.equal(await page.locator('.g4-view .g4-registered circle').count(), 2);
      assert.equal(await page.locator('.g4-reel img[src$="g4-I14.webp"]').count(), 0);
      if (mode === 'normal') {
        await page.waitForTimeout(240);
        assert.deepEqual(await page.evaluate(() => window.cues), [], 'Chưa thả thao tác kéo');
        await page.evaluate(() => document.dispatchEvent(new PointerEvent('pointerup', {pointerId:85})));
      }
    } else await page.locator('#brief .cove-print img').evaluate(node => node.decode());
    if (mode === 'normal') {
      await page.waitForFunction(() => window.cues.length > 0);
      const node = page.locator('[data-haunt]');
      assert.equal(await node.getAttribute('data-haunt'), effect);
      const pseudo = ['window','S3'].includes(effect) ? '::before' : '::after';
      assert.equal(await node.evaluate((element, part) => getComputedStyle(element, part).pointerEvents, pseudo), 'none');
      if (process.env.SHOTS) await page.screenshot({ path:`${process.env.SHOTS}/${effect}.png` });
      await page.emulateMedia({ reducedMotion:'reduce' });
      await page.locator('[data-haunt]').waitFor({ state:'detached' });
      await page.emulateMedia({ reducedMotion:'no-preference' });
      if (game === 4) {
        await page.locator('[data-k="tool:redlight"]').click();
        await page.locator('[data-k="tool:redlight"]').click();
        await page.waitForTimeout(240);
      }
    } else await page.waitForTimeout(400);
    const expected = mode === 'normal' ? [effect] : [];
    assert.deepEqual(await page.evaluate(() => window.cues), expected);
    assert.deepEqual(await page.evaluate(game => JSON.parse(localStorage.getItem(`matthat-lam:scare:game${game}`))?.fired ?? [], game), expected);
    const { chars, controls } = await page.evaluate(() => window.__density());
    assert.ok(chars <= 220 && controls <= 14, `${game} ${effect} ${chars}/${controls}`);
  } finally { await page.close(); }
}

try {
  await server.listen();
  for (const mode of ['normal','early','cooldown','quiet','reduce','system']) {
    for (const [game, effect] of [[1,'window'],[1,'drawer'],[4,'S3'],[5,'cove']]) await check(game, effect, mode);
    console.log(`${mode}: 4/4 · cửa sổ, ngăn kéo, phim, đèn xa`);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
