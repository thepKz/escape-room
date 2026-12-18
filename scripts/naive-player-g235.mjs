import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { preview } from 'vite';
import { water, inspect, sense, checkSafety, dragTouch } from '../tests/naive-g235.mjs';
import { secondTape } from '../tests/naive-radio.mjs';
import { storm } from '../tests/naive-chart.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const start = Date.now();
const deadline = setTimeout(() => {
  console.error('Vượt 90 giây');
  process.exit(1);
}, 90000).unref();
const server = await preview({ preview:{ host:'127.0.0.1', port:4830 }, logLevel:'error' });
const browser = await chromium.launch({ channel:'chrome' });
const numbers = text => (text.match(/\d+/g) || []).map(Number);
const seconds = text => {
  const [hour, minute, second = 0] = numbers(text);
  return hour * 3600 + minute * 60 + second;
};
const clock = time => new Date(time * 1000).toISOString().slice(11, 19);
const unique = (choices, description) => {
  assert.equal(choices.length, 1, `${description}: còn ${choices.length} khả năng`);
  return choices[0];
};
const errors = [];
const titles = ['Phòng Đèn', 'Tín Hiệu Cuối', 'Hải Đồ Đêm Bão'];

async function play(width, height, title, solve) {
  const touch = width === 390;
  const page = await browser.newPage({ viewport:{ width, height }, isMobile:touch, hasTouch:touch });
  const name = `${width}x${height} / ${title}`;
  page.setDefaultTimeout(2400);
  page.on('pageerror', error => errors.push(`${name}: ${error.message}`));
  const text = (label, scope = page) => scope.getByText(label, { exact:true }).filter({ visible:true });
  const body = () => page.locator('body').innerText();
  const audit = async label => {
    const problems = await page.evaluate(inspect);
    for (const problem of new Set(problems)) errors.push(`${name} / ${label}: ${problem}`);
  };
  const shot = async label => {
    if (process.argv.includes('--shots')) await page.screenshot({ path:`docs/astra2/r16-${label}-${width}.png` });
  };
  let lastAction;
  const hit = async target => {
    const node = typeof target === 'string' ? text(target) : target;
    if (lastAction != null) {
      for (let idle = 0; idle < 20 && !await node.isVisible(); idle++) await page.clock.fastForward(1000);
      assert.ok(await page.evaluate(() => Date.now()) - lastAction < 20000, `Quá 20 s chưa thấy ${target}`);
    }
    await node[touch ? 'tap' : 'click']();
    lastAction = await page.evaluate(() => Date.now());
  };
  const look = async (label = String(level++)) => {
    assert.match(await body(), /Việc của bạn/);
    await audit(label);
    await hit('Nhìn vào đâu');
    await page.locator('.reading15:visible').first().waitFor();
    assert.match(await body(), /Ví dụ:/);
  };
  let level = 1;
  try {
    await page.addInitScript(sense);
    await page.clock.install();
    await page.goto(server.resolvedUrls.local[0]);
    await hit('Chơi yên tĩnh');
    await page.getByRole('link').filter({ hasText:title })[touch ? 'tap' : 'click']();
    lastAction = null;
    await hit('Bỏ qua');
    await page.getByText('Bạn đang tìm:', { exact:true }).first().waitFor();
    if (touch) await checkSafety(page,hit);
    const drag = (from,to) => dragTouch(page,from,to);
    const result = await solve({ page, hit, text, body, look, audit, shot, touch, numbers, unique, seconds, clock, drag });
    assert.deepEqual(await page.evaluate(() => window.senses), { tones:[], pulses:[] }, 'Yên tĩnh còn tiếng hoặc rung');
    console.log(`${name}: ${result}`);
  } catch (error) {
    errors.push(`${name} / kẹt: ${error.stack.split('\n').slice(0,7).join('\n')}\n${(await body()).slice(-1000)}`);
  } finally { await page.close(); }
}

async function tower(player) {
  const { page, hit, text, body, look, audit, shot, touch } = player;
  const dialog = page.locator('dialog[open]:visible');
  const words = selector => dialog.locator(selector).allInnerTexts();
  const slider = dialog.getByRole('slider');
  let solved = 0;
  const rooms = new Set();
  let visit = false;
  for (let action = 0; action < 80; action++) {
    const screen = await body();
    if (screen.includes('Chìa đã cắm trong cửa')) break;
    if (!await dialog.count()) {
      for (const room of ['Hầm máy','Thang xoắn','Phòng nhật ký','Buồng đèn']) if (screen.includes(`\n${room}\n`)) rooms.add(room);
      const detour = page.locator('.g2-spot.travel:not(.locked)').filter({ hasText:'Hầm nước' });
      if (!visit && await detour.count()) {
        await hit(detour);
        visit = true;
        continue;
      }
      const ring = page.locator('.g2-spot.target:visible i');
      await ring.waitFor();
      await audit(await ring.locator('..').getAttribute('aria-label'));
      assert.ok(await ring.evaluate(node => node.getBoundingClientRect().width >= 44), 'Không thấy vòng sáng');
      await hit(ring.locator('..'));
      continue;
    }
    const paper = await dialog.innerText();
    if (!paper.includes('Việc của bạn')) {
      const actions = dialog.locator('button:enabled').filter({ hasText:/^(Ghép hai món|Đặt |Xoay chìa)/ });
      assert.ok(await actions.count(), 'Thiếu chỉ dẫn khi dùng đồ');
      await hit(actions.first());
      continue;
    }
    const task = await dialog.locator('.g2-lockprompt').innerText();
    await look(task.slice(0,24));
    if (await dialog.locator('.water-jars, .wax-print').count()) {
      await water(player, dialog, task);
    } else if (/Nước trừ.*Muối/.test(task)) {
      const tubes = await words('.tubes > div');
      const knobs = await words('.wheel strong');
      assert.deepEqual(tubes.map(line => line.split(/\s/)[0]), knobs, 'Tên hoặc thứ tự ống khác núm');
      for (const [index, tube] of tubes.entries()) {
        assert.match(tube, /Nước \d+\s*Muối \d+/);
        const [water, salt] = numbers(tube);
        const knob = dialog.locator('.wheel').nth(index);
        for (let turn = 0; turn < water - salt; turn++) await hit(text('+', knob));
      }
    } else if (/móc chạm/.test(task)) {
      const [depth, loss] = numbers(task);
      const hooks = (await words('.rack button')).filter(line => numbers(line)[0] - loss === depth);
      await hit(unique(hooks, 'Chiều dài móc').trim());
    } else if (/Trượt giấy/.test(task)) {
      const holes = (await words('.teeth .hole')).map(Number);
      const [left, right] = numbers((await words('.drum output'))[0]);
      const shift = unique(holes.filter(value => holes.includes(value + right - left)), 'Lỗ trống') - left;
      for (let step = 0; step < Math.abs(shift); step++) await slider.press(shift > 0 ? 'ArrowRight' : 'ArrowLeft');
    } else if (/đĩa trái/.test(task)) {
      const [sum, diff] = numbers(task);
      const weights = await words('.weight');
      const pans = await words('.balance button');
      await hit(weights[0]);
      assert.notDeepEqual(await words('.balance button'), pans);
      await hit('Đặt lại');
      assert.deepEqual(await words('.balance button'), pans);
      for (const [index,mass] of [(sum - diff)/2, (sum + diff)/2].entries()) {
        const label = unique(weights.filter(label => numbers(label)[0] === mass), 'Quả cân');
        if (touch) await player.drag(text(label, dialog), dialog.locator('.balance button').nth(index));
        else await hit(label);
      }
    } else if (/Dấu vôi/.test(task)) {
      await hit('Dấu vôi'); await hit('Vệt dầu');
      const stairs = await dialog.locator('.stairs > span').all();
      const both = [];
      for (const stair of stairs) if (await stair.locator(':scope > :visible').count() === 2) both.push(stair);
      await hit(unique(both, 'Bậc hai dấu'));
    } else if (/tiếng gốc/.test(task)) {
      const [delay, count] = numbers(task);
      const tape = (await words('.tape > div')).map(line => line.match(/Cao|Vừa|Trầm/g) || []);
      const strikes = [];
      for (const [index, notes] of tape.entries()) for (const note of notes) {
        const echoes = tape[index + delay];
        assert.ok(echoes?.includes(note), `Không thấy tiếng dội của ${note}`);
        echoes.splice(echoes.indexOf(note), 1);
        strikes.push(note);
      }
      assert.equal(strikes.length, count);
      for (const note of strikes) await hit(text(note, dialog.locator('.bells')));
    } else if (/thanh răng/.test(task)) {
      const total = numbers(task)[0];
      if (!numbers((await words('output'))[0]).every(value => value === total)) await hit('Lật thanh răng');
      assert.ok(numbers((await words('output'))[0]).every(value => value === total));
    } else if (/Soi gương/.test(task)) {
      await hit('Soi gương');
      const holes = numbers((await words('output'))[0]);
      const matches = [];
      for (const slip of await dialog.locator('.slips button').all()) {
        const marks = (await slip.locator('.pierced').allInnerTexts()).map(Number);
        if (marks.join() === holes.join()) matches.push(slip);
      }
      await hit(unique(matches, 'Lỗ kẹp'));
    } else if (/chuông tháp/.test(task)) {
      const [tower, red] = task.match(/\d+:\d+/g).map(seconds);
      for (const [index, time] of (await words('.clocks output')).entries()) {
        await slider.nth(index).fill(String((seconds(time) + tower - red) / 60 % 60));
      }
    } else if (/Nối tháp/.test(task)) {
      const center = async item => {
        const box = await item.boundingBox();
        return { left:box.x + box.width/2, top:box.y + box.height/2 };
      };
      const origin = await center(dialog.locator('.chart svg circle'));
      for (const buoy of await dialog.locator('.buoy').all()) {
        const point = await center(buoy);
        await hit(buoy);
        const choices = [];
        for (const coast of await dialog.locator('.land').all()) {
          const end = await center(coast);
          const expected = origin.left + (point.left - origin.left) * (origin.top - end.top) / (origin.top - point.top);
          choices.push({ coast, delta:Math.abs(end.left - expected) });
        }
        const [best, other] = choices.sort((first, second) => first.delta - second.delta);
        assert.ok(best.delta < 12 && other.delta > 24, 'Tia qua phao không rõ');
        await hit(best.coast);
      }
    } else if (/Xếp dấu/.test(task)) {
      const stamps = (await words('.stamps button')).sort((first, second) => seconds(first) - seconds(second));
      for (const label of stamps) await hit(dialog.locator('.stamps button').filter({ hasText:label.match(/\d+:\d+/)[0] }));
      for (const [index, label] of stamps.slice(1).entries()) {
        await dialog.getByRole('spinbutton').nth(index).fill(String((seconds(label) - seconds(stamps[index])) / 60));
      }
    } else if (/Đèn cao/.test(task)) {
      for (const stop of await words('.ticks span')) {
        await slider.fill(stop);
        if ((await words('.shutter > div')).every((line, index) => line.includes(index ? 'Thông' : 'Chắn'))) break;
      }
    } else if (/Gài chốt/.test(task)) {
      await hit('Gài chốt đầu vòng');
      const groups = (await words('.rubbing b')).join('').split('−').filter(Boolean);
      for (const group of groups) await hit(text(String(group.length), dialog.locator('.rack').last()));
    } else if (/Giữ kim/.test(task)) {
      if (!touch) await shot('g2-den');
      const [close, light] = task.match(/\d+:\d+/g).map(seconds);
      for (const column of await dialog.locator('.trial > div').all()) {
        const label = await column.locator('strong').innerText();
        const time = label.includes(':') ? seconds(label) : -1;
        await hit(column.locator('button').filter({ hasText:'Nguồn' }));
        if (time >= close) await hit(column.locator('button').filter({ hasText:'Màn' }));
        if (time >= light) await hit(column.locator('button').filter({ hasText:'Đèn thấp' }));
      }
    } else throw new Error(`Không hiểu: ${task}`);
    await hit(dialog.locator('button.primary:visible'));
    assert.ok(!await dialog.locator('.miss').count(), 'Bảng không mở sau khi làm theo hướng dẫn');
    solved++;
  }
  assert.equal(solved, 17);
  assert.equal(rooms.size, 4, [...rooms].join(', '));
  assert.match(await body(), /Chìa đã cắm trong cửa/);
  await hit(dialog.getByRole('button', { name:/^Nhìn / }).nth(Number(touch)));
  await text('Chơi lại', dialog).waitFor();
  await hit('Chuyện cuối tháp');
  assert.match(await dialog.innerText(), /Cửa mở/);
  return `${rooms.size} phòng + Hầm nước, ${solved} chốt, tới kết`;
}

function permutations(items) {
  if (!items.length) return [[]];
  return items.flatMap(item => permutations(items.filter(other => other !== item)).map(rest => [item, ...rest]));
}

async function radio(player) {
  const { page, hit, text, body, look } = player;
  const main = page.locator('main');
  const button = name => main.getByRole('button', { name, exact:true });
  const menu = caption => main.locator('select:visible').filter({ hasText:caption });
  const cue = () => main.locator('h1').innerText();
  const first = await main.innerText();
  assert.match(await cue(), /kênh bằng số giữa trừ/);
  const [separation, offset] = numbers(await cue());
  const [left, right] = numbers(await main.locator('.target').innerText());
  assert.match(first, /Trái \d+ đỉnh.*Phải \d+ đỉnh/);
  await look();
  const peaks = menu('Chọn cụm');
  const choices = (await peaks.locator('option').allTextContents()).slice(1).map(label => {
    const [frequency, count] = numbers(label);
    return { frequency, count, label };
  });
  const channels = menu('Chọn kênh');
  const listed = (await channels.locator('option').allTextContents()).map(label => numbers(label)[0]);
  const pair = unique(choices.flatMap(low => choices.filter(high =>
    low.count === left && high.count === right && high.frequency - low.frequency === separation &&
    listed.includes((low.frequency + high.frequency)/2 - offset)
  ).map(high => [low, high])), 'Hai cụm sóng');
  for (const { label } of pair) await peaks.selectOption({ label });
  assert.match(await cue(), /giữa/);
  const dial = async () => numbers(await main.locator('.radio-head output').innerText())[0];
  const middle = pair.reduce((sum, peak) => sum + peak.frequency, 0) / 2;
  const delta = middle - await dial();
  for (let index = 0; index < Math.abs(delta); index++) await hit(text(delta > 0 ? '+' : '−', main));
  assert.match(await cue(), /thấp hơn kim/);
  const actual = await dial() - numbers(await cue())[0];
  const channel = unique((await channels.locator('option').allTextContents()).filter(label => numbers(label)[0] === actual), 'Kênh');
  await channels.selectOption({ label:channel });
  await hit('Bắt sóng');
  await hit(text('T2', main));
  assert.match(await cue(), /Đọc im/);
  const [letter, group] = numbers(await main.locator('.target').innerText());
  await look();
  await hit('Đọc rè');
  const strip = main.locator('.strip');
  const runs = strip.locator('output');
  const count = numbers(await runs.innerText())[1];
  for (let index = 0; index < count; index++) {
    if (index) await strip.getByRole('slider').press('ArrowRight');
    const position = await runs.innerText();
    const beats = numbers(position).at(-1);
    if (position.includes('rè') && [letter, group].includes(beats)) {
      await menu('Liền nét').selectOption({ label:beats === group ? 'Ngắt cụm /' : 'Ngắt chữ |' });
    }
  }
  const code = await strip.locator('.pencil').innerText();
  const alphabet = menu('Bảng mã');
  const options = await alphabet.locator('option').allTextContents();
  assert.match(await cue(), /Bảng mã/);
  for (const symbol of code.split(/[|/]/)) {
    const label = unique(options.filter(item => item.trim().split(/\s+/)[1] === symbol), 'Mã ' + symbol);
    await alphabet.selectOption({ label });
  }
  await hit(button('Kiểm tra'));
  await hit(text('T3', main));
  const rules = await body();
  const [crossings] = numbers(await cue());
  assert.match(rules, /C = A \+ \d+.*B kề D.*E trên D/);
  const [distance] = numbers(await main.locator('.target').innerText());
  await look();
  const board = main.locator('.patchboard');
  const letters = await board.locator('div:first-child > *').allInnerTexts();
  const sockets = (await board.locator('div:last-child > *').allInnerTexts()).map(Number);
  const order = unique(permutations(sockets).filter(wires => {
    const slot = name => wires[letters.indexOf(name)];
    const pairs = wires.reduce((total, target, index) => total + wires.slice(index+1).filter(next => next < target).length, 0);
    return slot('C') === slot('A') + distance && Math.abs(slot('B') - slot('D')) === 1 && slot('E') < slot('D') && pairs === crossings;
  }), 'Sơ đồ dây');
  for (const [index, source] of letters.entries()) {
    await hit(text(source, board));
    await hit(text(String(order[index]), board));
  }
  await hit('Thử mạch');
  await text('T4', main).waitFor();
  return secondTape(player, main);
}

async function chart(player) {
  const { page, hit, text, look } = player;
  const sheet = page.locator('form:visible');
  const field = sheet.getByRole('textbox');
  const record = async value => {
    await field.fill(String(value));
    await hit(sheet.getByRole('button', { name:/^(Ghi |Kiểm tra)/ }));
  };
  const task = () => page.locator('#brief p').innerText();
  const [startMark, endMark] = (await task()).match(/\b[A-Z]\b/g);
  await look();
  for (const mark of [startMark, endMark]) {
    const point = page.locator('.markers g').filter({ has:page.locator('text').filter({ hasText:new RegExp(`^${mark}\\b`) }) });
    await hit(point.locator('.beacon'));
  }
  const readout = page.locator('#reading');
  const result = await readout.innerText();
  assert.match(result, /°.* m/);
  const [bearing, metres] = numbers(result);
  assert.match(await sheet.innerText(), /Hướng thật/);
  await record(bearing);
  assert.match(await sheet.innerText(), /Khoảng cách/);
  await record(metres);
  await hit('Màn 2');
  assert.match(await task(), /Chỉnh.*la bàn.*Thật/);
  await look();
  for (let step = 0; step < 12 && await field.count(); step++) {
    const label = await sheet.locator('label').innerText();
    assert.match(label, /La bàn \d+°/);
    const [degrees] = numbers(label);
    await hit('Chỉnh');
    await page.getByRole('textbox', { name:'La bàn (°)' }).fill(String(degrees));
    const current = await readout.innerText();
    assert.equal(numbers(current)[0], degrees, 'La bàn chưa đổi');
    assert.match(current, /Thật \d+°/);
    await hit(page.locator('summary:visible').filter({ hasText:'Chỉnh' }));
    await record(numbers(current).at(-1));
  }
  await hit('Màn 3');
  const [fast] = numbers(await task());
  assert.match(await task(), /giờ đỏ trừ/);
  await look();
  let silence, shutter;
  for (let step = 0; step < 12 && await field.count(); step++) {
    const label = await sheet.locator('label').innerText();
    if (label.includes('giây')) {
      assert.match(await task(), /màn trừ giờ tàu im/);
      await record(shutter - silence);
    } else {
      assert.match(label, /\d+:\d+/);
      const time = seconds(label) - fast * 60;
      if (label.includes('Tàu im')) silence = time;
      if (label.includes('màn')) shutter = time;
      await record(clock(time));
    }
  }
  await text('Màn 4').waitFor();
  return storm(player);
}

try {
  console.log(`Chrome ${browser.version()}`);
  for (const [index, route] of [tower, radio, chart].entries()) {
    const games = process.argv.slice(2).filter(arg => /^game/.test(arg));
    if (games.length && !games.includes(['game2','game3','game5'][index])) continue;
    await Promise.all([play(390,844,titles[index],route), play(1366,768,titles[index],route)]);
  }
} finally {
  await browser.close();
  await server.close();
  clearTimeout(deadline);
}
for (const error of errors) console.error(error);
console.log(`${errors.length} kẹt / ${(Date.now()-start)/1000} s`);
if (errors.length || Date.now()-start > 90000) process.exitCode = 1;
