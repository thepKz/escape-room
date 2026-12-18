import assert from 'node:assert/strict';

export async function secondTape({ page, text, hit, look, numbers, unique, shot, touch, seconds, clock, drag }, main) {
  const sheet = page.locator('dialog[open]');
  const bench = main.locator('.bench');
  const keys = selector => bench.locator(selector);
  const choose = (select, label) => select.selectOption({ label:String(label) });
  const press = async (button, times) => {
    for (let count = 0; count < times; count++) await hit(button);
  };
  const turn = count => press(text('+', bench), count);
  const menus = keys('select');
  const set = async labels => {
    for (const [index, label] of labels.entries()) await choose(menus.nth(index), label);
  };
  const station = async (number, depth = 3) => {
    await hit(`T${number}`);
    await look(`T${number}`);
    await hit(page.locator('.mission14 [data-next]'));
    for (let step = 2; step <= depth; step++) await hit(text(`Gợi ý ${step}`, sheet));
    const hints = await sheet.locator('li').allInnerTexts();
    assert.equal(hints.length, depth);
    await hit('Về máy');
    return hints;
  };
  const submit = async () => {
    await hit(main.locator('.submit button.primary:visible'));
    assert.equal(await main.locator('#feedback.error').count(), 0, await main.innerText());
  };

  const [, paper, wheels] = await station(4);
  await choose(menus, `Liên ${paper.match(/Chọn (\d+)/)[1]}`);
  const [odd, even] = numbers(wheels);
  await turn(odd);
  await hit(bench.getByRole('button', { name:/Đổi bánh/ }));
  await turn(even);
  const print = bench.getByRole('button', { name:/In chữ/ });
  for (const letter of wheels.match(/Chép ([A-Z /]+)/)[1].replace(/[^A-Z]/g, '')) {
    assert.equal(await print.innerText(), `In chữ ${letter}`);
    await hit(print);
  }
  await submit();

  const tape = (await station(5)).at(-1).match(/[A-Z][+−]/g);
  const pieces = keys('.piece');
  assert.equal(tape.length, await pieces.count());
  const original = await pieces.allInnerTexts();
  await hit(pieces.first());
  await hit(pieces.last());
  assert.notDeepEqual(await pieces.allInnerTexts(), original);
  await hit(main.getByRole('button', { name:'Cách chơi' }));
  await hit(text('Đặt lại', sheet));
  assert.deepEqual(await pieces.allInnerTexts(), original);
  for (const [index, token] of tape.entries()) {
    const labels = await pieces.locator('b').allInnerTexts();
    const source = labels.findIndex(label => label[0] === token[0]);
    assert.ok(source >= 0);
    if (source !== index && touch) await drag(pieces.nth(source), pieces.nth(index));
    else if (source !== index) {
      await hit(pieces.nth(source));
      await hit(pieces.nth(index));
    }
    if (labels[source] !== token) {
      await hit(pieces.nth(index));
      await hit(`Đảo ${token[0]}`);
    }
  }
  if (touch) await shot('g3-bang');
  await submit();

  const offset = (await station(6)).at(-1);
  await turn(numbers(offset)[0]);
  await hit('Chép giờ tháp');
  assert.deepEqual(await keys('[type=time]').evaluateAll(inputs => inputs.map(input => input.value)), offset.match(/\d+:\d+/g));
  await choose(menus, `${numbers(offset).at(-1)} phút`);
  await submit();

  const plates = (await station(7)).at(-1).match(/(Đồng|mica) \+\d+/gi);
  for (const plate of plates) {
    await hit(bench.getByRole('button', { name:new RegExp(plate.split(' ')[0], 'i') }));
    await turn(numbers(plate)[0]);
  }
  if (!touch) await shot('g3-dia');
  await submit();

  const [, strip, frames] = await station(8);
  const clue = await main.locator('.target').innerText();
  const startTime = seconds(clue.match(/\d+:\d+:\d+/)[0]);
  const delay = numbers(offset)[0] * 60;
  const intervals = numbers(clue.split('/').slice(1).join(' '));
  const clips = frames.split('.')[0].match(/\b[A-Z]\b/g);
  for (const [index, second] of strip.split('.')[0].match(/\d\d/g).entries()) {
    const time = clock(startTime + delay + intervals.slice(0,index).reduce((sum, gap) => sum+gap, 0));
    assert.ok(time.endsWith(`:${second}`));
    await choose(menus, time);
    await hit(bench.getByRole('button', { name:new RegExp(`Khung ${clips[index]},`) }));
  }
  await submit();

  const levels = (await station(9)).at(-1);
  for (const [, name, direction, value] of levels.matchAll(/([A-Z]) (xuống|lên) −?(\d+)/g)) {
    await bench.getByRole('slider', { name:`Cần ${name}` }).fill(direction === 'lên' ? value : `-${value}`);
  }
  assert.ok((await keys('.meters output').allInnerTexts()).every(value => Number(value) === 0));
  await submit();
  await hit(main.locator('.choices button').nth(Number(touch)));
  await hit(sheet.locator('button.primary'));
  await hit('Băng thứ hai');

  const track = (await station(10)).at(-1);
  assert.match(track, /Leo từ \d+ lên \d+ rồi xuống hai bậc/);
  const [start, peak] = numbers(track);
  const path = keys('.coast-keys button');
  for (const [index, button] of (await path.all()).entries()) {
    const expected = peak - Math.abs(peak-start-index);
    const choices = numbers(await button.getAttribute('aria-label')).slice(2);
    assert.ok(choices.includes(expected));
    for (let step = 0; step < choices.length && Number(await button.innerText()) !== expected; step++) await hit(button);
  }
  await submit();

  const coils = (await station(11)).at(-1);
  for (const [, letters, count] of coils.matchAll(/([A-F](?:(?:, | và )[A-F])*)(?: mỗi cuộn)? (một|hai) lần/g)) {
    for (const name of letters.match(/[A-F]/g)) await press(bench.getByRole('button', { name:new RegExp(`Cuộn ${name},`) }), count === 'hai' ? 2 : 1);
  }
  await submit();

  const counts = (await station(12)).at(-1).match(/\d{3}/g);
  let match = false;
  for (const count of counts) {
    await set([...count]);
    match = (await keys('.coast-counters > div').allInnerTexts()).every(reading => {
      const values = numbers(reading);
      return values.at(-1) === values.at(-2);
    });
    if (match) break;
  }
  assert.ok(match, 'Ba kim chưa cùng về đích');
  await submit();

  const shuttle = (await station(13)).at(-1);
  const [, row, slot, stride] = shuttle.match(/hàng (trên|dưới) ô (\d+)\. Lùi (\S+),/);
  const steps = ['không','một','hai','ba','bốn','năm','sáu','bảy'];
  await set([slot, row[0].toUpperCase()+row.slice(1), steps.indexOf(stride)]);
  await submit();

  const [, direction, chart] = await station(14);
  await set([direction.match(/\+\d+/)[0], chart.match(/Đảo ([A-Z])/)[1], ...numbers(chart)]);
  if (touch) await shot('g3-tia');
  await submit();

  const film = (await station(15)).at(-1);
  await set(numbers(film));
  for (const [index, letter] of [...film.match(/thành ([A-Z]+)/)[1]].entries()) {
    const menu = menus.nth(index+2);
    const options = await menu.locator('option').allTextContents();
    await choose(menu, unique(options.filter(option => option.startsWith(`${letter} `)), 'Morse'));
  }
  await submit();
  await text('Về bàn phát', main).waitFor();
  return 'T1–T15, hai băng';
}
