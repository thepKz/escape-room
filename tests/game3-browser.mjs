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
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('matthat-lam:game3:state')));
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
    await page.goto(`${server.resolvedUrls.local[0]}game3.html`);
    await page.click('.sf-notice .sf-primary');
    await page.click('[data-skip]');
    await page.waitForSelector('.scope');
    if (!mobile) await action('sound');
    await hit('nav [data-id="T8"]');
    assert.ok(await page.isVisible('dialog .marked'));
    await page.keyboard.press('Escape');
    for (const number of route) {
      const id = `T${number}`;
      const puzzle = data.puzzles.find(item => item.id === id);
      const { answer } = puzzle;
      if (number !== '1') await hit(`main [data-id="${id}"]`);
      assert.equal((await state()).current, id);
      await inspect(id);
      assert.ok(!(await page.locator('body').textContent()).includes(puzzle.reveal));
      await action('submit');
      assert.ok(await page.isVisible('#feedback.error'));
      await action('hint');
      await action('more');
      await action('more');
      assert.deepEqual(await page.locator('dialog .hints li').allTextContents(), puzzle.hints);
      await page.keyboard.press('Escape');
      if (id === 'T1') {
        if (!mobile) {
          await page.dragAndDrop('[data-key="side:0"]', '[data-key="peak:610"]');
          assert.equal((await state()).drafts.T1.edges[0], 610);
          await key('side:0');
        }
        for (const edge of answer.edges) await key(`peak:${edge}`);
        await steps('dial', answer.dial - puzzle.input.reference.dial);
        await key(`channel:${answer.actual}`);
      }
      if (id === 'T2') {
        await key('play');
        await key(`side:${answer.polarity}`);
        let cursor = 0;
        for (const [index, length] of puzzle.input.runs.entries()) {
          const gap = puzzle.input.gaps[length / puzzle.input.unit];
          if (index % 2 && gap) {
            while (cursor < index) { await key('next:1'); cursor++; }
            await key(`cut:${gap}`);
          }
        }
        for (const char of answer.groups.join('')) await key(`type:${char}`);
        await key('play');
      }
      if (id === 'T3') {
        if (!mobile) {
          await page.dragAndDrop('[data-key="port:A"]', '[data-key="port:2"]');
          await key('port:B');
          await key('port:2');
          assert.match(await page.locator('#feedback').textContent(), /A2/);
          await key('remove:A');
        }
        for (const [source, target] of Object.entries(answer)) {
          await key(`port:${target}`);
          await key(`port:${source}`);
        }
      }
      if (id === 'T4') {
        await key(`slip:${answer.slip}`);
        await steps('turn', answer.steps[0]);
        await key('side:1');
        await steps('turn', answer.steps[1]);
        for (const char of answer.plain.replace(/[^A-Z]/g, '')) await key('print');
      }
      if (id === 'T5') {
        await action('log');
        await hit('dialog [data-action="pin"][data-id="T3"]');
        assert.ok(await page.isVisible('#pin button'));
        await hit('#pin button');
        for (const index of [3, 0, 2, 3]) await key(`piece:${index}`);
        for (const [index, token] of answer.order.entries()) if (token.endsWith('-')) await key(`flip:${index}`);
        if (mobile) {
          await page.setViewportSize({ width: 844, height: 390 });
          await inspect('T5-landscape');
          await page.setViewportSize(viewport);
        }
        await reload();
        await key('slow');
        await key('all');
        if (!mobile) await page.waitForSelector('.piece.playing');
      }
      if (id === 'T6') {
        await steps('offset', answer.offset);
        for (const event of ['silence', 'call', 'curtain']) await key(`stamp:${event}`);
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
          await key(`time:${times.indexOf(frame.red)}`);
          await key(`frame:${index === 0 ? 'L' : frameId}`);
          if (index === 1) await reload();
        }
        await action('submit');
        assert.match(await page.locator('#feedback').textContent(), /lỗ cuối/);
        await key('slot:0');
        await key('time:1');
        await key(`frame:${answer.frames[0]}`);
      }
      if (id === 'T9') {
        for (const [name, level] of Object.entries(answer)) {
          if (mobile) await key(`set:${name}${level - puzzle.input.range[0]}`);
          else await steps(name, level);
        }
      }
      await action('submit');
      assert.ok((await state()).solved.includes(id), await page.locator('main').innerText());
      if (['T4', 'T8'].includes(id)) await reload();
    }
    assert.equal((await state()).current, 'decision');
    await inspect('decision');
    await hit(`[data-choice="${finish}"]`);
    await page.keyboard.press('Escape');
    assert.equal((await state()).ending, null);
    for (const chosen of [finish, finish === 'air' ? 'seal' : 'air']) {
      await hit(`[data-choice="${chosen}"]`);
      await hit('#confirm');
      await reload();
      await inspect(chosen);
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
