import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createServer } from 'vite';
import { playFive } from './meta-fixtures.mjs';
import { journalJSON } from '../src/meta/archive.js';
import { people } from '../src/meta/puzzles.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
const errors = [];

async function play(width, height) {
  const touch = width === 390;
  const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch, reducedMotion: touch ? 'reduce' : 'no-preference' });
  page.setDefaultTimeout(15000);
  page.setDefaultNavigationTimeout(35000);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { async writeText(text) { window.copied = text; } } });
    Object.defineProperty(navigator, 'share', { value: async data => { window.shared = data; } });
  });
  page.on('pageerror', error => { errors.push(error.message); console.error(error); });
  page.on('response', response => { if (response.status() >= 400) errors.push(response.url()); });
  const select = selector => page.locator(selector);
  const click = selector => select(selector)[touch ? 'tap' : 'click']();
  const shot = async name => {
    await page.evaluate(() => document.fonts.ready);
    const max = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth, ...Array.from(document.querySelectorAll('#desk *'), element => element.getBoundingClientRect().right)));
    assert(max <= width + 1, `${name}: ${max} > ${width}`);
    if (process.env.META_SHOTS) await page.screenshot({ path: join(process.env.META_SHOTS, `lam-${width}-${name}.jpg`), fullPage: true });
  };
  const url = server.resolvedUrls.local[0] + 'meta.html';
  await page.goto(url);
  await click('dialog[open] button[value=ok]');
  await select('dialog[open]').waitFor({ state: 'hidden' });
  assert.equal(await select('.game').count(), 5);
  assert.equal(await select('.thread').count(), 0);
  await shot('start');
  await click('.sf-btn');
  await click('dialog[open] button[value=quiet]');
  await select('#quiet[aria-pressed=true]').waitFor();
  await click('#quiet');
  await page.goto(url + '#ket');
  await select('.games').waitFor();
  assert.equal(await select('.letterpress').count(), 0);
  await click('.journal');
  const privateText = '<b>Riêng tư</b> · 23:58';
  await select('textarea').fill(privateText);
  await click('#entry button');
  assert.equal(await select('#notes p').textContent(), privateText);
  await select('#file').setInputFiles({ name: 'nhap.json', mimeType: 'application/json', buffer: Buffer.from(journalJSON([{ game: 4, text: 'Một ghi chú' }])) });
  await select('#notes article:nth-child(2)').waitFor();
  await shot('journal');
  const [download] = await Promise.all([page.waitForEvent('download'), click('#export')]);
  assert.equal(JSON.parse(await readFile(await download.path(), 'utf8')).notes.length, 2);
  const original = await page.evaluate(saves => {
    const pairs = saves.flatMap((row, index) => Object.entries(row).map(([field, value]) => [`matthat-lam:game${index + 1}:${field}`, JSON.stringify(value)]));
    for (const [key, text] of pairs) localStorage.setItem(key, text);
    return pairs;
  }, playFive(!touch));
  await click('.back');
  await select('.thread').first().waitFor();
  await click('.thread:first-of-type summary');
  await shot('board');
  await click('[href="#A"]');
  await select('#puzzle').waitFor();
  await select('[name=fast]').fill('4');
  await select('[name=minute]').fill('58');
  await click('#puzzle button[type=submit]');
  await select('#error:not(:empty)').waitFor();
  await select('#shift').fill('11');
  assert.equal(await select('#plain').textContent(), 'MO NGAN BANG');
  await shot('A');
  await click('#puzzle button[type=submit]');
  await click('#desk .action[href="#bang"]');
  await click('[href="#B"]');
  await click('[value=E6]');
  await shot('B');
  await click('#puzzle button[type=submit]');
  await click('#desk .action[href="#bang"]');
  await click('[href="#C"]');
  await click('#hint');
  const rows = [['Ổ khoá hầm', 5], ['Chìa tháp', 4], ['Máy ảnh', 2], ['Thước triều', 3], ['Ống thiếc', 6], ['Bát', 1]];
  for (const [index, [object, stamp]] of rows.entries()) {
    await select(`select[aria-label="Vật của ${people[index]}"]`).selectOption(object);
    await select(`select[aria-label="Giờ của ${people[index]}"]`).selectOption(String(stamp));
  }
  await select('[name=duplicate]').selectOption('Minh');
  await shot('C');
  await click('#puzzle button[type=submit]');
  await click('[href="#ket"]');
  await select('.letterpress').waitFor();
  await shot('ending');
  await click(`[data-choice=${touch ? 'send' : 'keep'}]`);
  await select('#share-text').waitFor();
  await page.reload();
  const shared = await select('#share-text').textContent();
  assert.doesNotMatch(shared, /Riêng tư|23:58|Minh|E6|bến|sổ trực/);
  await shot('report');
  await click('#copy');
  await select('[role=status]:not(:empty)').waitFor();
  assert.equal(await page.evaluate(() => window.copied), shared);
  await click('#share');
  assert.deepEqual(await page.evaluate(() => window.shared), { text: shared });
  const [card] = await Promise.all([page.waitForEvent('download'), click('#png')]);
  const image = await readFile(await card.path());
  assert.equal(image.readUInt32BE(16), 1200);
  assert.equal(image.readUInt32BE(20), 720);
  assert(await page.evaluate(pairs => pairs.every(([key, text]) => localStorage.getItem(key) === text), original));
  await page.evaluate(() => localStorage.removeItem('matthat-lam:game4:state'));
  await page.reload();
  await select('.games').waitFor();
  assert.equal(await select('#share-text').count(), 0);
  await page.close();
  console.log(`${width}x${height}: bảng, an toàn, JSON, A/B/C, kết, tải lại, chia sẻ PNG, thu hồi và bảo toàn dữ liệu: đạt.`);
}

try {
  await server.listen();
  await Promise.all([play(1366, 768), play(390, 844)]);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
