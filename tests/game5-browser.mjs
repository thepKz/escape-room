import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import data from '../data/game5/charts.json' with { type:'json' };
import { reconstruct } from '../data/game5/scripts/pilot.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH});
const server = await createServer({server:{host:'127.0.0.1',port:0},logLevel:'error'});
const errors = [];
const {values} = reconstruct(data);

async function play(width,height,ending) {
  const touch=width===390;
  const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:touch?'reduce':'no-preference'});
  page.setDefaultTimeout(8500);
  page.setDefaultNavigationTimeout(30000);
  page.on('pageerror',error=>{errors.push(error.message);console.error(error);});
  page.on('response',response=>{if (response.status()>=400) errors.push(response.url());});
  await page.addInitScript(()=>{
    const Original=window.ResizeObserver;
    window.chartDisconnects=0;
    window.ResizeObserver=class extends Original {
      observe(node) {this.final=!!node.closest('.final-chart'); super.observe(node);}
      disconnect() {if (this.final) window.chartDisconnects++; super.disconnect();}
    };
  });
  if (ending==='B') await page.addInitScript(()=>localStorage.setItem('matthat-lam:game3:state',JSON.stringify({ending:'seal'})));
  await page.goto(server.resolvedUrls.local[0]+'game5.html');
  await page.click('.sf-notice .sf-primary');
  await page.click('[data-skip]');
  const activate=selector=>page.locator(selector)[touch?'tap':'click']();
  const click=name=>activate(`[data-act="${name}"]`);
  const select=(key,value)=>page.locator(`[data-control="${key}"]`).selectOption(value);
  const tool=async id=>{
    const option=page.locator(`[data-act=tool][data-id="${id}"]`);
    await option.locator('..').locator('..').locator('summary').click();
    await option.click();
  };
  const next=()=>activate('#sheet button[type=submit]');
  const entry=()=>page.locator('#sheet [data-field]');
  const focus=()=>page.evaluate(()=>document.activeElement.dataset.field??document.activeElement.dataset.act);
  const fill=(key,value)=>page.locator(`[data-control="${key}"]`).fill(String(value));
  const checkReading=async regex=>assert.match(await page.locator('#reading').textContent(),regex);
  const capture=async name=>{
    await page.locator('#brief img, #tools img, #moment img, #result img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
    const issues=await page.evaluate(()=>{
      const small=[...document.querySelectorAll('button')].filter(button=>button.offsetWidth && (button.offsetWidth<44 || button.offsetHeight<44));
      return [...small.map(button=>button.dataset.act),...(document.documentElement.scrollWidth>innerWidth?['ngang']:[])];
    });
    if(issues.length) errors.push([name,width,...issues]);
    if(process.env.SHOTS) await page.screenshot({path:`${process.env.SHOTS}/g5-${width}-${name}.jpg`,fullPage:true});
  };
  for (const level of data.levels) {
    if(level.n>1) {
      await activate('#voyage summary'); await activate(`#levels [data-id="${level.id}"]`);
      await activate('#adjust summary');
    }
    const scene = await page.locator('#brief img').getAttribute('src');
    assert.ok(scene.endsWith(level.image) && scene.includes(`g5-l${String(level.n).padStart(2,'0')}-`));
    if (level.n===1) {
      await click('hint'); assert.equal(await focus(),'hint'); await page.reload();
      await click('info'); await page.locator('#instructions li').waitFor(); await click('closeInfo');
      assert.equal(await page.locator('#tools details').count(),3);
      assert.equal(await page.locator('[data-act=tool]').count(),9);
      assert.equal(await page.locator('[data-act=tool][aria-label][aria-keyshortcuts]').count(),9);
      assert.equal(await page.locator('[data-act=tool] img').count(),6);
      assert.equal(await page.locator('#instrument select').count(),0);
      await click('zoomIn'); await click('zoomOut'); await activate('#voyage summary'); await click('home');
      const chart=page.locator('#chart');
      if (touch) {
        const session=await page.context().newCDPSession(page);
        const box=await chart.boundingBox();
        const dispatch=async (type,points)=>session.send('Input.dispatchTouchEvent',{type,
          touchPoints:points.map(([left,top,identifier],id)=>({x:box.x+left,y:box.y+top,id:identifier??id}))});
        const tower=()=>chart.locator('[data-mark=T]').evaluate(node=>{
          const {e:left,f:top}=node.transform.baseVal.getItem(0).matrix;
          return [left,top];
        });
        const before=await tower();
        await dispatch('touchStart',[[60,120],[180,120]]);
        await dispatch('touchMove',[[40,130],[220,130]]);
        const after=await tower();
        assert.ok(Math.abs(after[0]-(130+1.5*(before[0]-120)))<2,'giữ tâm chụm');
        assert.ok(Math.abs(after[1]-(130+1.5*(before[1]-120)))<2);
        await dispatch('touchEnd',[[220,130,1]]);
        await dispatch('touchMove',[[56,143]]);
        await page.waitForFunction(left=>document.querySelector('[data-mark=T]').transform.baseVal.getItem(0).matrix.e!==left,after[0]);
        assert.ok(Math.abs((await tower())[0]-after[0]-16)<2,'kéo tiếp');
        await dispatch('touchEnd',[]);
        await activate('#voyage summary'); await click('home');
      }
      for (const id of ['S','T']) {
        const point=await chart.locator(`[data-mark=${id}]`).evaluate(node=>{
          const transform=node.transform.baseVal.getItem(0).matrix;
          return {x:transform.e,y:transform.f};
        });
        await chart[touch?'tap':'click']({position:point});
      }
      await checkReading(/114.0 m · 52.1/);
      await activate('#adjust summary');
      await click('reverse');await checkReading(/232.1/);await click('reverse');
      await tool('dividers'); await checkReading(/114.0/);await tool('ruler');
      await activate('#adjust summary');
      await entry().fill('0'); await next(); await entry().fill('114'); await next();
      assert.ok((await page.locator('#feedback').innerText()).includes('Cần xem lại'));
      assert.equal(await focus(),'bearing_deg');
      await page.reload(); assert.equal(await entry().inputValue(),'0');
    }
    if(level.n===2) {await fill('compass',199);await checkReading(/200°/);}
    if(level.n===3) {await fill('time','00:16:56');await checkReading(/00:12:56/);}
    if(level.n===4) {await click('buoy');await click('buoy');}
    if(level.n===5) {await fill('surge','0,4');await fill('minute','23:47');await checkReading(/3,67/);}
    if(level.n===6) {await fill('heading',285);await fill('range',1098);await click('sail');await click('locate');}
    if(level.n===7) {
      await fill('heading',105);await fill('speed',4);await fill('minutes',3);await click('leg');
      await fill('speed',2);await fill('minutes',4);await click('leg');await checkReading(/R5/);
    }
    if(level.n===8) {
      await click('info'); assert.match(await page.locator('#instructions .depot').getAttribute('src'), /g5-depot-light\.webp$/);
      await page.locator('#instructions .depot').evaluate(img=>img.decode());
      await click('closeInfo');
      await fill('angleA',100);await fill('angleB',76);await click('intersection');await checkReading(/Trôi/);
    }
    if(level.n===9) {
      await fill('heading',141);await fill('speed',3);await fill('minutes',3);await click('leg');await click('skiff');await checkReading(/1,82/);
    }
    if(level.n===10) {await fill('heading',200);await fill('minutes','14,93');await click('leg');}
    if(level.n===11) {await fill('minute','21:46');await checkReading(/2,70/);}
    if(level.n===12) {
      await select('segment','3');await click('closest');
      const metres=await page.locator('#reading').textContent();
      assert.equal(Math.round(Number(metres.match(/[\d.]+/)[0])),109);
    }
    if (await page.locator('#adjust[open]').count()) await activate('#adjust summary');
    for(let index=0;index<Object.keys(level.fields).length;index++) {
      const field=entry();
      assert.equal(await field.count(),1);
      const name=await field.getAttribute('data-field');
      const value=values[level.n-1][name];
      if (name==='fix') {
        const plotted=await field.inputValue(); assert.ok(plotted.includes(';'));
        if (level.n===6) {
          await field.fill('73 ; -12'); await page.reload();
          assert.equal(await field.inputValue(),'73 ; -12');
          await field.fill(plotted);
        }
      }
      else if (await field.evaluate(element=>element.tagName==='SELECT')) await field.selectOption(String(value));
      else await field.fill(typeof value==='number'?String(Number(value.toFixed(2))):value);
      if (index+1<Object.keys(level.fields).length) await next();
    }
    await capture(level.n);
    await activate('#sheet button[type=submit]');
    const moment = [7,8,10].indexOf(level.n) + 1;
    if (moment) {
      assert.ok((await page.locator('#moment img').getAttribute('src')).endsWith(`g5-moment-${moment}.webp`));
      assert.equal(await page.locator('#sea #moment').count(),0);
      await page.locator('#moment img').evaluate(img=>img.decode());
    }
    assert.equal(await page.locator('#levels .done').count(),level.n,`${width}/${level.id}: ${await page.locator('#feedback').textContent()}`);
  }
  await page.reload();
  assert.equal(await page.locator('#reportTitle').innerText(),data.endings[ending].title);
  assert.ok((await page.locator('.envelope img').getAttribute('src')).endsWith(`g5-end-${ending.toLowerCase()}.webp`));
  assert.match(await page.locator('.final-chart img').getAttribute('src'), /g5-end-chart\.webp$/);
  assert.equal(await page.locator('#result .ship').count(),6);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('matthat-lam:game5:state')).chill),
    {1:true, 2:true, 3:true});
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('matthat-lam:scare:game5'))?.fired ?? []),[],
    'Vẫn thấy đủ các tín hiệu nhưng không có hiệu ứng trong tám phút đầu');
  await capture('end'); await click('close'); await page.waitForFunction(()=>window.chartDisconnects===1);
  await click('report'); await page.keyboard.press('Escape'); await page.waitForFunction(()=>window.chartDisconnects===2);
  await click('restart'); await click('confirm');
  assert.equal(await page.evaluate(()=>localStorage.getItem('matthat-lam:game5:drafts')),null);
  assert.equal(await page.locator('.done').count(),0);
  console.log(`${width}x${height}: 12/12, kết ${ending}, ba sự kiện, tải lại và đặt lại thành công`);
  await page.close();
}

try {
  await server.listen();
  await Promise.all([play(1366,768,'A'),play(390,844,'B')]);
  assert.deepEqual(errors,[]);
} finally { await browser.close(); await server.close(); }
