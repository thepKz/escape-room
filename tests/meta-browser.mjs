import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createServer } from 'vite';
import { playExpanded, playFive } from './meta-fixtures.mjs';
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
  await page.addInitScript(enabled => {
    Object.defineProperty(navigator, 'clipboard', { value: { async writeText(text) { window.copied = text; } } });
    Object.defineProperty(navigator, 'share', { value: async data => { window.shared = data; } });
    Object.defineProperty(navigator, 'canShare', { value: data => enabled && data.files?.[0] instanceof File });
  }, touch);
  page.on('pageerror', error => { errors.push(error.message); console.error(error); });
  page.on('response', response => { if (response.status() >= 400) errors.push(response.url()); });
  const select = selector => page.locator(selector);
  const click = selector => select(selector)[touch ? 'tap' : 'click']();
  async function checkFile(download, type) {
    assert.equal(await select('#share-file').count(), touch ? 1 : 0);
    if (!touch) return;
    await click('#share-file');
    const shared = await page.evaluate(async () => {
      const [file] = window.shared.files;
      const bytes = await file.arrayBuffer();
      return { name: file.name, type: file.type, hash: [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))] };
    });
    const bytes = await readFile(await download.path());
    assert.equal(shared.name, download.suggestedFilename());
    assert.equal(shared.type, type);
    assert.deepEqual(shared.hash, [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))]);
  }
  const density = async name => {
    const result = await page.evaluate(async section => {
      await document.fonts.ready;
      if (section === 'games') document.querySelector('#games').scrollIntoView();
      else window.scrollTo(0, 0);
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return window.__density();
    }, name);
    console.log(result.viewport, name, `${result.chars}/${result.controls}`, result.smallTargets);
    if (result.chars > 220 || result.controls > 14 || result.smallTargets) errors.push({ name, ...result });
  };
  async function read(selector, name) {
    await click(selector);
    const pages = await select('dialog[open] article').count();
    assert.ok(pages > 0);
    for (let index = 0; index < pages; index++) {
      if (index) await click('dialog[open] [data-turn="1"]');
      assert.equal(await select('dialog[open] article:visible').count(), 1);
      await density(`${name}-${index + 1}`);
    }
    await click('dialog[open] [data-close]');
    assert.ok(await select(selector).evaluate(node => node === document.activeElement));
  }
  const shot = async name => {
    await page.evaluate(() => document.fonts.ready);
    const max = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth, ...Array.from(document.querySelectorAll('#desk *'), element => element.getBoundingClientRect().right)));
    assert(max <= width + 1, `${name}: ${max} > ${width}`);
    if (process.env.META_SHOTS) await page.screenshot({ path: join(process.env.META_SHOTS, `lam-${width}-${name}.jpg`), fullPage: true });
  };
  const url = server.resolvedUrls.local[0] + 'meta.html';
  await page.goto(server.resolvedUrls.local[0]);
  await click('dialog[open] button[value=ok]');
  await select('dialog[open]').waitFor({ state: 'hidden' });
  await density('hub');
  assert.ok((await select('.hero-img').getAttribute('src')).endsWith('shared-hub-bg.webp'));
  await shot('hub');
  await click('.cta[href="#games"]');
  await density('games');
  await click('article:first-child .info');
  assert.equal(await select('#guide a').getAttribute('href'), 'game1.html');
  await click('#guide button[aria-label="Đóng"]');
  await click('.dossier');
  await select('.drawers').waitFor();
  await density('board');
  assert.ok((await select('.home img').getAttribute('src')).endsWith('shared-logo-emblem.webp'));
  assert.equal(await select('.drawer .symbol svg').count(), 3);
  assert.equal(await select('.game').count(), 5);
  assert.equal(await select('.thread').count(), 0);
  await read('.connections', 'cách nối');
  await read('button.drawer:first-of-type', 'khóa');
  await shot('start');
  await click('.sf-btn');
  await density('an toàn');
  await click('dialog[open] button[data-pref=quiet]');
  await click('dialog[open] .sf-primary');
  await select('#quiet[aria-pressed=true]').waitFor();
  await click('#quiet');
  await page.goto(url + '#ket');
  await select('.games').waitFor();
  assert.equal(await select('.letterpress').count(), 0);
  await click('.journal');
  await select('textarea').waitFor();
  await density('journal');
  const privateText = '<b>Riêng tư</b> · 23:58';
  await select('textarea').fill(privateText);
  await click('#entry button');
  assert.equal(await select('#notes p').textContent(), privateText);
  await select('#file').setInputFiles({ name: 'nhap.json', mimeType: 'application/json', buffer: Buffer.from(journalJSON([{ game: 4, text: 'Một ghi chú' }])) });
  await select('#notes article:nth-child(2)').waitFor({ state: 'attached' });
  await density('nhật ký đã nhập');
  await read('.notes-open', 'ghi chép');
  const longNote = 'Ghi chép dài. '.repeat(140);
  await select('textarea').fill(longNote);
  await click('#entry button');
  await select('#notes article:nth-child(3)').waitFor({ state: 'attached' });
  await click('.notes-open');
  await density('ghi chép dài');
  const parts = await select('#notes p').allTextContents();
  assert.equal(parts.slice(0, -2).join(''), longNote.trim());
  page.once('dialog', dialog => dialog.accept());
  await click('#notes article:visible button');
  await select('#notes article:nth-child(3)').waitFor({ state: 'detached' });
  await shot('journal');
  const [download] = await Promise.all([page.waitForEvent('download'), click('#export')]);
  assert.equal(JSON.parse(await readFile(await download.path(), 'utf8')).notes.length, 2);
  await checkFile(download, 'application/json');
  const original = await page.evaluate(saves => {
    const pairs = saves.flatMap((row, index) => Object.entries(row).map(([field, value]) => [`matthat-lam:game${index + 1}:${field}`, JSON.stringify(value)]));
    for (const [key, text] of pairs) localStorage.setItem(key, text);
    return pairs;
  }, playExpanded());
  await click('.back');
  await select('.connections').waitFor();
  await density('bang');
  await read('.thread', 'mối nối');
  await click('.thread');
  await click('dialog[open] [data-turn="1"]');
  await click('[data-page="3"]');
  assert.equal(await select('.reader[open] nav span').textContent(), `4 / ${await select('[data-page]').count()}`);
  assert.equal(await select('[data-page]:visible').count(), 6);
  await click('.reader[open] [data-close]');
  await shot('board');
  await click('[href="#A"]');
  await select('#puzzle').waitFor();
  await density('A');
  await read('#puzzle .bench .information', 'đồng hồ');
  assert.equal(await select('.bench .reader a').count(), 2);
  await select('[name=fast]').fill('4');
  await select('[name=minute]').fill('58');
  await click('#puzzle button[type=submit]');
  await select('#error:not(:empty)').waitFor();
  await density('A-sai');
  await select('#shift').fill('11');
  assert.equal(await select('#plain').textContent(), 'MO NGAN BANG');
  await shot('A');
  await click('#puzzle button[type=submit]');
  await click('#desk .action[href="#bang"]');
  await click('[href="#B"]');
  await select('.chart').waitFor();
  await density('B');
  await read('.bench .information', 'giấy can');
  assert.equal(await select('[role=gridcell]').count(), 64);
  assert.ok(await select('[role=gridcell]').evaluateAll(nodes => nodes.every(node => {
    const { width, height } = node.getBoundingClientRect();
    return width >= 44 && height >= 44;
  })));
  await select('.chart').press('End');
  await select('.chart').press('ArrowDown');
  assert.equal(await select('.chart').getAttribute('aria-activedescendant'), 'cell-H2');
  await select('.chart').press('Home');
  await select('.chart').press('ArrowLeft');
  assert.equal(await select('[aria-selected=true]').getAttribute('data-cell'), 'A2');
  await select('[name=column]').selectOption('F');
  await select('[name=row]').selectOption('7');
  assert.equal(await select('.marked').getAttribute('data-cell'), 'F7');
  await click('[data-cell=E6]');
  await density('B-E6');
  assert.equal(await select('[name=column]').inputValue(), 'E');
  assert.equal(await select('[name=row]').inputValue(), '6');
  await shot('B');
  await click('#puzzle button[type=submit]');
  await click('#desk .action[href="#bang"]');
  await click('[href="#C"]');
  await select('#ledger').waitFor();
  await density('C');
  await read('.bench .information', 'sổ');
  await read('#hint', 'gợi ý');
  const rows = [['Ổ khoá hầm', 5], ['Chìa tháp', 4], ['Máy ảnh', 2], ['Thước triều', 3], ['Ống thiếc', 6], ['Bát', 1]];
  for (const [index, [object, stamp]] of rows.entries()) {
    assert.equal(await select('[name=person]').inputValue(), people[index]);
    await select(`select[aria-label="Vật của ${people[index]}"]`).selectOption(object);
    await select(`select[aria-label="Giờ của ${people[index]}"]`).selectOption(String(stamp));
  }
  await select('[name=person]').selectOption('Minh');
  assert.equal(await select('select[aria-label="Vật của Minh"]:visible').inputValue(), rows[1][0]);
  await click('#puzzle button[type=submit]');
  await density('C-thiếu');
  await select('[name=duplicate]').selectOption('Minh');
  await density('C-filled');
  await shot('C');
  await click('#puzzle button[type=submit]');
  await click('[href="#ket"]');
  await select('.letterpress').waitFor();
  await density('ket');
  await read('.letterpress .information', 'biên bản');
  assert.ok(await page.evaluate(() => getComputedStyle(document.body, '::before').backgroundImage.includes('meta-dawn.webp')));
  await shot('ending');
  await click(`[data-choice=${touch ? 'send' : 'keep'}]`);
  await select('#share-text').waitFor({ state: 'attached' });
  await page.reload();
  const shared = await select('#share-text pre').textContent();
  await select('#png:enabled').waitFor();
  await density('bao-cao');
  await read('.preview', 'thẻ');
  await read('.bench .information', 'hậu truyện');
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
  await checkFile(card, 'image/png');
  await click('.back[href="#bang"]');
  await select('.drawer.ready').first().waitFor();
  await density('full');
  await click('[href="#bao-cao"]');
  await select('#png').waitFor();
  assert(await page.evaluate(pairs => pairs.every(([key, text]) => localStorage.getItem(key) === text), original));
  await page.evaluate(() => localStorage.removeItem('matthat-lam:game4:state'));
  await page.reload();
  await select('.games').waitFor();
  assert.equal(await select('#share-text').count(), 0);
  await page.close();
  console.log(`${width}x${height}: bảng, an toàn, JSON, A/B/C, kết, tải lại, chia sẻ PNG, thu hồi và bảo toàn dữ liệu: đạt.`);
}

async function twoTabs() {
  const context = await browser.newContext();
  context.setDefaultTimeout(12000);
  context.on('page', page => page.on('pageerror', error => errors.push(error.message)));
  const [first, second] = await Promise.all([context.newPage(), context.newPage()]);
  const url = server.resolvedUrls.local[0] + 'meta.html#A';
  await first.addInitScript(saves => {
    localStorage.setItem('matthat-lam:prefs', JSON.stringify({ seenNotice: true }));
    saves.forEach(({ state }, index) => localStorage.setItem(`matthat-lam:game${index + 1}:state`, JSON.stringify(state)));
  }, playFive());
  await first.goto(url);
  await second.goto(url);
  await first.fill('[name=fast]', '4');
  await first.click('#hint');
  await first.keyboard.press('Escape');
  await second.evaluate(() => localStorage.setItem('matthat-lam:meta:session', JSON.stringify({
    version: 1, solved: 0, hints: ['B'], seconds: 90,
  })));
  await second.waitForFunction(() => JSON.parse(localStorage.getItem('matthat-lam:meta:session')).hints.join() === 'A,B');
  assert.equal(await first.inputValue('[name=fast]'), '4');
  await first.fill('[name=minute]', '58');
  await first.fill('#shift', '11');
  await first.click('#puzzle button[type=submit]');
  await second.waitForSelector('#puzzle', { state: 'detached' });
  const session = await second.evaluate(() => JSON.parse(localStorage.getItem('matthat-lam:meta:session')));
  assert.equal(session.solved, 1);
  assert.deepEqual(session.hints, ['A', 'B']);
  assert(session.seconds >= 90);

  const tabs = [first, second];
  await Promise.all(tabs.map(page => page.click('.journal')));
  async function holdLock() {
    await first.evaluate(() => new Promise(held => {
      navigator.locks.request('matthat-lam:meta:journal', () => new Promise(release => {
        window.release = release;
        held();
      }));
    }));
  }
  async function releaseAfter(count) {
    await first.waitForFunction(async expected => {
      const { pending } = await navigator.locks.query();
      return pending.filter(lock => lock.name === 'matthat-lam:meta:journal').length === expected;
    }, count);
    await first.evaluate(() => window.release());
  }
  await holdLock();
  await Promise.all(tabs.map(async (page, index) => {
    await page.fill('#entry textarea', `Thẻ ${index}`);
    await page.click('#entry button');
  }));
  await first.fill('#entry textarea', 'Bản nháp');
  await releaseAfter(2);
  for (const page of tabs) {
    await page.waitForSelector('#notes article:nth-child(2)', { state: 'attached' });
    assert.deepEqual((await page.locator('#notes p').allTextContents()).sort(), ['Thẻ 0', 'Thẻ 1']);
  }
  await holdLock();
  for (const [index, page] of tabs.entries()) {
    page.once('dialog', dialog => dialog.accept());
    await page.click('.notes-open');
    const note = page.locator('#notes article').filter({ hasText: `Thẻ ${index}` });
    if (!await note.isVisible()) await page.click('#notes [data-turn="1"]');
    await note.locator('button').click();
  }
  await second.setInputFiles('#file', { name: 'nhap.json', mimeType: 'application/json',
    buffer: Buffer.from(journalJSON([{ game: 3, text: 'Nhập thêm' }])) });
  await releaseAfter(3);
  for (const page of tabs) {
    await page.waitForFunction(() => {
      const notes = document.querySelectorAll('#notes p');
      return notes.length === 1 && notes[0].textContent === 'Nhập thêm';
    });
    assert.deepEqual(await page.locator('#notes p').allTextContents(), ['Nhập thêm']);
  }
  await second.evaluate(() => localStorage.removeItem('matthat-lam:meta:journal'));
  await first.getByText('Chưa có ghi chép.').waitFor();
  await second.fill('#entry textarea', 'Sau khi xoá');
  await second.click('#entry button');
  await first.getByText('Sau khi xoá').waitFor({ state: 'attached' });
  await second.evaluate(() => localStorage.clear());
  await first.getByText('Chưa có ghi chép.').waitFor();
  assert.equal(await first.inputValue('#entry textarea'), 'Bản nháp');
  assert.equal(await first.evaluate(() => localStorage.getItem('matthat-lam:meta:session')), null);
  await context.close();
  console.log('Hai thẻ: gộp tiến độ, giữ bản nháp, thêm/xoá/nhập đồng thời và xoá kho: đạt.');
}

try {
  await server.listen();
  await twoTabs();
  await Promise.all([play(1366, 768), play(390, 844)]);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
