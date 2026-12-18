import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { preview } from 'vite';
import { driver } from './e2e/driver.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ channel:'chrome' });
const server = await preview({ preview:{ host:'127.0.0.1', port:4827 }, logLevel:'error' });
const base = server.resolvedUrls.local[0];
const problems = new Set();
const points = new Map([
  ['H1','g2-ong'], ['N3','g2-phao'], ['station tune','g3-song'], ['station wheel','g3-banh'],
  ['station discs','g3-dia'], ['M1','g5-do'], ['M4','g5-phao'], ['typing','g5-nhap'],
]);

async function capture(page, id) {
  if (!process.argv.includes('--r17') || !points.has(id)) return;
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path:`docs/astra2/r17-${points.get(id)}.png` });
}

function measure() {
  const visible = node => !!node?.getClientRects().length && getComputedStyle(node).visibility === 'visible';
  const panel = [...document.querySelectorAll('.g2-lockdlg,main.station,#desk,.bench-layout:has(form)')].find(visible);
  if (!panel || (panel.id === 'desk' && !panel.querySelector('#sheet [data-field]'))) return;
  const id = panel.dataset.lock || (panel.id === 'desk' ? `M${document.querySelector('#chart').dataset.level}` : panel.querySelector('.watch-plot')?.className || panel.className.replace(' teach14',''));
  const controls = [...panel.querySelectorAll('input,select,button,summary,[role=slider]')].filter(visible);
  const defects = [];
  for (const node of [panel,...panel.querySelectorAll('.bench,.apparatus,.bench-sheet,#sheet'),...controls]) {
    const { left, right, width, height } = node.getBoundingClientRect();
    if (!visible(node)) continue;
    const label = `${node.tagName}.${node.className} ${node.innerText.slice(0,24)}`;
    if (left < -1 || right > innerWidth + 1 || node.scrollWidth > node.clientWidth + 2) defects.push(`tràn ${label} ${node.scrollWidth}/${node.clientWidth}`);
    if (controls.includes(node) && (width < 44 || height < 44)) defects.push(`nhỏ ${label}`);
    if (node.matches('button') && node.scrollHeight > node.clientHeight + 2) defects.push(`cắt ${label}`);
  }
  const overlaps = (first, second) => first.left < second.right && first.right > second.left && first.top < second.bottom && first.bottom > second.top;
  for (const tube of panel.querySelectorAll('.tubes .glass')) {
    if (overlaps(tube.firstChild.getBoundingClientRect(),tube.lastChild.getBoundingClientRect())) defects.push('số chồng nhau');
    for (const wheel of panel.querySelectorAll('.wheel')) if (overlaps(tube.getBoundingClientRect(),wheel.getBoundingClientRect())) defects.push('ống chạm núm');
  }
  return { id, defects, ready:controls.some(node => node.innerText === 'Nhìn vào đâu'),
    task:panel.innerText.includes('Việc của bạn'), primary:controls.filter(node => node.matches('.primary')).length };
}

async function check(game, total) {
  const page = await browser.newPage({ viewport:{ width:390,height:844 }, isMobile:true, hasTouch:true });
  const found = new Set();
  try {
    if (game !== 2) await page.clock.install();
    await page.goto(base);
    await page.getByText('Chơi yên tĩnh', { exact:true }).tap();
    await page.locator('html[data-quiet="1"]').waitFor();
    const ui = await driver(page, `game${game}`, true, base);
    const { default:play } = await import(`./e2e/game${game}.mjs`);
    async function inspect() {
      const stats = await page.evaluate(measure);
      if (!stats) return;
      const { id, defects, ready, task, primary } = stats;
      for (const error of defects) problems.add(`${id}: ${error}`);
      if (!ready || found.has(id)) return;
      found.add(id);
      if (id === 'M1') {
        const mapFraction = () => page.locator('#chart').evaluate(map => map.getBoundingClientRect().height / innerHeight);
        const initial = await mapFraction();
        assert.ok(initial >= 0.55, `Bản đồ ban đầu: ${initial}`);
        await capture(page, id);
        const input = page.locator('#sheet input');
        await input.tap();
        await input.evaluate(node => node.scrollIntoView({block:'nearest'}));
        const writing = await mapFraction();
        assert.ok(writing < initial, `Chưa thu bản đồ: ${writing}`);
        await capture(page, 'typing');
        await input.blur();
        await page.evaluate(() => scrollTo(0,0));
        assert.equal(await mapFraction(), initial);
        console.log(`Hải đồ: ${initial.toFixed(3)} khi đo, ${writing.toFixed(3)} khi nhập`);
      } else await capture(page, id);
      if (!task || primary !== 1) problems.add(`${id}: việc ${task}, nút chính ${primary}`);
      await page.getByRole('button', { name:'Nhìn vào đâu', exact:true }).tap();
      const lit = page.locator('.reading15:visible');
      if (!await lit.count()) problems.add(`${id}: không sáng`);
      if (!(await page.locator('body').innerText()).includes('Ví dụ:')) problems.add(`${id}: thiếu ví dụ`);
      await page.clock.fastForward(1500);
      if (!await lit.count()) problems.add(`${id}: tắt sớm`);
      await page.clock.fastForward(600);
      if (await lit.count()) problems.add(`${id}: chưa tắt`);
    }
    const actions = Object.fromEntries(['open','hit','key','choose','fill','reload'].map(method => [method, async (...args) => {
      await ui[method](...args);
      await inspect();
    }]));
    await play({ ...ui, ...actions, shot:async () => {} });
    console.log(`Game ${game}: ${found.size}/${total} bảng, ${ui.result.steps} bước`);
    if (found.size !== total) problems.add([...found].join(', '));
    for (const issue of ui.result.issues.filter(issue => !issue.includes('mật độ'))) problems.add(issue);
  } finally { await page.close(); }
}
try {
  for (const [game,total] of [[2,17],[3,15],[5,22]]) await check(game,total);
  console.log(`390x844: ${problems.size} lỗi`);
  for (const problem of problems) console.log(problem);
  assert.deepEqual([...problems], []);
} finally { await browser.close(); await server.close(); }
