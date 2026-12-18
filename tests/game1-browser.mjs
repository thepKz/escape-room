import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import board from '../data/game1/board.json' with { type: 'json' };
import dossier from '../data/game1/case.json' with { type: 'json' };
import { route, settings } from './game1-route.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.GAME1_PLAYWRIGHT || 'playwright');
const url = new URL('game1.html', process.argv[2] ?? 'http://127.0.0.1:4780/').href;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const shots = [];
const errors = [];

async function play(width, height, hints) {
  const touch = width === 390;
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, locale: 'vi-VN' });
  let page;
  async function open() {
    page = await context.newPage();
    page.setDefaultNavigationTimeout(30000);
    page.setDefaultTimeout(4500);
    page.on('pageerror', error => errors.push(`${width} ${error.stack}`));
    page.on('response', response => {
      const mime = response.headers()['content-type'] ?? '';
      if (response.status() >= 400 || (response.ok() && response.request().resourceType() === 'image' && !mime.startsWith('image/'))) {
        errors.push(`${width} ${response.status()} ${mime} ${response.url()}`);
      }
    });
    if (hints) await page.clock.install();
    if (hints===1) await page.addInitScript(()=>{
      const match=window.matchMedia.bind(window);
      window.matchMedia=query=>{
        const media=match(query);
        if (query!=='(max-width: 760px)') return media;
        return { matches:media.matches, addListener(callback) {
          window.legacyBreakpoint=true;
          media.addListener(callback);
        }};
      };
    });
    await page.addInitScript(() => {
      const start = window.setInterval;
      const stop = window.clearInterval;
      const timers = new Set();
      window.setInterval = (callback,delay,...args) => {
        const timer=start(callback,delay,...args);
        if (delay===1000 && callback.name==='tick') timers.add(timer);
        return timer;
      };
      window.clearInterval = timer => { timers.delete(timer); stop(timer); };
      window.activeClock = () => timers.size;
      const original = Storage.prototype.setItem;
      window.deskWrites=0;
      Storage.prototype.setItem = function(key,value) {
        if (key==='matthat-lam:game1:state') window.deskWrites++;
        original.call(this,key,value);
      };
      localStorage.setItem('matthat-lam:game1:onboarding', '"skipped"');
      if (!localStorage.getItem('matthat-lam:prefs')) localStorage.setItem('matthat-lam:prefs', '{"seenNotice":true}');
    });
    await page.goto(url);
    await page.waitForSelector('#app[data-page]');
    await page.evaluate(() => document.fonts.ready);
  }
  const find = selector => page.locator(selector);
  const press = async selector => {
    const node = typeof selector === 'string' ? find(selector) : selector;
    if (touch) await node.tap();
    else if (hints === 1) await node.press('Enter');
    else await node.click();
  };
  const nav = name => press(`button[data-page="${name}"]`);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('matthat-lam:game1:state')));
  async function snapshot(index) {
    await find('.paper img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
    const size = await page.evaluate(() => ({ overflow: document.body.scrollWidth - innerWidth,
      body: document.querySelector('.body')?.scrollWidth - document.querySelector('.body')?.clientWidth || 0,
      clipped: [...document.querySelectorAll('[data-hit]')].filter(node => node.offsetHeight < 44 || node.offsetWidth < 44).length }));
    assert.deepEqual(size, { overflow: 0, body: 0, clipped: 0 }, `layout ${width} ${index}: ${JSON.stringify(size)}`);
    if (process.env.GAME1_SHOTS && hints !== 1) {
      if (hints) await page.clock.runFor(3500);
      else await find('#toast').waitFor({ state: 'hidden' });
      shots.push({ index, width, input: await page.screenshot() });
    }
    if (process.env.GAME1_AXE && hints !== 1 && index < 3) {
      await page.addScriptTag({ path: process.env.GAME1_AXE });
      const issues = await page.evaluate(async () => (await window.axe.run()).violations
        .filter(issue => ['critical', 'serious'].includes(issue.impact))
        .map(issue => [issue.id, issue.nodes.slice(0, 2).map(node => node.target)]));
      if (issues.length) errors.push(`${width} axe ${index}: ${JSON.stringify(issues)}`);
    }
  }
  await open();
  try {
    await snapshot(0);
    if (hints===1) assert.equal(await page.evaluate(()=>window.legacyBreakpoint),true);
    if (touch) {
      await nav('settings');
      await press(page.getByText('Chế độ yên tĩnh:', { exact: false }).first());
      assert.ok((await saved()).quiet);
    } else if (!hints) {
      await nav('desk');
      assert.equal(await page.evaluate(()=>window.activeClock()),1);
      await press('#arrange');
      const paper = find('.doc[data-id="D08"]');
      const box=await paper.boundingBox();
      await page.mouse.move(box.x+40,box.y+42);
      await page.mouse.down(); await page.mouse.move(box.x+53,box.y+50);
      assert.ok(await find('.dragging').count());
      const result = await page.evaluate(() => {
        const viewport=document.querySelector('#viewport');
        const world=document.querySelector('#world');
        const transform=world.style.transform;
        for (const type of ['pointerdown','pointermove','pointerup']) {
          viewport.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:77,clientX:type==='pointerdown'?10:100,clientY:96}));
        }
        document.querySelector('.dragging').dispatchEvent(new PointerEvent('lostpointercapture',{bubbles:true,pointerId:1}));
        return transform===world.style.transform && !document.querySelector('.dragging');
      });
      assert.ok(result);
      await page.mouse.up();
      await press('#arrange');
      const writes=await page.evaluate(()=>{
        const read=()=>JSON.parse(localStorage.getItem('matthat-lam:game1:state')).desk.scale;
        const old=read(); window.deskWrites=0;
        document.querySelector('#zIn').click();
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        document.dispatchEvent(new Event('visibilitychange'));
        delete document.hidden;
        window.dispatchEvent(new Event('pagehide'));
        return [read()>old,window.deskWrites];
      });
      assert.deepEqual(writes,[true,1]);
      await press('#zOut');
      await press('.doc[data-id="D08"]');
      assert.equal(await find('[data-paper]').getAttribute('data-paper'), 'D08');
    }
    await nav('book');
    await press('summary:has(.roll-call)');
    assert.equal(await find('.witness').count(), 6);
    await find('.witness img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
    assert.match(await find('.witness:last-child img').getAttribute('src'), /g1-portrait-missing\.webp$/);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/g1-${width}-watch-${hints}.jpg` });
    for (const person of board.watch) {
      await press(`[data-witness="${person.doc}"]`);
      assert.equal(await find('[data-paper]').getAttribute('data-paper'), person.doc);
      assert.ok((await find('.paper .portrait').getAttribute('src')).endsWith(`${person.archive ?? person.portrait}.webp`));
      await press('.paper > details > summary');
      assert.ok((await find('.paper .byline').innerText()).startsWith(person.name));
      await nav('book');
      await press('summary:has(.roll-call)');
    }
    const chills = [];
    for (const position of board.documents) {
      await nav('list');
      await press(`details:has([data-doc="${position.id}"]) > summary`);
      await press(`[data-doc="${position.id}"]`);
      if (position.id === 'D02') await snapshot(1);
      for (const face of position.faces) {
        await press(`[data-face="${face.id}"]`);
        const prints = await find('.prints img').evaluateAll(async images => {
          await Promise.all(images.map(img => img.decode()));
          return images.map(img => img.src.split('/').pop().split('.')[0]);
        });
        assert.deepEqual(prints, (face.prints ?? []).map(print => print.imageId));
        for (const id of face.pointIds) {
          const point = dossier.documents.flatMap(doc => doc.points).find(item => item.id === id);
          for (const action of point.actions) {
            await press(`[data-point="${id}"] [data-act="${action}"]`);
            if (await find('#message').isVisible()) {
              assert.equal(await page.evaluate(() => document.activeElement.id), 'message-title');
              chills.push(await find('#message-title').innerText());
              if (touch) assert.equal(await find('#message').getAttribute('class'), '');
              await press('#message .primary');
            }
            if (id === 'D10.b' && action === 'uv') {
              await page.close();
              await open();
              assert.equal((await saved()).quiet, touch);
              await snapshot(2);
            }
          }
          assert.ok((await find(`[data-point="${id}"]`).textContent()).includes(point.text), id);
        }
      }
    }
    assert.deepEqual(chills.sort(), dossier.chills.map(item => item.title).sort());
    assert.equal((await saved()).opened.length, 38);
    await page.keyboard.press('Control+k');
    await find('#find').fill('dinh den');
    assert.ok(await find('[data-jump^="D08."]').count());
    await find('#find').fill('phao trang');
    await press('[data-jump="D10.b"]');
    assert.equal(await page.evaluate(() => document.activeElement.dataset.point), 'D10.b');
    for (const [index, focus] of dossier.focuses.entries()) {
      await press('#btnGoals');
      for (const name of focus.overlays) {
        await press('#panel .body > details:first-of-type > summary');
        await press(`[data-layer="${name}"]`);
        const values = settings[name];
        if (name === 'clocks') {
          assert.equal((await find('.clocks').innerText()).split('23:47').length - 1, 2);
          await press('[data-event="D11.a"]');
          await press('[data-event="D12.a"]');
          await press('#checkLayer');
          assert.equal((await saved()).shift, 0);
          for (let step = 0; step < 4; step++) await press('[aria-label="Lùi một phút"]');
          assert.equal(await find('.event[aria-pressed=true]').count(), 2);
          await find('.body').evaluate(body => { body.scrollTop = 0; });
          await snapshot(3);
          await press(page.getByText('Đổi thử giờ khác', { exact: true }));
          await find('input[name=trial]').fill('00:01');
          assert.equal(await find('output').textContent(), '23:57 tháp · ngày hôm trước');
        }
        for (const [key, value] of Object.entries(values)) {
          if (key === 'columns') {
            for (const [column, position] of value.entries()) await find(`[name="column${column}"]`).selectOption(String(position));
          } else if (key === 'time') await find('input[name=time]').fill(value);
          else if (key !== 'shift') await find(`select[name=${key}]`).selectOption(String(value));
        }
        await press('#checkLayer');
        assert.ok((await saved()).proofs[name], name);
      }
      for (let level = 0; level < hints; level++) {
        await page.clock.runFor(121000 + level * 30000);
        await press('#panel .body > details:last-of-type > summary');
        await press('#hint');
        await press('#message .primary');
      }
      await nav('thread');
      for (const [from, relation, to] of route[index].threads) {
        await find('[name=from]').selectOption(from);
        await find('[name=relation]').selectOption(relation);
        await find('[name=to]').selectOption(to);
        await press('#connect');
      }
      await press('#btnGoals');
      await press('#panel .body > details:nth-of-type(2) > summary');
      for (const [name, value] of Object.entries(route[index].answer)) {
        if (name === 'time') await find('input[name=time]').fill(value);
        else await find(`select[name=${name}]`).selectOption(String(value));
      }
      if (!index) {
        await page.reload();
        await find('#submit').waitFor();
        assert.equal((await saved()).sheets[0].threads.length, 4);
      }
      await press('#submit');
      assert.equal((await saved()).done, index + 1, focus.id);
      await press('#message .primary');
    }
    await press('#message .primary');
    const score = [100, 95, 85, 70][hints];
    assert.equal(await page.evaluate(()=>window.activeClock()),0);
    assert.ok(await find('#strings text').evaluateAll(labels=>labels.length===20 && labels.every(label=>['bác','khớp','trước'].includes(label.textContent))));
    assert.ok((await find('.finale').innerText()).includes(`${score}/100`));
    assert.equal(await find('.finale p').textContent(), dossier.ending);
    await snapshot(4);
    await page.reload();
    await find('.finale').waitFor();
    const progress = () => page.evaluate(() => JSON.parse(localStorage.getItem('matthat-lam:game1:progress')));
    assert.deepEqual(await progress(), { done: 5, total: 11 });
    await nav('settings');
    await press(page.getByText('Xoá tiến độ', { exact: true }));
    await press('#message .primary');
    assert.deepEqual(await progress(), { done: 0, total: 11 });
    console.log(`${width}x${height} · ${hints} bậc/phiếu · 38 điểm mở · 3 rợn · 6 phép chồng · 5 phiếu · ${score}/100 · tải lại và xoá đạt`);
  } catch (error) {
    console.error(width, (await find('#panel').innerText()).slice(-520), await find('#toast').textContent());
    throw error;
  } finally { await context.close(); }
}

try {
  const results = await Promise.allSettled([play(1366, 768, 0), play(390, 844, 3), play(1366, 768, 1)]);
  for (const result of results) if (result.status === 'rejected') errors.push(result.reason);
} finally {
  await browser.close();
  if (shots.length) {
    const sharp = require('sharp');
    const tiles = await Promise.all(shots.map(async ({ index, width, input }) => {
      const mobile = width === 390;
      const tile = mobile ? sharp(input).resize(245) : sharp(input).resize(939);
      return { left: mobile ? 939 : 0, top: index * 530, input: await tile.png().toBuffer() };
    }));
    await sharp({ create: { width: 1184, height: 2650, channels: 3, background: '#040a16' } })
      .composite(tiles).webp({ quality: 88 }).toFile(process.env.GAME1_SHOTS);
  }
}
if (errors.length) { console.error(errors.slice(0, 6)); process.exitCode = 1; }
