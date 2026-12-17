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
  const click = (name,value = '') => page.locator(`${name==='lv'?'.g4-lv':''}[data-k="${name}:${value}"]`)[touch?'tap':'click']();
  const shot = async id => {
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
    if (level.id === 'M1') {
      await click('hint'); await page.reload();
      await page.locator('.g4-hints li').waitFor();
      await click('pstamp','F10'); await shot(level.id);
      for (const frame of solution) await click('piece',frame);
    } else if (level.bell) {
      for (let count=0;count<4;count++) await click('minute',-1);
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
      if (level.id === 'M3') { await click('zin'); await page.locator('.g4-chill:not(:empty)').waitFor(); }
    } else if (level.strips) {
      await click('strip',16); await click('strip',solution);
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
      }
      if (level.pins) for(const pin of solution.pins) await click('pin',pin);
      await click('cpick',solution.pick ?? solution);
    }
    if (level.id !== 'M1') await shot(level.id);
    await click('submit');
    assert.equal(await page.locator('.g4-lv.done').count(),Number(level.id.slice(1)),`${level.id}: ${await page.locator('.g4-log').textContent()}`);
  }
  await click('endpick',ending); await page.reload();
  assert.match(await page.locator('.g4-line').innerText(),/Chưa rõ vì sao/);
  await shot('end');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('matthat-lam:scare:game4')).fired.length),3);
  await click('endclose');
  await page.getByText('Chơi lại',{exact:true}).click(); await page.getByText('Bấm lại để xoá tiến độ').click();
  assert.equal(await page.locator('.g4-lv.done').count(),0);
  console.log(`${width}x${height}: 12/12, kết ${ending}, tải lại và đặt lại thành công`);
  await page.close();
}

try {
  await server.listen();
  await Promise.all([play(1366,768,'A'),play(390,844,'B')]);
  assert.deepEqual(errors,[]);
} finally { await browser.close(); await server.close(); }
