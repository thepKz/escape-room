import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { copyFile, mkdir } from 'node:fs/promises';
import { preview } from 'vite';
import sharp from 'sharp';
import { guides, frameMs } from '../data/game2/guide.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const server = await preview({ preview:{ host:'127.0.0.1', port:4882 }, logLevel:'error' });
await mkdir('docs/evidence', { recursive:true });
const base = server.resolvedUrls.local[0];

async function review(game, width, height) {
  const touch = width === 390;
  const page = await browser.newPage({ viewport:{ width, height }, isMobile:touch, hasTouch:touch });
  page.setDefaultTimeout(6500);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const target = selector => page.locator(selector).first();
  const press = selector => target(selector)[touch ? 'tap' : 'click']();
  const prefix = `docs/evidence/r14-g${game}-${width}x${height}`;
  const metrics = [];
  async function shot(name) {
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].filter(image => image.offsetWidth).map(image => image.decode()));
      await new Promise(requestAnimationFrame);
    });
    const density = await page.evaluate(() => window.__density());
    metrics.push(`${name}=${density.chars}/${density.controls}`);
    assert.ok(density.chars <= 220 && density.controls <= 14, JSON.stringify(density));
    assert.equal(density.smallTargets, 0, name);
    await sharp(await page.screenshot()).png({ palette:true, colours:200, effort:3 }).toFile(`${prefix}-${name}.png`);
  }
  await page.clock.install();
  await page.goto(`${base}game${game}.html`);
  await press('.sf-notice [value=ok]');
  await target('.story14').waitFor();
  await shot('01-truyen');
  const frames = guides[game].frames;
  for (const [, text] of frames) {
    assert.equal(await target('.story14 p').textContent(), text);
    if (touch) await press('[data-forward]');
    else await page.clock.fastForward(frameMs);
  }
  const first = {2:'.g2-spot[data-id=H1]',3:'.scope',5:'#chart .aim14'}[game];
  await target(first).waitFor();
  if (game === 3) {
    const background = await page.evaluate(() => getComputedStyle(document.querySelector('#app'), '::before').backgroundImage);
    assert.ok(background.includes(`${base}img/`), background);
  }
  await page.clock.fastForward(100);
  await shot('02-viec');
  if (game === 2) {
    const marker = await target(`${first} i`).boundingBox();
    assert.ok(marker.x >= 0 && marker.x + marker.width <= width, JSON.stringify(marker));
    await press('.g2-tools [aria-label="Chỉ chỗ chạm"]');
    await shot('03-cham');
    await page.clock.fastForward(92000);
    assert.ok(await target(`${first}.teach`).isVisible());
  } else if (game === 3) {
    await press('[data-mode]');
    await shot('03-cham');
  } else {
    for (const id of ['S','T']) await press(`[data-mark=${id}] .beacon`);
    assert.equal(await target('.result14').textContent(), '52° / 114 m');
    await shot('03-cham');
  }
  await press('[data-next]');
  await target('dialog[open]').waitFor();
  assert.equal(await page.locator('dialog[open]').count(), 1);
  await shot('04-goi-y');
  await press(game === 3 ? '.sheet-head [data-action=close]' : '.task-hint .sf-primary');
  await press({ 2:'[aria-label="Xem dấu"]',3:'[data-tape]',5:'[data-trace]' }[game]);
  await target('.guide14 img[data-blood=true]').waitFor();
  const filter = () => target('.guide14 img').evaluate(image => getComputedStyle(image).filter);
  assert.equal(await filter(),'none');
  await shot('05-dau');
  await press('.guide14 .sf-btn');
  await press('#sf-blood');
  await press('#safety-root dialog[open] .sf-primary');
  assert.match(await filter(),/grayscale/);
  await shot('06-diu');
  const trace = Object.values(guides[game].traces)[0];
  await page.getByText(trace.options[trace.answer], { exact:true })[touch ? 'tap' : 'click']();
  assert.equal(await target('.guide14 [role=status]').textContent(), trace.inference);
  await press('.guide14 [data-close]');
  await page.reload();
  await target('.mission14').waitFor();
  assert.equal(await target('html').getAttribute('data-soften-blood'), '1');
  assert.equal(await page.locator('.story14').count(), 0);
  assert.deepEqual(errors, []);
  for (const [index, name] of [[7,'giua'],[8,'ket']]) {
    await copyFile(`docs/evidence/game${game}-${width}x${height}-${name}.png`, `${prefix}-0${index}-${name}.png`);
  }
  console.log(`G${game} ${width}x${height}: ${touch ? '5 lần bấm' : '44 giây'}, ${metrics.join(', ')}`);
  await page.close();
}

try {
  console.log('Chrome',browser.version());
  for (const game of [2,3,5]) {
    await review(game,1366,768);
    await review(game,390,844);
  }
} finally {
  await browser.close();
  await server.close();
}
