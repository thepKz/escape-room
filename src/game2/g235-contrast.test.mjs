import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import sharp from 'sharp';
import { createServer } from 'vite';
import { driver } from '../../tests/e2e/driver.mjs';
import { guides } from '../../data/game2/guide.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const icon = 'svg[stroke="currentColor" i], .markers :is(.beacon,.ship), svg .rock, .watch-plot .pin';
const hideInk = `* { -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; }
  input::placeholder { color: transparent !important; }
  svg text, svg tspan { fill: transparent !important; }
  ${icon}, .g2-spot i:empty::after { visibility: hidden !important; }`;

function collect(icon) {
  const root = document.querySelector(':modal') || document.body;
  const panel = root.matches('[data-lock]') ? root : [...root.querySelectorAll('main.station,.bench-layout:has(form) .watch-plot,#desk:has(#sheet [data-field])')]
    .find(node => node.checkVisibility({ visibilityProperty:true }));
  const board = panel?.dataset.lock || (panel?.id === 'desk' ? `M${root.querySelector('#chart').dataset.level}` : panel?.classList.value.replace(' teach14',''));
  const view = board || root.querySelector('.story14 small,.g2-win h2,main h2,.bench-bar h2,dialog h2')?.textContent ||
    root.querySelector('.g2-stage')?.dataset.scene || root.classList.value || root.id || root.tagName;
  const samples = [];
  function add(element, label, boxes, type) {
    if (element.closest('script,style,option,title,:disabled,[inert]') || !element.checkVisibility({ opacityProperty:true, visibilityProperty:true })) return;
    // Nội dung nằm sau hộp thoại modal bị phủ nền tối và không tương tác được: không đo như chữ đang đọc.
    if (document.querySelector('dialog:modal') && !element.closest('dialog:modal')) return;
    const style = getComputedStyle(element, type === 'placeholder' ? '::placeholder' : null);
    const svg = element instanceof SVGElement;
    const fill = !svg ? style.color : element.matches('svg') ? style.stroke : style.fill;
    if (fill === 'none') return;
    const size = parseFloat(style.fontSize) * (svg ? Math.hypot(element.getScreenCTM().a, element.getScreenCTM().b) : 1);
    const kind = type === 'icon' ? 'icon' : size >= 24 || (Number(style.fontWeight) >= 700 && size >= 56/3) ? 'large' : 'normal';
    const outlined = svg && (style.paintOrder.startsWith('stroke') || (type === 'icon' && !element.matches('svg')));
    const halo = outlined && style.stroke !== 'none' && parseFloat(style.strokeWidth) >= 1 ? style.stroke : null;
    let opacity = type === 'placeholder' ? Number(style.opacity) : 1;
    let surface;
    for (let parent = element; parent; parent = parent.parentElement) {
      const layer = getComputedStyle(parent);
      opacity *= Number(layer.opacity);
      if (!surface && (layer.backgroundColor !== 'rgba(0, 0, 0, 0)' || layer.backgroundImage !== 'none')) {
        surface = [parent.classList.value,layer.backgroundColor,layer.backgroundImage].join('/');
      }
    }
    const key = [view,kind,fill,opacity,halo,element.localName,element.classList.value,surface].join('/');
    for (const box of boxes) {
      const left = Math.max(box.left,0), right = Math.min(box.right,innerWidth);
      const row = Math.floor(box.top + box.height / 2);
      if (left >= right || row < 0 || row >= innerHeight || !box.height) continue;
      const middle = document.elementFromPoint((left + right) / 2, row);
      if (!middle || !(element.contains(middle) || middle.contains(element) || (svg && middle.closest('svg') === element.ownerSVGElement))) continue;
      samples.push({ key, kind, fill, opacity, halo, left, right, row, label: `${element.localName}.${element.classList.value} ${label.slice(0,24)}` });
    }
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = new Range();
  for (let node; (node = walker.nextNode());) {
    if (!node.data.trim()) continue;
    range.selectNodeContents(node);
    add(node.parentElement, node.data.trim(), range.getClientRects());
  }
  for (const control of root.querySelectorAll('select, input:not([type=range],[type=checkbox],[type=radio])')) {
    if (control.value || control.placeholder || control.selectedOptions?.length) {
      add(control, control.value || control.placeholder || '', control.getClientRects(), control.matches(':placeholder-shown') ? 'placeholder' : 'field');
    }
  }
  for (const symbol of root.querySelectorAll(`${icon},.g2-spot i:empty`)) add(symbol, symbol.closest('button')?.ariaLabel || '', symbol.getClientRects(), 'icon');
  return { board, view, samples };
}

function luminance(rgb) {
  const [red, green, blue] = rgb.map(value => value / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return .2126 * red + .7152 * green + .0722 * blue;
}

function contrast(sample, pixels, width) {
  const channels = css => css.match(/[\d.]+/g).map(Number);
  const [red, green, blue, alpha = 1] = channels(sample.fill);
  const opacity = alpha * sample.opacity;
  const ratios = [.2,.35,.5,.65,.8].map(fraction => {
    const column = Math.floor(sample.left + (sample.right - sample.left) * fraction);
    const offset = (sample.row * width + column) * 3;
    const background = sample.halo ? channels(sample.halo) : [...pixels.subarray(offset, offset + 3)];
    const paper = luminance(background);
    const ink = luminance([red, green, blue].map((value, index) => value * opacity + background[index] * (1 - opacity)));
    return (Math.max(paper,ink) + .05) / (Math.min(paper,ink) + .05);
  });
  return ratios.sort((first,second) => first - second)[2];
}

async function check(browser, base, game, total, width, height) {
  const touch = width === 390;
  const page = await browser.newPage({ viewport:{ width, height }, hasTouch:touch, isMobile:touch, reducedMotion:'reduce' });
  const boards = new Set(), seen = new Set(), problems = new Set();
  const limits = { normal:4.5, large:3, icon:3 };
  const minima = { normal:Infinity, large:Infinity, icon:Infinity };
  async function inspect() {
    await page.evaluate(() => document.fonts.ready);
    // Ảnh nền giấy da do CSS gọi: chờ nạp xong để ảnh chụp đo đúng nền, không đo lúc nền còn trống.
    await page.evaluate(() => Promise.all(['orn-parchment', 'orn-divider'].map(name => new Promise(done => { const image = new Image(); image.onload = image.onerror = done; image.src = new URL('img/ui/' + name + '.webp', document.baseURI).href; }))));
    await page.waitForTimeout(120);
    const { board, view, samples } = await page.evaluate(collect, icon);
    const fresh = samples.filter(sample => !seen.has(sample.key));
    if (!fresh.length) return;
    if (board) boards.add(board);
    const pixels = await sharp(await page.screenshot({ style:hideInk })).removeAlpha().raw().toBuffer();
    for (const sample of fresh) {
      const { kind, fill, label } = sample;
      seen.add(sample.key);
      const ratio = contrast(sample, pixels, width);
      minima[kind] = Math.min(minima[kind],ratio);
      const [red, green, blue] = fill.match(/[\d.]+/g).map(Number);
      if (red > 240 && green > 195 && blue < 170) problems.add(`${view} ${label}: màu nút chính ${fill}`);
      if (!(ratio >= limits[kind])) problems.add(`${view} ${label}: ${fill} ${ratio.toFixed(2)} < ${limits[kind]}`);
    }
  }
  try {
    await page.goto(base);
    await page.locator('.sf-notice [value=quiet]').click();
    await page.locator('html[data-quiet="1"]').waitFor();
    const ui = await driver(page, `game${game}`, touch, base);
    async function open(selector) {
      await page.goto(`${base}game${game}.html`);
      await page.locator('[data-hold]').click();
      for (const [,text] of guides[game].frames) {
        assert.equal(await page.locator('.story14 p').textContent(), text);
        await page.locator('.story14 img').evaluate(image => image.decode());
        await inspect();
        await page.locator('[data-forward]').click();
      }
      await page.locator(selector).first().waitFor();
      await inspect();
      for (const opener of ['[data-terms]', '[data-action=info]', '[data-act=info]', '[data-trace]']) {
        const button = page.locator(`${opener}:visible`).first();
        if (!await button.isVisible()) continue;
        await button.click();
        await page.locator('dialog:modal').waitFor();
        await inspect();
        await page.keyboard.press('Escape');
        await page.locator('dialog:modal').waitFor({ state:'hidden' });
      }
    }
    const actions = Object.fromEntries(['hit','fill','choose','step','key','reload'].map(method => [method, async (...args) => {
      await ui[method](...args);
      await inspect();
    }]));
    const { default:play } = await import(`../../tests/e2e/game${game}.mjs`);
    await play({ ...ui, ...actions, open, shot:inspect });
    const tag = `G${game} ${width}x${height}`;
    console.log(tag, `${boards.size}/${total} bảng, ${seen.size} mẫu, thường/lớn/icon`, Object.values(minima).map(value => value.toFixed(2)).join('/'));
    assert.equal(boards.size,total,`${tag}: ${[...boards]}`);
    assert.ok(Object.values(minima).every(Number.isFinite),tag);
    return [...problems].map(message => `${tag} ${message}`);
  } finally { await page.close(); }
}

test('G235 · Chrome AA trên từng bảng, mở đầu và kết', async () => {
  const server = await createServer({ server:{ host:'127.0.0.1', port:0, hmr:false, watch:null }, logLevel:'error' });
  let browser;
  try {
    browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath:process.env.CHROME_PATH } : { channel:'chrome' });
    await server.listen();
    const failures = [];
    for (const [width,height] of [[390,844],[1366,768]]) {
      const results = await Promise.allSettled([[2,17],[3,15],[5,22]].map(([game,total]) => check(browser, server.resolvedUrls.local[0], game, total, width, height)));
      for (const result of results) failures.push(...(result.status === 'fulfilled' ? result.value : [result.reason.stack]));
    }
    assert.equal(failures.length, 0, failures.join('\n'));
  } finally { await browser?.close(); await server.close(); }
});
