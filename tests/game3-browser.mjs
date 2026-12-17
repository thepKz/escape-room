import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import data from '../data/game3/puzzles.json' with { type: 'json' };

const { chromium } = createRequire(import.meta.url)('playwright');
const server = await createServer({ server: { host: '127.0.0.1' } });
const browser = await chromium.launch({ executablePath: process.env.CHROME });

async function tour(mobile, route, finish) {
  const width = mobile ? 390 : 1366;
  const viewport = { width, height: mobile ? 844 : 768 };
  const page = await browser.newPage({ viewport, hasTouch: mobile, isMobile: mobile, reducedMotion: mobile ? 'reduce' : 'no-preference' });
  const errors = [];
  page.on('pageerror', error => { errors.push(error); console.error(error.message); });
  page.on('response', response => { if (!response.ok() && response.status() !== 304) errors.push(response.url()); });
  page.setDefaultTimeout(20000);
  const hit = selector => mobile ? page.tap(selector) : page.click(selector);
  const key = command => hit(`[data-key="${command}"]`);
  const action = name => hit(`[data-action="${name}"]`);
  const choose = (name, value) => page.selectOption(`[data-field="${name}"]`, String(value));
  const setRange = (name, value) => page.locator(`[data-field="${name}"]`).fill(String(value));
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('matthat-lam:game3:state')));
  async function checkTargets(selector, count) {
    const sizes = await page.locator(selector).evaluateAll(nodes => nodes.map(node => {
      const { width, height } = node.getBoundingClientRect();
      return [width, height];
    }));
    assert.equal(sizes.length, count);
    assert.ok(sizes.flat().every(length => length >= 44), `${selector}: ${sizes}`);
    console.log(width, selector, sizes[0]);
  }
  const reload = async () => {
    const saved = await state();
    await page.reload();
    await page.waitForSelector('main h1');
    assert.deepEqual(await state(), saved);
  };
  async function inspect(name) {
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => window.scrollTo(0, 0));
    const size = await page.evaluate(() => {
      const issues = [];
      for (const button of document.querySelectorAll('main button, main input, main select, main [role="slider"]')) {
        const { width, height, left, right } = button.getBoundingClientRect();
        if (width && (left < 0 || right > innerWidth || width < 43.9 || height < 43.9)) issues.push(button.outerHTML.slice(0, 50));
      }
      return { issues, overflow: document.documentElement.scrollWidth - innerWidth, height: document.body.scrollHeight };
    });
    console.log(width, name, size);
    if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/${width}-${name}.png`, animations: 'disabled' });
    if (size.issues.length || size.overflow) errors.push(name);
  }
  async function steps(name, delta) {
    for (let index = 0; index < Math.abs(delta); index++) {
      if (mobile) await key(`${name}:${Math.sign(delta)}`);
      else await page.locator(`[data-step="${name}"]`).press(delta < 0 ? 'ArrowDown' : 'ArrowUp');
    }
  }
  try {
    await page.addInitScript(() => {
      window.audioStarts = 0;
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        window.audioStarts++;
        return start.apply(this, args);
      };
    });
    await page.goto(`${server.resolvedUrls.local[0]}game3.html?debug=density`);
    await page.click('.sf-notice .sf-primary');
    await page.click('[data-skip]');
    await page.waitForSelector('.scope');
    if (!mobile) await action('sound');
    await action('map');
    assert.ok(await page.isVisible('dialog .marked'));
    assert.ok(await page.locator('.map').innerText().then(text => text.includes('T8')));
    await page.keyboard.press('Escape');
    for (const number of route) {
      const id = `T${number}`;
      const puzzle = data.puzzles.find(item => item.id === id);
      const { answer } = puzzle;
      if (number !== '1') await hit(`main [data-id="${id}"]`);
      assert.equal((await state()).current, id);
      await inspect(id);
      await action('info');
      const details = await page.locator('#app dialog').innerText();
      assert.ok(details.includes(puzzle.prompt) && details.includes(puzzle.rules));
      await page.keyboard.press('Escape');
      assert.ok(!(await page.locator('body').textContent()).includes(puzzle.reveal));
      await action('submit');
      assert.ok(await page.isVisible('#feedback.error'));
      await action('hint');
      await action('more');
      await action('more');
      assert.deepEqual(await page.locator('dialog .hints li').allTextContents(), puzzle.hints);
      await page.keyboard.press('Escape');
      if (id === 'T1') {
        assert.equal(await page.locator('button[data-key^="peak:"]').count(), 0);
        await checkTargets('rect[data-key^="peak:"]', puzzle.input.peaks.length);
        const plot = page.locator('[data-plot]');
        await plot.press('ArrowRight');
        await plot.press('Enter');
        assert.equal((await state()).drafts.T1.edges[0], puzzle.input.peaks[1][0]);
        const first = await page.locator('[data-key="peak:610"]').boundingBox();
        const point = mobile ? page.touchscreen : page.mouse;
        await point[mobile ? 'tap' : 'click'](first.x + first.width * .68, first.y + first.height / 2);
        assert.equal((await state()).drafts.T1.edges[1], 610);
        await key('side:0');
        if (!mobile) {
          const knob = page.locator('[data-step="dial"]');
          assert.equal(await knob.evaluate(node => getComputedStyle(node).touchAction), 'none');
          await knob.evaluate(node => document.addEventListener('pointerdown', event => {
            window.captured = node.hasPointerCapture(event.pointerId);
          }, { once: true }));
          await knob.click();
          assert.equal(await page.evaluate(() => window.captured), true);
          await page.dragAndDrop('[data-key="side:0"]', '[data-key="peak:610"]');
          assert.equal((await state()).drafts.T1.edges[0], 610);
          await key('side:0');
        }
        for (const edge of answer.edges) await key(`peak:${edge}`);
        await steps('dial', answer.dial - puzzle.input.reference.dial);
        await choose('channel', answer.actual);
      }
      if (id === 'T2') {
        await checkTargets('.pulses[data-pick]', 1);
        assert.equal(await page.locator('.pulses [data-key], .pulses [data-drag]').count(), 0);
        const wave = page.locator('.pulses');
        const at = async index => {
          const bounds = await wave.boundingBox();
          const bar = await wave.locator(`[data-run="${index}"]`).boundingBox();
          return { x: bar.x - bounds.x + bar.width / 2, y: bounds.height / 2 };
        };
        for (const index of [1, 2, 3, 17, 18, 36]) {
          await wave[mobile ? 'tap' : 'click']({ position: await at(index) });
          assert.equal((await state()).drafts.T2.cursor, index);
        }
        await wave.dragTo(wave, { sourcePosition: await at(17), targetPosition: await at(2) });
        assert.deepEqual((await state()).drafts.T2.loop, [2, 17]);
        await key('play');
        await key('play');
        await page.evaluate(() => {
          Object.defineProperty(document, 'hidden', { configurable: true, value: true });
          document.dispatchEvent(new Event('visibilitychange'));
          delete document.hidden;
        });
        assert.equal(await page.locator('[data-key="play"]').textContent(), 'Phát');
        await key('side');
        for (const [index, length] of puzzle.input.runs.entries()) {
          const gap = puzzle.input.gaps[length / puzzle.input.unit];
          if (index % 2 && gap) {
            await setRange('cursor', index);
            await choose('cut', gap);
          }
        }
        for (const char of answer.groups.join('')) await choose('type', char);
        await key('play');
      }
      if (id === 'T3') {
        if (!mobile) {
          await page.dragAndDrop('[data-key="port:A"]', '[data-drop="2"]');
          await key('port:B');
          await key('port:2');
          assert.match(await page.locator('#feedback').textContent(), /A2/);
          await key('port:B');
          await key('remove:A');
        }
        for (const [source, target] of Object.entries(answer)) {
          await key(`port:${source}`);
          await key(`port:${target}`);
        }
      }
      if (id === 'T4') {
        await choose('slip', answer.slip);
        await steps('turn', answer.steps[0]);
        await key('side');
        await steps('turn', answer.steps[1]);
        for (const char of answer.plain.replace(/[^A-Z]/g, '')) await key('print');
      }
      if (id === 'T5') {
        await action('log');
        await hit('dialog [data-action="pin"][data-id="T3"]');
        assert.match(await page.locator('#pin').innerText(), /T3/);
        await action('log');
        await hit('dialog [data-action="pin"][data-id="T3"]');
        for (const index of [3, 0, 2, 3]) await key(`piece:${index}`);
        for (const [index, token] of answer.order.entries()) if (token.endsWith('-')) {
          await key(`piece:${index}`);
          await key('flip');
        }
        if (mobile) {
          await page.setViewportSize({ width: 844, height: 390 });
          await inspect('T5-landscape');
          await page.setViewportSize(viewport);
        }
        await reload();
        await choose('listen', 'slow');
        await choose('listen', 'all');
        if (!mobile) await page.waitForSelector('.piece.playing');
      }
      if (id === 'T6') {
        await steps('offset', answer.offset);
        await key('stamp');
        await page.selectOption('[data-field="gap"]', String(answer.gap));
      }
      if (id === 'T7') {
        await steps('turn', answer.brass);
        await key('layer:mica');
        await steps('turn', answer.mica);
        await key('split');
      }
      if (id === 'T8') {
        const times = [...new Set(puzzle.input.frames.map(frame => frame.red))].sort();
        for (const [index, frameId] of answer.frames.entries()) {
          const frame = puzzle.input.frames.find(item => item.id === frameId);
          await choose('time', frame.red);
          await key(`frame:${index === 0 ? 'L' : frameId}`);
          if (index === 1) await reload();
        }
        await action('submit');
        assert.match(await page.locator('#feedback').textContent(), /lỗ cuối/);
        await key('slot:0');
        await choose('time', times[1]);
        await key(`frame:${answer.frames[0]}`);
      }
      if (id === 'T9') {
        for (const [name, level] of Object.entries(answer)) {
          await setRange(`level:${name}`, level);
        }
      }
      const reading = await page.evaluate(() => window.__density());
      if (reading.chars > 220 || reading.controls > 14) errors.push([id, reading]);
      await action('submit');
      assert.ok((await state()).solved.includes(id), await page.locator('main').innerText());
      if (['T4', 'T8'].includes(id)) await reload();
    }
    assert.equal((await state()).current, 'decision');
    await reload();
    assert.equal(await page.evaluate(() => window.audioStarts), 0);
    await inspect('decision');
    await hit(`[data-choice="${finish}"]`);
    await page.keyboard.press('Escape');
    assert.ok(await page.locator(`[data-choice="${finish}"]`).evaluate(node => document.activeElement === node));
    assert.equal((await state()).ending, null);
    for (const chosen of [finish, finish === 'air' ? 'seal' : 'air']) {
      await hit(`[data-choice="${chosen}"]`);
      assert.equal(await page.isVisible('main'), false);
      const reading = await page.evaluate(() => window.__density());
      console.log(width, chosen, `${reading.chars}/${reading.controls}`);
      assert.ok(reading.chars <= 220 && reading.controls <= 14);
      await hit('#confirm');
      await reload();
      await inspect(chosen);
      assert.equal(await page.evaluate(() => window.audioStarts), 0);
      for (const summary of await page.locator('main summary').all()) await summary.click();
      const text = await page.locator('body').innerText();
      assert.ok(text.includes(data.decision.publicReport));
      assert.equal(text.includes('Ba nói dối con.'), chosen === 'air');
      assert.ok(text.includes(data.decision.endings.find(item => item.id === chosen).text));
      assert.equal((await state()).firstEnding, finish);
      if (chosen === finish) await hit('main [data-id="decision"]');
    }
    if (mobile) assert.equal(await page.evaluate(() => localStorage.getItem('matthat-lam:audio')), null);
    await action('log');
    assert.equal(await page.locator('.entry').count(), 9);
    await page.keyboard.press('Escape');
    await action('restart');
    await action('erase');
    assert.deepEqual((await state()).solved, []);
    assert.deepEqual(errors, []);
    console.log(`ĐẠT ${width} · ${route} · ${finish} và bản sao`);
  } finally {
    await page.close();
  }
}

try {
  await server.listen();
  const tours = await Promise.allSettled([tour(true, '124375689', 'seal'), tour(false, '135246789', 'air')]);
  for (const result of tours) if (result.status === 'rejected') {
    console.error(result.reason);
    process.exitCode = 1;
  }
} finally {
  await browser.close();
  await server.close();
}
