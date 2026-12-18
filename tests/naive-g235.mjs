import assert from 'node:assert/strict';

export function sense() {
  const events = window.senses = { tones:[], pulses:[] };
  const start = OscillatorNode.prototype.start;
  OscillatorNode.prototype.start = function(...args) {
    events.tones.push(this.frequency.value);
    return start.apply(this,args);
  };
  Object.defineProperty(navigator, 'vibrate', { value:pulse => { events.pulses.push(pulse); return true; } });
}

export async function checkSafety(page, hit) {
  const settings = page.locator('.sf-dlg[open]');
  const testTrace = async audible => {
    await hit(page.getByRole('button', { name:/^Xem (dấu|băng)$/ }));
    const trace = page.locator('.guide14[open]');
    const soft = trace.locator('[data-soften]');
    const filter = () => trace.locator('img').evaluate(node => getComputedStyle(node).filter);
    assert.match(await filter(), /grayscale/);
    await hit(soft);
    assert.doesNotMatch(await filter(), /grayscale/);
    await hit(soft);
    assert.match(await filter(), /grayscale/);
    await page.evaluate(() => { window.senses.tones.length = window.senses.pulses.length = 0; });
    await hit(trace.locator('.choices14 button').first());
    const { tones, pulses } = await page.evaluate(() => window.senses);
    assert.equal(tones.length > 0, audible, 'Tiếng phản hồi');
    assert.equal(pulses.length, Number(audible), 'Rung phản hồi');
    await hit(trace.locator('[data-close]'));
  };
  await hit(page.locator('.sf-btn'));
  await hit(settings.locator('[data-pref=sound]'));
  await hit('Chơi tiếp');
  await testTrace(true);
  await hit(page.locator('.sf-btn'));
  await hit(settings.locator('[data-pref=sound]'));
  await hit(settings.locator('[data-pref=quiet]'));
  assert.equal(await settings.locator('[data-pref=sound]').getAttribute('aria-pressed'), 'false');
  await hit('Chơi tiếp');
  await testTrace(false);
}

export function inspect() {
  const root = document.querySelector('dialog[open]') || document.body;
  const problems = [];
  const chart = root.querySelector('#chart');
  if (chart && chart.getBoundingClientRect().height < 200) problems.push('Hải đồ bị thu mất khi mở Chỉnh');
  if (document.documentElement.scrollWidth > innerWidth + 1) problems.push('Trang tràn ngang');
  for (const node of root.querySelectorAll('[data-drag],[data-drop],.g2-spot.target,button:not(:disabled),input,select')) {
    const { x, y, width, height } = node.getBoundingClientRect();
    if (!width || !height || getComputedStyle(node).visibility === 'hidden') continue;
    const label = node.getAttribute('aria-label') || node.innerText || node.className;
    const drop = node.matches('[data-drop]');
    const minimum = drop ? 56 : 44;
    if (innerWidth <= 420 && Math.min(width,height) < minimum - .1) {
      problems.push(`${label}: ${Math.round(width)}×${Math.round(height)} < ${minimum}`);
    }
    if (node.matches('.g2-spot.target')) {
      const mid = x + width/2, top = y + height/2;
      if (mid < 22 || mid > innerWidth-22 || !node.contains(document.elementFromPoint(mid,top))) problems.push(`${label} khuất ${Math.round(mid)}:${Math.round(top)}`);
    }
    if (node.matches('button') && node.scrollWidth > node.clientWidth+2 && getComputedStyle(node).overflowX === 'hidden') problems.push(`Cắt chữ ${label}`);
  }
  return problems;
}

export async function dragTouch(page, source, target) {
  const center = async node => {
    const box = await node.boundingBox();
    return { x:box.x+box.width/2, y:box.y+box.height/2 };
  };
  await source.scrollIntoViewIfNeeded();
  const from = await center(source);
  const to = await center(target);
  const session = await page.context().newCDPSession(page);
  const send = (type,...touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints });
  try {
    await send('touchStart',from);
    for (const ratio of [.25,.5,.75,1]) {
      await send('touchMove', { x:from.x+(to.x-from.x)*ratio, y:from.y+(to.y-from.y)*ratio });
      await page.waitForTimeout(45);
    }
    await send('touchEnd');
  } finally { await session.detach(); }
  await page.waitForTimeout(350);
}

function pours(levels, sizes) {
  const seen = new Set();
  const queue = [{ levels, path:[] }];
  for (const { levels:current, path } of queue) {
    if (current[0] === current[1] && !current[2]) return path;
    if (seen.has(current.join())) continue;
    seen.add(current.join());
    for (const [from, content] of current.entries()) for (const [to, size] of sizes.entries()) {
      const amount = Math.min(content, size-current[to]);
      if (!amount || from === to) continue;
      const next = current.slice();
      next[from] -= amount;
      next[to] += amount;
      queue.push({ levels:next, path:[...path,from,to] });
    }
  }
  assert.fail('Không chia được theo vạch bình');
}

function rotations(rows, period, fit, turns = []) {
  if (turns.length === rows) return fit(turns) ? [turns] : [];
  return Array.from({ length:period }, (_, step) => rotations(rows, period, fit, [...turns, step])).flat();
}

export async function water({ hit, numbers, unique, shot, touch }, dialog, task) {
  const controls = dialog.locator('.water-jars button, .wax-print button');
  const rows = await controls.allInnerTexts();
  let path;
  if (/chia đều/i.test(task)) {
    const jars = rows.map(numbers);
    path = pours(jars.map(values => values[0]), jars.map(values => values[1]));
  } else {
    let choices;
    if (/van/.test(task)) {
      if (touch) await shot('g2-van');
      const targets = rows.map(label => numbers(label).at(-1));
      choices = rotations(rows.length, 4, turns => targets.every((target, index) => turns[index] + 2*turns.at(index-1) === target));
    } else {
      assert.match(task, /dịch dấu sang phải/);
      const raised = (await controls.evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label')))).map(label => numbers(label).slice(1));
      const targets = (await dialog.locator('.wax-print output b').allInnerTexts()).map(label => numbers(label)[1]);
      choices = rotations(rows.length, targets.length, turns => targets.every((target, column) =>
        raised.filter((marks, row) => marks.some(mark => (mark-1 + turns[row]) % targets.length === column)).length === target));
    }
    path = unique(choices, task).flatMap((turns,index) => Array(turns).fill(index));
  }
  for (const index of path) await hit(controls.nth(index));
}
