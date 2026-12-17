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
  if (ending==='B') await page.addInitScript(()=>localStorage.setItem('matthat-lam:game3:state',JSON.stringify({ending:'seal'})));
  await page.goto(server.resolvedUrls.local[0]+'game5.html');
  await page.click('.sf-notice .sf-primary');
  await page.click('[data-skip]');
  const activate=selector=>page.locator(selector)[touch?'tap':'click']();
  const click=name=>activate(`[data-act="${name}"]`);
  const select=(key,value)=>page.locator(`[data-control="${key}"]`).selectOption(value);
  const tool=id=>page.locator('#tool').selectOption(id);
  const fill=(key,value)=>page.locator(`[data-control="${key}"]`).fill(String(value));
  const checkReading=async regex=>assert.match(await page.locator('#reading').textContent(),regex);
  const capture=async name=>{
    const issues=await page.evaluate(()=>{
      const small=[...document.querySelectorAll('button')].filter(button=>button.offsetWidth && (button.offsetWidth<44 || button.offsetHeight<44));
      return [...small.map(button=>button.dataset.act),...(document.documentElement.scrollWidth>innerWidth?['ngang']:[])];
    });
    if(issues.length) errors.push([name,width,...issues]);
    if(process.env.SHOTS) await page.screenshot({path:`${process.env.SHOTS}/g5-${width}-${name}.jpg`,fullPage:true});
  };
  for (const level of data.levels) {
    if(level.n>1) await activate(`#levels [data-id="${level.id}"]`);
    if (level.n===1) {
      await click('hint'); await page.reload(); await page.locator('#sheet li').waitFor();
      await click('zoomIn'); await click('zoomOut'); await click('home');
      await click('join'); await checkReading(/114.0 m · 52.1/);
      await click('reverse');await checkReading(/232.1/);await click('reverse');
      await tool('dividers'); await checkReading(/114.0/);await tool('ruler');
      await activate('#sheet button[type=submit]');
      assert.ok((await page.locator('#feedback').innerText()).includes('Cần xem lại'));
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
    if(level.n===8) {await fill('angleA',100);await fill('angleB',76);await click('intersection');await checkReading(/Trôi/);}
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
    for(const [name,value] of Object.entries(values[level.n-1])) {
      const field=page.locator(`[data-field="${name}"]`);
      if (name==='fix') assert.ok((await field.inputValue()).includes(';'));
      else if(name==='choice') await activate(`[data-field="choice"][value="${value}"]`);
      else if (await field.evaluate(element=>element.tagName==='SELECT')) await field.selectOption(String(value));
      else await field.fill(typeof value==='number'?String(Number(value.toFixed(2))):value);
    }
    await capture(level.n);
    await activate('#sheet button[type=submit]');
    assert.equal(await page.locator('#levels .done').count(),level.n,`${width}/${level.id}: ${await page.locator('#feedback').textContent()}`);
  }
  await page.reload();
  assert.equal(await page.locator('#reportTitle').innerText(),data.endings[ending].title);
  assert.equal(await page.locator('#result .ship').count(),6);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('matthat-lam:scare:game5')).fired),['shutter','signal','fourth']);
  await capture('end'); await click('close'); await click('restart'); await click('confirm');
  assert.equal(await page.locator('.done').count(),0);
  console.log(`${width}x${height}: 12/12, kết ${ending}, ba sự kiện, tải lại và đặt lại thành công`);
  await page.close();
}

try {
  await server.listen();
  await Promise.all([play(1366,768,'A'),play(390,844,'B')]);
  assert.deepEqual(errors,[]);
} finally { await browser.close(); await server.close(); }
