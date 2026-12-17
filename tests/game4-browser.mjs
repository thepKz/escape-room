import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import data from '../data/game4/frames.json' with { type:'json' };
import { derive } from '../src/game4/logic.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ executablePath:process.env.CHROME_PATH });
const server = await createServer({ server:{ host:'127.0.0.1',port:0 },logLevel:'error' });
const errors = [];

async function play(width,height,ending) {
  const touch = width === 390;
  const page = await browser.newPage({ viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:touch?'reduce':'no-preference' });
  page.setDefaultTimeout(8500);
  page.setDefaultNavigationTimeout(30000);
  page.on('pageerror',error => { errors.push(error.message); console.error(error.message); });
  await page.goto(server.resolvedUrls.local[0]+'game4.html');
  await page.click('.sf-notice .sf-primary');
  await page.click('[data-skip]');
  await page.locator('[data-reel]').waitFor();
  const click = async (name,value = '') => {
    if (name === 'lv') await page.click('.g4-picker summary');
    const target = page.locator(`${name==='lv'?'.g4-lv':''}[data-k="${name}:${value}"]`);
    if (await target.locator('xpath=ancestor::details[@data-answer and not(@open)]').count()) await page.click('[data-answer] summary');
    await target[touch?'tap':'click']();
  };
  const reload = async () => { await page.reload(); await page.locator('.g4-view').waitFor(); };
  const work = () => page.evaluate(() => JSON.parse(localStorage.getItem('matthat-lam:game4:ui:v1')));
  assert.equal(await page.locator('.g4-fr').count(),6);
  assert.equal(await page.locator('.g4-fr img[loading=lazy][decoding=async]').count(),6);
  assert.equal(await page.locator('.g4-lv.lock[aria-disabled=true]').count(),await page.locator('.g4-lv.lock').count());
  await page.locator('[data-reel]').press('End');
  assert.equal(await page.locator('.g4-fr.cur').getAttribute('id'),'reel-F24');
  await page.locator('[data-reel]').press('Home');
  await page.locator('[data-act=hint]').press('ArrowRight');
  await page.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'})));
  assert.equal(await page.locator('.g4-fr.cur').getAttribute('id'),'reel-F01');
  const box = await page.locator('[data-reel]').boundingBox();
  await page.mouse.move(box.x+170,box.y+24); await page.mouse.down();
  await page.mouse.move(box.x+90,box.y+24); await page.mouse.up();
  assert.equal(await page.locator('.g4-fr.cur').getAttribute('id'),'reel-F02');
  await page.mouse.move(box.x+52,box.y+24); await page.mouse.down();
  await page.mouse.move(box.x+69,box.y+24);
  assert.equal(await page.evaluate(()=>{
    const captured=[...document.querySelectorAll('[data-reel],.g4-fr')].find(node=>node.hasPointerCapture(1));
    captured?.releasePointerCapture(1);
    return !!captured;
  }),true);
  await page.mouse.move(box.x+165,box.y+24); await page.mouse.up();
  assert.equal(await page.locator('.g4-reel').evaluate(node=>node.style.transform),'');
  assert.equal(await page.locator('.g4-fr.cur').getAttribute('id'),'reel-F02');
  const shot = async id => {
    await page.locator('.g4-brief img, .g4-scene img, [data-k^="piece:"] img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
    const issues = await page.evaluate(() => {
      const small = [...document.querySelectorAll('button')].filter(button => button.offsetWidth && (button.offsetWidth<44 || button.offsetHeight<44));
      return [...small.map(button=>button.dataset.k), ...(document.documentElement.scrollWidth>innerWidth?['tràn ngang']:[])];
    });
    if (issues.length) errors.push(`${width}/${id} ${issues}`);
    if (process.env.SHOTS) await page.screenshot({path:`${process.env.SHOTS}/g4-${width}-${id}.jpg`,fullPage:true});
  };
  for (const level of data.levels) {
    const solution = derive(level,data);
    if (level.id !== 'M1') await click('lv',level.id);
    assert.ok((await page.locator('.g4-brief img').getAttribute('src')).endsWith(`g4-${level.scene}.webp`));
    if (level.id === 'M1') {
      for (const frame of data.frames.filter(frame => frame.print)) {
        const src = await page.locator(`[data-k="piece:${frame.id}"] img`).getAttribute('src');
        assert.ok(src.endsWith(`g4-${frame.print}.webp`));
      }
      await click('hint'); await reload();
      await click('info'); assert.ok((await page.locator('[data-r=info]').innerText()).includes(level.hints[0])); await click('closeinfo');
      await click('piece','F10'); await click('tool','stampReader'); await reload();
      assert.deepEqual((await work()).draft.M1.order,['F10']);
      await page.locator('.g4-stamp').waitFor(); await click('unpiece','F10'); await shot(level.id);
      for (const frame of solution) await click('piece',frame);
    } else if (level.bell) {
      for (let count=0;count<4;count++) await click('minute',-1);
      await reload(); assert.equal(await page.locator('output').innerText(),'-4 phút');
      await click('clock');
    } else if (level.anchors || level.people) {
      await click('tool','overlay');
      const {dx,dy} = data.frames.find(frame=>frame.id===level.frames[1]).transform;
      for(const [axis,amount] of [[dx>0?'l':'r',dx],[dy>0?'u':'d',dy]]) {
        for(let step=0;step<Math.round(Math.abs(amount)*500);step++) await click('nud',axis);
      }
      if(level.anchors) {
        for(const anchor of solution.anchors) await click('anc',anchor);
        await click('mark',solution.mark);
      } else { await click('people',solution.people); await click('cpick',solution.pick); }
    } else if (level.answer.type === 'set' && !level.pins) {
      for(const frame of solution) await click('pick',frame);
      if (level.id === 'M3') {
        await page.evaluate(() => {
          window.paints = 0;
          new MutationObserver(records => { window.paints += records.length; }).observe(document.querySelector('[data-r=view]'),{childList:true});
        });
        await click('zin'); await page.locator('.g4-chill:not(:empty)').waitFor();
        assert.equal(await page.evaluate(() => window.paints),1);
      }
    } else if (level.strips) {
      await click('strip',16); await reload();
      assert.ok((await work()).strips[16]);
      await page.click('[data-answer] summary');
      const selected = page.locator('[role=radio][tabindex="0"]');
      assert.equal(await selected.count(),1); await selected.press('ArrowLeft');
      assert.equal(await selected.getAttribute('data-v'),'12');
      assert.equal(await selected.evaluate(node => document.activeElement === node),true);
      await click('strip',solution);
    } else {
      if (level.streaks) {
        await click('tool','angleRuler');
        for(let index=0;index<3;index++) await click('midmark');
        assert.match(await page.locator('.g4-readout').innerText(),/15\.0/);
      }
      if (level.shadows) {
        await click('tool','shadowRuler');
        for(const id of level.frames) { await click('frame',id); await click('measure',0); await click('measure',1); }
      }
      if (level.id === 'M11') {
        await click('tool','redlight');
        for(const id of level.frames.slice(1)) await click('frame',id);
        await reload(); assert.equal((await work()).seen.length,5);
      }
      if (level.pins) for(const pin of solution.pins) await click('pin',pin);
      await click('cpick',solution.pick ?? solution);
    }
    if (level.id !== 'M1') await shot(level.id);
    await click('submit');
    assert.equal(await page.locator('.g4-lv.done').count(),Number(level.id.slice(1)),`${level.id}: ${await page.locator('.g4-log').textContent()}`);
  }
  const picture = page.locator('[data-r=end] .g4-scene img');
  await picture.evaluate(img => img.decode());
  assert.match(await picture.getAttribute('src'), /g4-I25\.webp$/);
  await click('endpick',ending); await page.reload();
  assert.match(await picture.getAttribute('src'), ending === 'A' ? /g4-I26\.webp$/ : /g4-I27\.webp$/);
  assert.match(await page.locator('.g4-line').innerText(),/Chưa rõ vì sao/);
  await shot('end');
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('matthat-lam:game4:state')).flags.scares),
    {S1:true, S2:true, S3:true});
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('matthat-lam:scare:game4'))?.fired.length ?? 0),0,
    'Không thay tám phút chơi thật bằng số màn đã vượt');
  await click('endclose');
  await page.click('.g4-menu summary');
  await page.getByText('Chơi lại',{exact:true}).click(); await page.getByText('Bấm lại để xoá tiến độ').click();
  assert.equal(await page.locator('.g4-lv.done').count(),0);
  assert.equal(await work(),null);
  console.log(`${width}x${height}: 12/12, kết ${ending}, tải lại và đặt lại thành công`);
  await page.close();
}

try {
  await server.listen();
  await Promise.all([play(1366,768,'A'),play(390,844,'B')]);
  assert.deepEqual(errors,[]);
} finally { await browser.close(); await server.close(); }
