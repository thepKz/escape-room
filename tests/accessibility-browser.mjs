import { createRequire } from 'node:module';
import { createServer } from 'vite';
import assert from 'node:assert/strict';
import guide from '../data/shared/onboarding.json' with { type: 'json' };

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const axe = require.resolve('axe-core/axe.min.js');
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const issues = [];
const actions = [[],
  ['paper', 'paper-corner', 'Kính lúp', 'Dòng chữ mờ', 'UV tức thì', 'A', 'B', 'start'],
  ['door', 'key', 'pocket-key', 'Ổ khoá', 'Trái', 'hint-lamp'],
  ['+', 'Chấm', 'Gạch', '+', 'transcript'],
  ['02', 'negative', 'stamp', '16:20'],
  ['ruler', 'A', 'B', '+', 'record'],
];

function audit() {
  const errors = [];
  const { clientWidth, scrollWidth } = document.documentElement;
  if (scrollWidth > clientWidth) errors.push(`tràn ${scrollWidth}/${clientWidth}`);
  const scope = document.querySelector('dialog[open]') ?? document;
  for (const element of scope.querySelectorAll('button,a[href],[role=button],input,select,textarea,summary')) {
    const { width, height, left, right } = element.getBoundingClientRect();
    if (!width || !height || element.closest('[inert]') || getComputedStyle(element).visibility === 'hidden') continue;
    const name = element.id || element.className || element.textContent.trim().slice(0,20);
    if (width < 43.95 || height < 43.95) errors.push(`${name} ${width.toFixed(1)}×${height.toFixed(1)}`);
    if (element.closest('header, .top, .sf-dlg, .practice') && (left < -1 || right > innerWidth+1)) errors.push(`${name} tràn`);
  }
  return [...new Set(errors)];
}

async function check(game, width, height) {
  const label = `G${game} ${width}×${height}`;
  const mobile = width < 900;
  const page = await browser.newPage({ viewport: { width,height }, hasTouch:mobile,isMobile:mobile, reducedMotion:width===844?'reduce':'no-preference' });
  page.setDefaultTimeout(4500);
  const images = new Set();
  page.on('request', request => { if (request.resourceType()==='image') images.add(new URL(request.url()).pathname); });
  page.on('pageerror', error => issues.push(`${label}: ${error.stack}`));
  const scan = async stage => {
    await page.evaluate(() => document.fonts.ready);
    const problems = await page.evaluate(audit);
    if (problems.length) issues.push(`${label} ${stage}: ${problems.join(', ')}`);
  };
  try {
    await page.goto(server.resolvedUrls.local[0] + (game ? `game${game}.html` : 'index.html'), { timeout: 25000 });
    await page.waitForSelector('.sf-notice[open]');
    await scan('cảnh báo');
    await page.click('.sf-notice [value=quiet]');
    if (game) {
      await page.waitForSelector('.practice[open]');
      if (width === 844) await page.click('[data-skip]');
      else for (const key of actions[game]) {
        const target = /^[a-z-]+$/.test(key) ? page.locator(`[data-practice="${key}"].practice-target`) : page.locator('.practice').getByRole('button', { name:key, exact:true });
        const button = (await target.evaluate(node => node.matches('button'))) ? target : target.locator('button').first();
        assert.ok(await page.locator('[data-skip]').evaluate(node => {
          const { top, bottom } = node.getBoundingClientRect();
          return top >= 0 && bottom <= innerHeight;
        }));
        await scan('tập');
        if (mobile) await button.tap(); else { await button.focus(); await page.keyboard.press('Enter'); }
      }
      await page.waitForSelector('#app .sf-btn');
      assert.equal(await page.locator('#app').getAttribute('data-screen'),guide.games[game-1].nextScreen);
      assert.equal(await page.evaluate(id => JSON.parse(localStorage.getItem(`matthat-lam:game${id}:onboarding`)),game),width===844?'skipped':'completed');
    }
    await page.waitForSelector('html[data-quiet="1"]',{ state:'attached' });
    assert.equal(await page.locator('.sf-btn').count(),1);
    await scan('100%');
    if (process.env.SHOTS) await page.screenshot({path:`${process.env.SHOTS}/${game}-${width}.png`});
    await page.addScriptTag({ path:axe });
    const violations = await page.evaluate(async () => (await axe.run(document, {runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(rule => [rule.id,...rule.nodes.slice(0,3).map(node=>node.target.join(' '))]));
    for (const rule of violations) issues.push(`${label} axe: ${rule.join(' ')}`);
    if (!game) {
      for (const image of images) assert.match(image,/\/(shared-.*|cover-game[123]\.jpg|g4-I01\.webp|g5-cover\.webp|icon-192\.png)$/);
    }
    const trigger = page.locator('.sf-btn');
    await trigger.focus();
    await page.keyboard.press('Enter');
    const settings = page.locator('[data-screen="S22"]');
    await settings.waitFor();
    await page.keyboard.press('Shift+Tab');
    assert.ok(await settings.locator('.sf-primary').evaluate(node => document.activeElement === node));
    await page.keyboard.press('Tab');
    assert.ok(await settings.locator('[data-pref=quiet]').evaluate(node => document.activeElement === node));
    await settings.locator('[data-pref=quiet]').click();
    await settings.locator('[data-pref=reduceMotion]').click();
    await settings.locator('[data-pref=sound]').click();
    await settings.locator('select').selectOption('1.5');
    await scan('tuỳ chọn');
    await page.keyboard.press('Escape');
    await settings.waitFor({state:'hidden'});
    assert.ok(await trigger.evaluate(node => node===document.activeElement),'trả tiêu điểm');
    await scan('150%');
    await page.reload();
    await page.waitForSelector(game ? '#app .sf-btn' : '.game');
    assert.equal(await page.locator('dialog[open]').count(),0);
    assert.deepEqual(await page.evaluate(() => [document.documentElement.style.fontSize,document.documentElement.dataset.quiet, document.documentElement.dataset.reduceMotion,JSON.parse(localStorage.getItem('matthat-lam:audio')).on]),['150%','0','1',true]);
    if ([1,2,3,5].includes(game)) {
      if (game === 1) await page.click('[data-page="settings"]');
      const opener = game === 1 ? page.getByRole('button', { name:'Xoá tiến độ', exact:true }) :
        page.locator(({2:'[aria-label="Tạm dừng"]',3:'[data-action="map"]',5:'[data-act="restart"]'})[game]);
      await opener.focus();
      await page.keyboard.press('Enter');
      await page.waitForSelector('#app dialog[open] .sf-btn');
      await scan('hộp thoại');
      await trigger.focus();
      await page.keyboard.press('Enter');
      await settings.waitFor();
      await page.keyboard.press('Escape');
      await settings.waitFor({state:'hidden'});
      assert.ok(await trigger.evaluate(node => node===document.activeElement),'trả tiêu điểm hộp lồng');
      await page.keyboard.press('Escape');
      await page.waitForSelector('#app dialog[open]',{state:'hidden'});
      assert.ok(await opener.evaluate(node => node===document.activeElement),'trả tiêu điểm hộp gốc');
    }
    console.log(`${label}: ${images.size} ảnh, ${issues.filter(issue => issue.startsWith(label)).length} lỗi`);
  } catch (error) { issues.push(`${label}: ${error.stack.slice(0,490)}`); }
  finally { await page.close(); }
}

try {
  await server.listen();
  for (let game=0; game<=5; game++) await Promise.all([[390,844],[844,390],[1366,768]].map(([width,height])=>check(game,width,height)));
  assert.equal(issues.length,0,issues.join('\n'));
} finally {
  await browser.close();
  await server.close();
}
