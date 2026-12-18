import assert from 'node:assert/strict';

function chains(groups, start, end) {
  if (!groups.length) return start === end ? [[]] : [];
  return groups.flatMap((group, index) => group.flatMap(piece => {
    if (piece.left !== start) return [];
    return chains(groups.filter((_, other) => other !== index), piece.right, end).map(rest => [piece, ...rest]);
  }));
}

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
  const enter = async number => {
    await hit(`T${number}`);
    assert.ok(await main.locator('h1').innerText());
    await look(`T${number}`);
  };
  const rules = async () => {
    await hit(main.getByRole('button', { name:'Cách chơi' }));
    await hit(text('Xem quy tắc', sheet));
    const paper = await sheet.innerText();
    await hit(sheet.locator('.sheet-head [data-action=close]'));
    return paper;
  };
  const station = async (number, depth = 3) => {
    await enter(number);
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

  await enter(4);
  const clue = () => main.locator('.target').innerText();
  const [, paper, odd, even] = (await clue()).match(/P(\d+)\s+(\d)(\d)/);
  await choose(menus, `Tờ ${paper}`);
  await turn(Number(odd));
  await hit(bench.getByRole('button', { name:/Đổi bánh/ }));
  await turn(Number(even));
  const print = bench.getByRole('button', { name:/In chữ/ });
  for (const letter of (await keys('.reading').innerText()).match(/[A-Z]/g)) {
    assert.match(await print.innerText(), /^In chữ [A-Z]$/, letter);
    await hit(print);
  }
  await submit();

  await enter(5);
  const forward = (await rules()).match(/Mũi tên (\w) chỉ chạy xuôi/)[1];
  const [startEdge,endEdge] = numbers(await clue());
  const pieces = keys('.piece');
  const original = await pieces.allInnerTexts();
  const choices = original.map(label => {
    const [left,right] = numbers(label);
    const normal = { left, right, token:label[0]+'+' };
    return label[0] === forward ? [normal] : [normal, { left:right, right:left, token:label[0]+'−' }];
  });
  const tape = unique(chains(choices, startEdge, endEdge), 'Mép băng').map(piece => piece.token);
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

  await enter(6);
  const bell = async selector => seconds(await keys(`${selector} .bell`).innerText());
  const delay = await bell('.red-strip') - await bell('.fixed-axis');
  await turn(delay / 60);
  await hit('Chép giờ tháp');
  const times = await keys('[type=time]').evaluateAll(inputs => inputs.map(input => input.value));
  const onPaper = (await keys('.stamps label span').allInnerTexts()).map(label => clock(seconds(label) - delay).slice(0,5));
  assert.deepEqual(times, onPaper);
  await choose(menus, `${(seconds(times.at(-1)) - seconds(times[0])) / 60} phút`);
  await submit();

  await enter(7);
  const goals = numbers(await clue());
  await hit('Tách lớp');
  const [metal,micaHoles] = (await keys('.reading').innerText()).split('\n').map(numbers);
  const sectors = await keys('.sectors > div').count();
  const size = await keys('.sectors span').count();
  const plates = [];
  for (let brass = 0; brass < size; brass++) for (let mica = 0; mica < size; mica++) {
    const lit = metal.map(hole => (hole+brass)%size).filter(hole => micaHoles.includes((hole+size-mica)%size));
    if (goals.some((hole,index) => lit.includes(hole) !== (index < 2))) continue;
    const flashes = Array(sectors).fill(0);
    for (const hole of lit) flashes[Math.floor(hole*sectors/size)]++;
    if (flashes.sort().join('') === '123') plates.push([brass,mica]);
  }
  await hit('Tách lớp');
  for (const [index,amount] of unique(plates, 'Lỗ hai đĩa').entries()) {
    await hit(bench.getByRole('button', { name:index ? /Mica/ : /Đồng/ }));
    await turn(amount);
  }
  if (!touch) await shot('g3-dia');
  const intervals = (await keys('.sectors b').allInnerTexts()).map(Number);
  await submit();

  await enter(8);
  const startTime = seconds((await clue()).match(/\d+:\d+:\d+/)[0]);
  const ends = (await rules()).match(/Đầu vào (\w+).*Cuối ra (\w+)/);
  const filmChoices = [];
  let current = startTime + delay;
  for (const gap of [0, ...intervals]) {
    current += gap;
    const time = clock(current);
    await choose(menus, time);
    filmChoices.push((await keys('.film button').allInnerTexts()).map(label => {
      const [id,left,,right] = label.split(/\s+/);
      return {time, id, left, right};
    }));
  }
  const matches = chains(filmChoices, ends[1], ends[2]).filter(rows => rows.every((row,index) => filmChoices[index].includes(row)));
  for (const {time,id} of unique(matches, 'Lỗ ảnh theo giờ')) {
    await choose(menus, time);
    await hit(bench.getByRole('button', { name:new RegExp(`Khung ${id},`) }));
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
