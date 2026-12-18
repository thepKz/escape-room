import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { preview } from 'vite';
import { firstVisit } from '../tests/ux-onboarding.mjs';

function inspect() {
  const container = document.activeElement.closest('dialog[open]') || document.querySelector('dialog[open]') || document.body;
  const density = window.__density();
  const failures = [];
  const visible = element => {
    const box = element.getBoundingClientRect();
    for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
      if (getComputedStyle(parent).overflowY === 'visible') continue;
      const clip = parent.getBoundingClientRect();
      if (box.top >= clip.bottom || box.bottom <= clip.top) return false;
    }
    return box.width && box.height && box.right > 0 && box.bottom > 0 && box.left < innerWidth && box.top < innerHeight && element.checkVisibility({visibilityProperty:true,opacityProperty:true});
  };
  const controls = [...container.querySelectorAll('button,summary,input,select,a[href]')].filter(visible);
  const limits = { body:Infinity, secondary:Infinity, ratio:Infinity, lines:0, lineHeight:Infinity, target:Infinity, gap:Infinity };
  for (const [index, control] of controls.entries()) {
    const rect = control.getBoundingClientRect();
    limits.target = Math.min(limits.target,rect.width,rect.height);
    for (const other of controls.slice(index + 1)) {
      const box = other.getBoundingClientRect();
      const gap = Math.max(box.left - rect.right, rect.left - box.right, box.top - rect.bottom, rect.top - box.bottom);
      limits.gap = Math.min(limits.gap,gap);
      if (gap < 7.99) failures.push('gap ' + gap.toFixed(1) + ' ' + (control.className || control.innerText) + '/' + (other.className || other.innerText));
    }
  }
  function luminance(css) {
    const channels = css.match(/[\d.]+/g).map(Number);
    if (channels[3] < 1) return null;
    const [red, green, blue] = channels.map(value => value / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
    return red * .2126 + green * .7152 + blue * .0722;
  }
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) {
    const element = node.parentElement;
    if (!node.data.trim() || !visible(element) || element.closest('script,style,option,svg')) continue;
    const style = getComputedStyle(element);
    const size = parseFloat(style.fontSize);
    const body = !!element.closest('p:not(.mission p),.mission strong,li:not(.g4-lbl),blockquote') && !element.closest('button');
    const tag = body ? 'body' : 'secondary';
    limits[tag] = Math.min(limits[tag],size);
    if (size < (body ? innerWidth <= 600 ? 15 : 16 : 13)) failures.push('size ' + size + ': ' + node.data.slice(0,22));
    if (body) {
      const leading = parseFloat(style.lineHeight) / size;
      limits.lineHeight = Math.min(limits.lineHeight,leading);
      if (!(leading >= 1.549)) failures.push('leading ' + node.data.slice(0,20));
      const range = new Range();
      const lines = new Map();
      for (let index = 0; index < node.length; index++) {
        range.setStart(node,index);
        range.setEnd(node,index+1);
        const top = range.getBoundingClientRect().top;
        lines.set(top, (lines.get(top) || 0) + 1);
      }
      limits.lines = Math.max(limits.lines,...lines.values());
    }
    let bg = element, background = null;
    while (bg && background == null) {
      const cs = getComputedStyle(bg);
      // Giấy da, thẻ, biển đồng là ảnh: đo theo tông tối nhất của ảnh (trường hợp xấu), không theo màu nền phía sau.
      background = /orn-(parchment|tag-paper|ticket|banner|plaque)/.test(cs.backgroundImage) ? luminance('rgb(190, 156, 100)') : luminance(cs.backgroundColor);
      bg = bg.parentElement;
    }
    if (background == null) continue;
    const ink = luminance(style.color);
    if (ink == null) continue;
    const ratio = (Math.max(ink,background) + .05) / (Math.min(ink,background) + .05);
    limits.ratio = Math.min(limits.ratio,ratio);
    if (ratio < 4.5) failures.push('contrast ' + ratio.toFixed(2) + ': ' + node.data.slice(0,18));
  }
  if (limits.target < 44 || limits.lines > 62 || density.chars > 220 || density.controls > 14) failures.push('limits');
  return { ...density, ...limits, failures:[...new Set(failures)] };
}

const { chromium } = createRequire(import.meta.url)('playwright');
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || (existsSync(chrome) ? chrome : chromium.executablePath()) });
let server;
const failures = [];
async function audit(page, name) {
  const result = await page.evaluate(inspect);
  const { viewport,chars,controls,body,secondary,ratio,lines,lineHeight,target,gap } = result;
  console.log(viewport, name, chars + '/' + controls, body, secondary, ratio.toFixed(2), lines, lineHeight.toFixed(2), target, gap.toFixed(1));
  if (result.failures.length) failures.push([viewport,name,...result.failures]);
}
try {
  server = await preview({ preview:{ host:'127.0.0.1',port:4850,strictPort:false },logLevel:'error' });
  console.log('Chrome',browser.version(),'chữ/nút, nội dung, phụ, tương phản nền đặc, dòng dài nhất, giãn dòng, đích, khe');
  for (const [width,height] of [[1366,768],[390,844]]) await firstVisit(browser,server.resolvedUrls.local[0],width,height,audit,process.argv.includes('--capture'));
  assert.deepEqual(failures,[]);
} finally {
  await browser.close();
  await server?.close();
}
