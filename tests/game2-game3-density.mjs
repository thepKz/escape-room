import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { Game2Engine } from '../src/game2/engine.js';
import story from '../data/game2/game2.js';
import data from '../data/game3/puzzles.json' with { type: 'json' };
import { playFive } from './meta-fixtures.mjs';
import { stations } from '../src/game3/shell.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const server = await createServer({ server: { host: '127.0.0.1' } });
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const failures = [];

function* rooms() {
  const engine = new Game2Engine(story, { storage: { load() {}, save() {} } });
  for (const [id, lock] of Object.entries(story.locks)) {
    const { scene, tools, fit } = story.hotspots[id];
    if (engine.state.scene !== scene) yield [`len-${scene}`, engine.state];
    engine.dispatch({ type: 'goto', scene });
    const use = item => {
      const recipe = story.combine.find(entry => entry.result === item);
      if (recipe && !engine.state.inventory.includes(item)) engine.dispatch({ type: 'combine', ...recipe });
      assert(engine.canUse(item, id), `${id}: ${item}`);
      engine.dispatch({ type: 'use', hotspot: id, item });
    };
    tools.forEach(use);
    yield [id, engine.state];
    engine.dispatch({ type: 'tap', hotspot: id });
    engine.dispatch({ type: 'submitLock', lock: id, value: lock.answer });
    if (fit) use(fit);
  }
}

async function measure(viewport) {
  const mobile = viewport.width === 390;
  const page = await browser.newPage({ viewport, hasTouch: mobile, isMobile: mobile, serviceWorkers: 'block' });
  page.on('pageerror', error => failures.push(error.message));
  page.setDefaultTimeout(6000);
  page.setDefaultNavigationTimeout(30000);
  await page.addInitScript(() => {
    localStorage.setItem('matthat-lam:prefs', JSON.stringify({ seenNotice: true, sound: false, quiet: new URLSearchParams(location.search).has('quiet') }));
    for (const game of [2, 3]) localStorage.setItem(`matthat-lam:game${game}:onboarding`, '"completed"');
  });
  const url = game => `${server.resolvedUrls.local[0]}game${game}.html?debug=density`;
  await page.goto(url(2));
  async function load(game, state, quiet = false) {
    await page.evaluate(([key, value]) => localStorage.setItem(key, JSON.stringify(value)), [`matthat-lam:game${game}:state`, state]);
    await page.goto(url(game) + (quiet ? '&quiet' : ''));
    await page.waitForSelector(game === 2 ? '.g2-stage' : 'main h1');
  }
  async function check(name) {
    const result = await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return { ...window.__density(), overflow: document.documentElement.scrollWidth > innerWidth };
    });
    const { chars, controls, smallTargets, overflow } = result;
    console.log(result.viewport, name, `${chars}/${controls}`, smallTargets, overflow ? 'tràn' : '');
    if (chars > 220 || controls > 14 || overflow || smallTargets) failures.push(`${result.viewport} ${name}`);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${viewport.width}-${name}.png` });
  }
  try {
    const seen = new Set();
    for (const [id, state] of rooms()) {
      if (id === 'H3') await page.clock.install();
      await load(2, state, ['H3', 'N3'].includes(id));
      if (id.startsWith('len-')) {
        const door = page.locator(`.g2-spot[data-id="${id}"]`);
        if (mobile) await door.tap();
        else await door.press('Enter');
        assert.equal(await page.locator('.g2-stage').getAttribute('data-scene'), id.slice(4));
        assert.ok(await page.locator('.g2-journal h2').evaluate(node => node === document.activeElement), id);
        await check(id);
        continue;
      }
      if (!seen.has(state.scene)) await check(state.scene);
      seen.add(state.scene);
      await page.locator(`.g2-spot[data-id="${id}"]`).click();
      if (id === 'H3') await page.clock.fastForward(10 * 60000);
      await page.waitForSelector(`[data-lock="${id}"]`);
      await check(id);
      if (id === 'H3' || id === 'N3') {
        if (id === 'H3') await page.locator('input[type=range]').first().fill('2');
        else for (const symbol of story.locks.N3.answer) await page.click(`[data-act="${symbol}"]`);
        await page.click('[data-act=submit]');
        await page.waitForSelector('[data-lock]', { state: 'detached' });
        if (id === 'H3') await page.waitForSelector('.g2-stage.gentle[data-moment=M06]');
        await check(`${id}-đã-giải`);
        assert.ok(await page.evaluate(() => document.activeElement !== document.body), id);
      }
      if (id === 'S2') {
        await page.click('[data-act="mark"]');
        await check('S2-danh-dau');
      }
    }
    for (const full of [false, true]) {
      const id = full ? 'got-khuyet' : 'khan-xo';
      await load(2, playFive(full)[1].state);
      const photo = page.locator(`[data-ending="${id}"] .ending-photo`);
      await photo.evaluate(image => image.decode());
      assert.ok((await photo.getAttribute('src')).endsWith(story.endings[id].image));
      await check(id);
    }
    const solved = [];
    const scene = () => page.locator('#app').evaluate(node => getComputedStyle(node, '::before').backgroundImage);
    for (const { id, type } of data.puzzles) {
      await load(3, { version: `cat-lam:1:${data.version}`, current: id, solved, seenIntro: solved.length > 0 });
      await page.waitForSelector('main.station');
      assert.equal(await page.locator('main h1 small').textContent(), id);
      assert.ok((await scene()).includes(stations[type].scene));
      const icon = page.locator('.mission img');
      await icon.evaluate(image => image.decode());
      assert.ok((await icon.getAttribute('src')).endsWith(stations[type].icon));
      await check(id);
      if (id === 'T7') {
        await page.click('[data-key="split"]');
        await check('T7-tach');
      }
      solved.push(id);
    }
    for (const current of ['decision', 'ending']) {
      await load(3, { version: `cat-lam:1:${data.version}`, current, solved, seenEndings: ['air'], ending: 'air' });
      await check(current);
    }
    assert.ok((await scene()).includes('g3-end-a.webp'));
    assert.equal(await page.locator('#epilogue').count(), 0);
    await load(3, { version: `cat-lam:1:${data.version}`, current: 'ending', solved, seenEndings: ['seal'], ending: 'seal' });
    assert.ok((await scene()).includes('g3-end-b.webp'));
    await check('seal');
    await load(3, { version: `cat-lam:1:${data.version}`, current: 'ending', solved, seenEndings: ['air', 'seal'], ending: 'seal' });
    await check('both');
    await page.click('#epilogue');
    assert.ok((await scene()).includes('g3-end-epilogue.webp'));
    await check('epilogue');
    await page.click('[data-id="ending"]');
    assert.ok((await scene()).includes('g3-end-b.webp'));
  } finally {
    await page.close();
  }
}

try {
  await server.listen();
  await Promise.all([measure({ width: 390, height: 844 }), measure({ width: 1366, height: 768 })]);
  assert.deepEqual(failures, []);
} finally {
  await browser.close();
  await server.close();
}
