import assert from 'node:assert/strict';
import sharp from 'sharp';
import { copyFile } from 'node:fs/promises';

export async function firstVisit(browser, base, width, height, audit, capture = false) {
  const touch = width === 390;
  const page = await browser.newPage({ viewport:{width,height}, hasTouch:touch, isMobile:touch, serviceWorkers:'block' });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const find = target => page.locator(target);
  let clicks = 0;
  async function hit(target) {
    await find(target)[touch ? 'tap' : 'click']();
    clicks++;
  }
  async function shot(name) {
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].filter(image => image.offsetHeight && image.getBoundingClientRect().top < innerHeight).map(image => image.decode()));
    });
    await audit(page, name);
    if (capture) await sharp(await page.screenshot()).png({ palette:true, colours:224 }).toFile('docs/evidence/r14-' + name + '-' + width + '.png');
  }
  try {
    await page.clock.install();
    await page.goto(base + 'index.html');
    await find('.sf-notice[open]').waitFor();
    assert.equal(await page.getAttribute('html','data-soften-blood'),'1');
    await hit('.sf-notice [value=ok]');
    await find('.mast .sf-btn').waitFor();
    await shot('home');
    await hit('.cta');
    await find('.story[open]').waitFor();
    await shot('story');
    for (let index = 0; index < 3; index++) await page.clock.fastForward(15000);
    await find('.all-docs').waitFor();
    const papers = await find('.all-docs [role=option]').evaluateAll(nodes => nodes.map(node => {
      const bounds = node.getBoundingClientRect();
      return bounds.left >= 0 && bounds.top >= 0 && bounds.bottom <= innerHeight && bounds.right <= innerWidth && document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)?.closest('[role=option]') === node;
    }));
    assert.equal(papers.filter(Boolean).length,14);
    await shot('desk');
    assert.equal(await find('.suggested, [data-guide]').count(), 0);
    await hit('.mission button');
    await shot('hint');
    assert.doesNotMatch(await find('.task-hint').innerText(), /Mộc|Viễn|22:16/);
    await hit('.task-hint .row button:first-child');
    await hit('#tile-D06');
    assert.equal(await find('.passage').count(), 3);
    assert.equal(await find('[data-guide],[data-spotlight]').count(), 0);
    assert.match(await find('.paper').innerText(), /22:16.+Viễn/);
    const sizes = () => find('.paper p').evaluateAll(lines => lines.map(line => parseFloat(getComputedStyle(line).fontSize)));
    const original = await sizes();
    assert.ok(original.every(size => size >= 16));
    const opened = await page.evaluate(() => JSON.parse(localStorage.getItem('matthat-lam:game1:state')).cases['lam-dao'].opened);
    assert.ok(opened.includes('D06.a'));
    assert.ok(clicks <= 5);
    console.log(width + ': 45s giả lập, ' + clicks + ' lần bấm tính cả trang chủ và gợi ý, 14/14 tờ, ' + opened[0]);
    await hit('.reading-tools button:first-child');
    assert.ok((await sizes()).every((size,index) => size > original[index]));
    await hit('.reading-tools button:last-child');
    assert.equal(await find('.passage').count(),1);
    await hit('.read-one button:last-child');
    assert.ok(await find('[data-point="D06.b"]').isVisible());
    await hit('.reading-tools button:last-child');
    assert.equal(await find('.passage').count(),3);
    await hit('.mission button');
    await hit('.task-hint .primary');
    await shot('hint-2');
    assert.match(await find('.task-hint').innerText(), /Mộc và Viễn/);
    await hit('.task-hint .primary');
    await audit(page,'finding');
    await hit('.task-hint button:has-text("D04.a")');
    assert.match(await find('[data-spotlight]').innerText(), /nửa đêm/);
    await hit('[aria-label="Đóng bảng"]');
    await hit('#tile-D14');
    await hit('[data-trail]');
    await shot('blood');
    const caption = await find('.trail p').textContent();
    assert.equal(await find('.trace').evaluate(node => getComputedStyle(node).filter), 'none');
    await hit('.trail .sf-btn');
    await hit('#sf-blood');
    await hit('.sf-dlg:not(.sf-notice) .sf-primary');
    await find('.sf-dlg[open]').waitFor({state:'hidden'});
    await shot('soft');
    assert.match(await find('.trace').evaluate(node => getComputedStyle(node).filter), /grayscale/);
    assert.equal(await find('.trail p').textContent(), caption);
    for (let index = 1; index < 6; index++) {
      await hit('.trail .primary');
      await find('.trace').evaluate(image => image.decode());
      assert.match(await find('.trace').evaluate(node => getComputedStyle(node).filter), /grayscale/);
    }
    await hit('.trail .primary');
    await hit('#message button:text-is("Trên tàu")');
    assert.match(await find('#message-title').innerText(), /Chưa chắc/);
    await hit('#message .primary');
    await hit('#message button:text-is("Ở Bậc Tây")');
    assert.match(await find('#message-title').innerText(), /Đúng rồi/);
    await page.reload();
    await find('#app[data-page=reader]').waitFor();
    assert.equal(await page.getAttribute('html','data-soften-blood'),'1');
    for (const game of ['game4','meta']) {
      await page.goto(base + game + '.html');
      if (game === 'game4') await hit('[data-skip]');
      await find('.mission button').first().waitFor();
      await shot(game);
      await hit('.mission:visible button');
      await find('.task-hint').waitFor();
    }
    if (capture) await copyFile('docs/evidence/game1-' + width + 'x' + height + '-ket.png','docs/evidence/r14-end-' + width + '.png');
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}
