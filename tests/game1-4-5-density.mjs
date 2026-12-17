import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { fresh, play, points, current } from '../src/game1/game.js';
import { route, settings } from './game1-route.mjs';
import { Game4Engine, derive } from '../src/game4/logic.js';
import frames from '../data/game4/frames.json' with { type:'json' };
import { Game5Engine } from '../src/game5/logic.js';
import charts from '../data/game5/charts.json' with { type:'json' };
import { PLAN } from './game5-route.mjs';

const storage = { load() {}, save() {} };
const film = new Game4Engine(frames, { storage });
const chart = new Game5Engine(charts, { storage });
const samples = [];
function record(game, name, state) {
  samples.push({ game, name, state: structuredClone(state) });
}
let desk = fresh();
record(1, 'intro', desk);
desk = play(desk, { type:'start' });
record(1, 'desk', desk);
for (const [id, { point }] of points) {
  for (const action of point.actions) desk = play(desk, { type:'act', id, action });
}
for (const [name, { shift, ...value }] of Object.entries(settings)) {
  if (shift != null) desk = play(desk, { type:'shift', value:shift });
  desk = play(play(desk, { type:'tune', name, value }), { type:'check', name });
}
for (const { threads, answer } of route) {
  record(1, current(desk).id, { ...desk, view:{ page:'focus' } });
  for (const value of threads) desk = play(desk, { type:'thread', value });
  for (const [name, value] of Object.entries(answer)) desk = play(desk, { type:'answer', name, value });
  desk = play(desk, { type:'submit' });
}
assert.equal(desk.done, route.length);
for (const level of frames.levels.filter(item => item.answer)) {
  film.dispatch({ type:'goto', level:level.id });
  assert.equal(film.state.current, level.id);
  record(4, level.id, film.state);
  film.dispatch({ type:'answer', level:level.id, value:derive(level, frames) });
}
for (const [id, { plots, values }] of PLAN) {
  chart.dispatch({ type:'goto', id });
  assert.equal(chart.state.current, id);
  record(5, id, chart.state);
  for (const plot of plots ?? []) chart.dispatch({ type:'plotLeg', ...plot });
  chart.dispatch({ type:'answer', values });
}
assert.equal(chart.state.won, true);

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ executablePath:process.env.CHROME_PATH });
const server = await createServer({ server:{ host:'127.0.0.1', port:0 }, logLevel:'error' });
const failures = [];
try {
  await server.listen();
  await Promise.all([[390, 844], [1366, 768]].map(async ([width, height]) => {
    const page = await browser.newPage({ viewport:{ width, height }, isMobile:width === 390, hasTouch:width === 390 });
    page.on('pageerror', error => failures.push(error.message));
    await page.addInitScript(() => {
      const { game, state } = JSON.parse(window.name);
      localStorage.clear();
      localStorage.setItem('matthat-lam:prefs', '{"seenNotice":true}');
      localStorage.setItem(`matthat-lam:game${game}:onboarding`, '"completed"');
      localStorage.setItem(`matthat-lam:game${game}:state`, JSON.stringify(state));
    });
    for (const sample of samples) {
      const { game, name } = sample;
      await page.evaluate(value => { window.name = JSON.stringify(value); }, sample);
      await page.goto(`${server.resolvedUrls.local[0]}game${game}.html?debug=density`);
      await page.waitForSelector({ 1:'#app[data-page]', 4:'.g4-app', 5:'#chart' }[game], { timeout:5000 });
      const results = await page.evaluate(async game => {
        await document.fonts.ready;
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const measure = () => ({ ...window.__density(), overflow:document.documentElement.scrollWidth > innerWidth });
        const readings = [measure()];
        if (game === 5) {
          const form = document.querySelector('#sheet');
          while (form.querySelector('[type=submit]')?.textContent === 'Tiếp') {
            const field = form.querySelector('[data-field]');
            if (field.tagName === 'SELECT') field.selectedIndex = 1;
            else field.value = '1';
            form.requestSubmit();
            if (form.querySelector('[data-field]') === field) throw Error('Không chuyển được ô');
            readings.push(measure());
          }
        }
        return readings;
      },game);
      const [result] = results;
      const row = `${game} ${name} ${width} ${result.chars}/${result.controls} small=${result.smallTargets}`;
      console.log(row, results.slice(1).map(item=>`${item.chars}/${item.controls}`).join(' '));
      for (const [index, item] of results.entries()) {
        if (item.chars > 220 || item.controls > 14 || item.overflow) failures.push(`${row} bước ${index+1}: ${JSON.stringify(item)}`);
      }
      if (process.env.SHOTS && ['intro', 'desk', 'M1', 'G5-01'].includes(name)) {
        await page.locator('img:visible').evaluateAll(images => Promise.all(images.map(img => img.decode())));
        await page.screenshot({ path:`${process.env.SHOTS}/${name}-${width}.jpg` });
      }
    }
  }));
  assert.deepEqual(failures, []);
} finally {
  await browser.close();
  await server.close();
}
