import assert from 'node:assert/strict';
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';

const density = await readFile(new URL('../../src/shared/density.js', import.meta.url), 'utf8');

export function watchQuiet() {
  const effects = new Set();
  window.quietEffects = effects;
  const check = () => {
    if (document.documentElement?.dataset.quiet !== '1') return;
    const effect = document.querySelector('#message.chill, .g2-stage[data-moment]:not(.gentle), .g4-layer[data-effect^="S"], body > [aria-hidden][style*="radial-gradient"]');
    if (effect) effects.add(effect.outerHTML.slice(0, 100));
  };
  new MutationObserver(check).observe(document, { subtree:true, childList:true, attributes:true, attributeFilter:['class','data-effect','data-moment','style'] });
  document.addEventListener('animationstart', event => {
    if (document.documentElement.dataset.quiet === '1' && event.target.closest('#message,.g4-layer,.g4-pin,.signals')) effects.add(event.animationName);
  }, true);
  for (const source of [AudioBufferSourceNode, OscillatorNode, HTMLMediaElement]) {
    const method = source === HTMLMediaElement ? 'play' : 'start';
    const original = source.prototype[method];
    source.prototype[method] = function (...args) {
      if (document.documentElement.dataset.quiet === '1') effects.add(source.name);
      return original.apply(this, args);
    };
  }
}

async function measure(touch) {
  await document.fonts.ready;
  await new Promise(requestAnimationFrame);
  const small = [];
  if (touch) {
    const targets = 'button,a[href],input,select,textarea,summary,[role=button],[role=tab],[role=slider],[role=radio],[role=option],[role=checkbox],[role=switch],[data-key]';
    for (const node of document.querySelectorAll(targets)) {
      if (node.closest('[inert]')) continue;
      const { width, height } = node.getBoundingClientRect();
      if (!width || !height || getComputedStyle(node).visibility === 'hidden') continue;
      if (width < 44 || height < 44) small.push(`${node.id || node.getAttribute('class') || node.tagName} ${width.toFixed(1)}x${height.toFixed(1)}`);
    }
  }
  const density = window.__density();
  const papers = document.querySelectorAll('#panel article.folio');
  let paperChars = 0;
  if (papers.length && !document.querySelector('dialog[open]')) {
    for (const paper of papers) {
      if (paper.scrollWidth > paper.clientWidth + 1) small.push('tràn tờ giấy');
      for (const line of paper.querySelectorAll('p, h4, header')) {
        const box = line.getBoundingClientRect();
        if (!box.width || !box.height || box.top > innerHeight || box.bottom < 0) continue;
        const style = getComputedStyle(line);
        if (parseFloat(style.fontSize) < 16 || parseFloat(style.lineHeight) < parseFloat(style.fontSize)*1.45) small.push('chữ trên giấy');
        const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
        for (let node; (node = walker.nextNode());) {
          const rect = node.parentElement.getBoundingClientRect();
          if (rect.top <= innerHeight && rect.bottom >= 0) paperChars += node.textContent.trim().length;
        }
      }
    }
  }
  return { ...density, paperChars, small:[...new Set(small)], quiet:document.documentElement.dataset.quiet,
    effects:[...window.quietEffects], lost:document.activeElement === document.body,
    overflow:Math.max(document.body.scrollWidth, document.documentElement.scrollWidth) - innerWidth };
}

export async function driver(page, game, touch, base) {
  const { width, height } = page.viewportSize();
  const id = `${game}-${width}x${height}`;
  const result = { id, steps:0, max:[0,0], marks:{}, bytes:0, issues:[] };
  const find = target => typeof target === 'string' ? page.locator(target) : target;
  const saved = key => page.evaluate(key => JSON.parse(localStorage.getItem(`matthat-lam:${key}`)), key);
  let label = 'mở trang';
  const issue = message => result.issues.push(`${result.steps} ${label}: ${message}`);
  page.setDefaultTimeout(6500);
  page.setDefaultNavigationTimeout(20000);
  page.on('pageerror', error => issue(`JS ${error.message}`));
  page.on('console', message => { if (message.type() === 'error') issue(`console ${message.location().url} ${message.text()}`); });
  page.on('response', response => { if (response.status() >= 400) issue(`${response.status()} ${response.url()}`); });
  await page.addInitScript(watchQuiet);

  async function audit(focus) {
    const reading = await page.evaluate(measure, touch);
    const { chars, controls, small, overflow, lost, effects, quiet } = reading;
    result.max = [Math.max(result.max[0], chars), Math.max(result.max[1], controls)];
    if (chars - reading.paperChars > 220 || controls > 14) issue(`mật độ ${chars}/${controls}`);
    if (small.length || (touch && reading.smallTargets)) issue(`nhỏ: ${small.join(', ') || reading.smallTargets}`);
    if (overflow > 0) issue(`tràn ${overflow}`);
    if (focus && lost) issue('mất focus');
    if (quiet !== '1' || effects.length) issue(`yên tĩnh ${quiet}: ${effects}`);
    return `${chars}/${controls}`;
  }

  async function step(name, action) {
    label = name;
    result.steps++;
    await action();
    await audit(true);
  }
  const hit = (target, readySelector) => step(String(target), async () => {
    await find(target)[touch ? 'tap' : 'click']();
    if (readySelector) await find(readySelector).first().waitFor();
  });
  const key = (target, command) => step(`${target} ${command}`, () => find(target).press(command));
  const fill = (target, value) => step(`${target}=${value}`, () => find(target).fill(String(value)));
  const choose = (target, value) => step(`${target}=${value}`, async () => {
    await find(target).focus();
    await find(target).selectOption(String(value));
  });
  async function ready(selector) {
    await find(selector).first().waitFor();
    if (game === 'meta' && !await page.evaluate(() => !!window.__density)) {
      issue('thiếu window.__density, dùng bản gốc src/shared/density.js');
      await page.addScriptTag({ type:'module', content:density });
      await page.waitForFunction(() => !!window.__density);
    }
    await audit(false);
  }
  async function open(selector) {
    await page.goto(`${base}${game}.html`);
    if (game !== 'meta') {
      await ready('[data-skip]');
      label = 'bỏ qua hướng dẫn';
      result.steps++;
      if (touch) await find('[data-skip]').tap();
      else await find('[data-skip]').press('Enter');
    }
    await ready(selector);
    await shot('mo-dau');
  }
  async function reload(selector) {
    label = 'tải lại';
    result.steps++;
    await page.reload();
    await ready(selector);
  }
  async function shot(name) {
    label = name;
    await page.evaluate(() => Promise.all([...document.images].filter(image => {
      const rect = image.getBoundingClientRect();
      return rect.width && rect.bottom > 0 && rect.top < innerHeight;
    }).map(image => image.decode())));
    result.marks[name] = [result.steps, await audit(false)];
    const image = await sharp(await page.screenshot()).png({ palette:true, colours:192, effort:3, dither:0.45 })
      .toFile(`${process.env.E2E_SHOTS || 'docs/evidence'}/${id}-${name}.png`);
    result.bytes += image.size;
  }
  return { page, touch, result, saved, step, find, hit, key, choose, fill, open, reload, shot };
}
